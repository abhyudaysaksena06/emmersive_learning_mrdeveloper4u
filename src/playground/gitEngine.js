// An in-browser Git simulator for the terminal missions and Git lessons.
// Pure functions: runCommand(repo, line) -> { repo, output, ok }.
// core.js holds the state and the commit graph, shell.js the file commands,
// local.js the Git commands, github.js remotes and the pretend GitHub.
import { has, headHash, initialRepo, setting, stagedNames } from './git/core.js'
import { clone, gh, remote } from './git/github.js'
import { cancelEditor, local, saveEditor } from './git/local.js'
import { npm, parseLine, shell, writeFile } from './git/shell.js'

export { fileStates, graphRows, headHash, history, initialRepo, isClean, resolve, subject, upgradeRepo } from './git/core.js'
export { refNames } from './git/print.js'

export function runCommand(repo, line) {
  return act(repo, (r, out) => {
    // what was typed, for missions that ask for a certain way
    r.typed = [...(r.typed ?? []).slice(-99), line.trim()]
    const { commands, error } = parseLine(line.trim().replace(/^\$\s+/, ''))
    if (error) { out.push(error); return false }
    let ok = true
    for (const c of commands) {
      if (c.needsSuccess && !ok) continue
      if (r.editor) break
      ok = run(r, c, out)
    }
    return ok
  })
}

// Saves (text) or closes (null) the text editor that a command opened.
export function closeEditor(repo, text) {
  return act(repo, (r, out) => {
    const { editor } = r
    r.editor = null
    const { ctx, result } = context(r, out)
    if (text === null) cancelEditor(ctx, editor)
    else saveEditor(ctx, editor, text)
    return result.ok
  })
}
export const openEditor = (repo, path) => ({ ...repo, editor: { kind: 'file', path, text: repo.files[path] ?? '' } })

function act(repo, change) {
  const r = structuredClone(repo)
  const output = []
  const ok = change(r, output)
  r.staged = r.root === null ? [] : stagedNames(r)
  return { repo: r, output: output.filter(Boolean), ok }
}

function context(r, out, redirect) {
  const result = { ok: true }
  const say = (s) => { out.push(s) }
  const ctx = {
    r, say,
    fail(s) { result.ok = false; out.push(s); return true },
    // plain output, which > and >> send to a file instead
    write(text) {
      if (!redirect) return say(text.replace(/\n$/, ''))
      const problem = r.root === null ? 'cd into a project folder before you make files' : writeFile(r, redirect.file, redirect.op, text)
      if (problem) ctx.fail(problem)
    },
  }
  return { ctx, result }
}

function run(r, { words, redirect }, out) {
  const { ctx, result } = context(r, out, redirect)
  if (!words.length) { ctx.write(''); return result.ok }
  const cmd = words[0].text
  if (shell(ctx, words) !== false) return result.ok
  if (redirect && cmd === 'git') { // git log > notes.txt
    const text = []
    const inner = context(r, text)
    git(inner.ctx, words.slice(1))
    if (inner.result.ok) ctx.write(text.join('\n') + '\n')
    else ctx.fail(text.join('\n'))
    return result.ok
  }
  if (cmd === 'git') git(ctx, words.slice(1))
  else if (cmd === 'gh') gh(ctx, words.slice(1).map(w => w.text))
  else if (cmd === 'npm') npm(ctx, words)
  else ctx.fail(`${cmd}: command not found (try "help")`)
  return result.ok
}

function git(ctx, words, viaAlias = false) {
  const { r, say, fail } = ctx
  const [sub, ...args] = words.map(w => w.text)
  if (!sub || sub === 'help' || sub === '--help') return say('usage: git <command> [<args>]\nType "help" to see the commands this terminal knows.')
  if (sub === '--version' || sub === 'version') return say('git version 2.52.0 (practice)')
  const alias = setting(r, `alias.${sub}`)
  if (alias && !viaAlias && !has(local, sub) && !has(remote, sub)) return git(ctx, [...parseLine(alias).commands[0].words, ...words.slice(1)], true)
  if (sub === 'clone') return clone(ctx, args)
  if (sub === 'config' || sub === 'init') return local[sub](ctx, args)
  const command = has(local, sub) ? local[sub] : has(remote, sub) ? remote[sub] : null
  if (!command) return fail(`git: '${sub}' is not a git command that this simulator knows. Try "help".`)
  if (!r.initialized) return fail(`fatal: not a git repository (or any of the parent directories): .git\n${r.root === null ? 'You are in your home folder: cd into a project first.' : 'Run "git init" first.'}`)
  const needsCommit = ['revert', 'cherry-pick', 'rebase', 'stash', 'bisect', 'blame', 'show', 'tag', 'reset', 'shortlog', 'describe']
  if (needsCommit.includes(sub) && !headHash(r) && !(sub === 'reset' && args.length)) return fail(`fatal: your current branch '${r.head}' does not have any commits yet`)
  command(ctx, args)
}

export const blankTerminal = () => ({ ...initialRepo(), root: null })
