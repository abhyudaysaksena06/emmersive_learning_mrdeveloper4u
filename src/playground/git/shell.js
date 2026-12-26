// The few Unix commands around Git: moving between folders and handling files.
import { fileStates, has, matchGlob, openFolder, unique } from './core.js'

// Splits a line into words the way a shell does: quotes, && and ; and > and >>.
// Returns [{ words: [{ text, quoted }], redirect: { op, file } | null, needsSuccess }].
export function parseLine(line) {
  const commands = []
  let words = [], word = null, quote = null, quoted = false, redirect = null, needsSuccess = false, error = null
  const endWord = () => { if (word !== null) words.push({ text: word, quoted }); word = null; quoted = false }
  const endCommand = (next) => {
    endWord()
    const at = words.findIndex(w => w.op)
    if (at >= 0) {
      redirect = { op: words[at].op, file: words[at + 1]?.text }
      if (!redirect.file) error = 'syntax error: a file name is missing after >'
      words.splice(at, 2)
    }
    if (words.length || redirect) commands.push({ words, redirect, needsSuccess })
    words = []; redirect = null; needsSuccess = next
  }
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (quote) {
      if (ch === quote) quote = null
      else if (ch === '\\' && quote === '"' && '"\\$`'.includes(line[i + 1])) word += line[++i]
      else word += ch
    } else if (ch === '"' || ch === "'") { quote = ch; quoted = true; word ??= '' }
    else if (ch === '#' && word === null) break
    else if (/\s/.test(ch)) endWord()
    else if (ch === '&' && line[i + 1] === '&') { i++; endCommand(true) }
    else if (ch === ';') endCommand(false)
    else if (ch === '|') { error = 'This practice terminal has no pipes ( | ). Run the first command on its own.'; break }
    else if (ch === '>') { endWord(); const op = line[i + 1] === '>' ? '>>' : '>'; if (op === '>>') i++; words.push({ op }) }
    else word = (word ?? '') + ch
  }
  if (quote) error = `A ${quote} quote was opened and never closed.`
  endCommand(false)
  return { commands, error }
}

// Path from the top of the project; '' is the top itself, null is outside it.
export function toPath(r, input) {
  const parts = r.cwd.split('/').filter(Boolean)
  const text = input.replace(/^~\/[^/]+\/?/, () => { parts.length = 0; return '' })
  for (const p of text.split('/')) {
    if (p === '..') { if (!parts.length) return null; parts.pop() }
    else if (p && p !== '.') parts.push(p)
  }
  return parts.join('/')
}
const folders = (r) => unique([...r.dirs, ...Object.keys(r.files)
  .flatMap(f => f.split('/').slice(0, -1).map((_, i, all) => all.slice(0, i + 1).join('/')))])
export const isFolder = (r, path) => path === '' || folders(r).includes(path)
const parentOf = (path) => path.split('/').slice(0, -1).join('/')

// Files a command argument means: a file, everything in a folder, or a pattern
// such as *.log. `names` is where to look.
export function matchPaths(r, input, names) {
  const path = toPath(r, input)
  if (path === null) return []
  if (names.includes(path)) return [path]
  if (path === '') return names
  if (/[*?]/.test(path)) return names.filter(f => matchGlob(path, f))
  return names.filter(f => f.startsWith(`${path}/`))
}

const HELP = `Files:    ls · cat · echo "text" > file · echo "text" >> file · nano file · touch · mkdir · cd · pwd · mv · cp · rm · grep · clear
Start:    git init · clone · config · status · add · commit · log · show · diff · blame
Branches: git branch · switch · merge · rebase · cherry-pick · stash · tag
Undo:     git restore · reset · revert · reflog · clean · rm · bisect
GitHub:   git remote · fetch · pull · push · gh auth/repo/issue/pr/release
↑ and ↓ bring back earlier commands. Click a file on the right to edit it.`

// Returns false when the command is not a shell command.
export function shell(ctx, words) {
  const { r, say, fail } = ctx
  const [cmd, ...rest] = words.map(w => w.text)
  const flags = rest.filter(a => a.startsWith('-') && a.length > 1).join('')
  const args = rest.filter(a => !a.startsWith('-') || a.length === 1)
  const needsFolder = () => {
    if (r.root !== null) return false
    fail('You are in your home folder. Practice files live in project folders, so cd into one first (mkdir makes one).')
    return true
  }

  switch (cmd) {
    case 'clear': say('__CLEAR__'); return true
    case 'help': say(HELP); return true
    case 'pwd': say(`/home/you${r.root === null ? '' : `/${r.root}${r.cwd ? `/${r.cwd.slice(0, -1)}` : ''}`}`); return true
    case 'whoami': say('you'); return true
    case 'echo':
    case 'printf': {
      const text = rest.join(' ')
      ctx.write(cmd === 'printf' ? text.replace(/\\n/g, '\n').replace(/\\t/g, '\t') : text + '\n')
      return true
    }
    case 'cd': {
      const to = (args[0] ?? '~').replace(/\/+$/, '') || '~'
      if (to === '~') { if (r.root !== null) openFolder(r, null); return true }
      const home = to.match(/^~\/([^/]+)$/)?.[1]
      if (home) {
        if (home === r.root) { r.cwd = ''; return true }
        if (!r.folders[home]) return fail(`cd: ${to}: No such file or directory`)
        openFolder(r, home)
        return true
      }
      if (r.root === null) {
        const [name, ...inside] = to.replace(/^\.\//, '').split('/')
        if (!r.folders[name]) return fail(`cd: ${to}: No such file or directory`)
        openFolder(r, name)
        if (inside.length) return shell(ctx, [{ text: 'cd' }, { text: inside.join('/') }])
        return true
      }
      const path = toPath(r, to)
      if (path === null) {
        const up = to.match(/^(?:\.\.\/)*\.\.(?:\/([^/.][^/]*))?$/)
        openFolder(r, null)
        if (up?.[1]) return shell(ctx, [{ text: 'cd' }, { text: up[1] }])
        return true
      }
      if (has(r.files, path)) return fail(`cd: ${to}: Not a directory`)
      if (!isFolder(r, path)) return fail(`cd: ${to}: No such file or directory`)
      r.cwd = path ? `${path}/` : ''
      return true
    }
    case 'mkdir': {
      if (!args.length) return fail('mkdir: missing operand')
      for (const a of args) {
        if (r.root === null) {
          const name = a.replace(/^\.\//, '').replace(/\/+$/, '')
          if (name.includes('/')) return fail('In the home folder, make one folder at a time.')
          if (r.folders[name]) { if (!flags.includes('p')) return fail(`mkdir: cannot create directory '${name}': File exists`) }
          else r.folders[name] = {}
          continue
        }
        const path = toPath(r, a)
        if (!path) return fail(`mkdir: cannot create directory '${a}'`)
        if (isFolder(r, path) || has(r.files, path)) { if (flags.includes('p')) continue; return fail(`mkdir: cannot create directory '${a}': File exists`) }
        if (!isFolder(r, parentOf(path)) && !flags.includes('p')) return fail(`mkdir: cannot create directory '${a}': No such file or directory (add -p to make the folders above it too)`)
        path.split('/').forEach((_, i, all) => r.dirs.push(all.slice(0, i + 1).join('/')))
        r.dirs = unique(r.dirs)
      }
      return true
    }
    case 'ls': {
      const all = flags.includes('a')
      if (r.root === null) {
        const names = Object.keys(r.folders)
        say(names.length ? names.map(n => `${n}/`).join('  ') : '(no folders yet: make one with mkdir)')
        return true
      }
      const path = toPath(r, args[0] ?? '.')
      if (path !== null && has(r.files, path)) { say(path); return true }
      if (path === null || !isFolder(r, path)) return fail(`ls: cannot access '${args[0]}': No such file or directory`)
      const prefix = path ? `${path}/` : ''
      const inside = [...folders(r).map(d => `${d}/`), ...Object.keys(r.files)].filter(f => f.startsWith(prefix) && f !== prefix)
        .map(f => f.slice(prefix.length)).map(f => (f.includes('/') ? f.slice(0, f.indexOf('/') + 1) : f))
      if (all && !path && r.initialized) inside.push('.git/')
      const names = unique(inside).filter(f => all || !f.startsWith('.')).sort()
      say(names.length ? names.join(flags.includes('l') ? '\n' : '  ') : '(empty directory)')
      return true
    }
  }

  if (!['cat', 'touch', 'rm', 'mv', 'cp', 'grep', 'nano', 'vim', 'vi', 'code'].includes(cmd)) return false
  if (needsFolder()) return true
  const file = args[0] === undefined ? null : toPath(r, args[0])

  switch (cmd) {
    case 'cat': {
      if (!args.length) return fail('cat: which file?')
      for (const a of args) {
        const path = toPath(r, a)
        if (path === null || !has(r.files, path)) return fail(`cat: ${a}: ${path !== null && isFolder(r, path) ? 'Is a directory' : 'No such file or directory'}`)
        ctx.write(r.files[path])
      }
      return true
    }
    case 'nano': case 'vim': case 'vi': case 'code': {
      if (!file) return fail(`${cmd}: which file? For example: ${cmd} notes.txt`)
      if (isFolder(r, file)) return fail(`${args[0]} is a directory`)
      r.editor = { kind: 'file', path: file, text: r.files[file] ?? '' }
      return true
    }
    case 'touch':
      for (const a of args) {
        const path = toPath(r, a)
        if (!path || !isFolder(r, parentOf(path))) return fail(`touch: cannot touch '${a}': No such file or directory`)
        r.files[path] ??= ''
      }
      return true
    case 'rm':
      if (!args.length) return fail('rm: missing operand')
      for (const a of args) {
        const path = toPath(r, a)
        if (a.replace(/\/$/, '') === '.git' && flags.includes('r')) {
          for (const f of ['commits', 'branches', 'index', 'remotes', 'tracking', 'upstream', 'tags', 'localConfig']) r[f] = {}
          Object.assign(r, { initialized: false, stash: [], reflog: [], op: null, bisect: null, head: 'main', detached: null })
          continue
        }
        if (path && isFolder(r, path)) {
          if (!flags.includes('r')) return fail(`rm: cannot remove '${a}': Is a directory`)
          for (const f of Object.keys(r.files)) if (f.startsWith(`${path}/`)) delete r.files[f]
          r.dirs = r.dirs.filter(d => d !== path && !d.startsWith(`${path}/`))
          continue
        }
        const found = matchPaths(r, a, Object.keys(r.files))
        if (!found.length && !flags.includes('f')) return fail(`rm: cannot remove '${a}': No such file or directory`)
        for (const f of found) delete r.files[f]
      }
      return true
    case 'mv': case 'cp': {
      if (args.length < 2) return fail(`${cmd}: missing destination file operand`)
      const to = destination(r, args[1], file)
      if (!file || !has(r.files, file)) return fail(`${cmd}: cannot stat '${args[0]}': No such file or directory`)
      if (!to) return fail(`${cmd}: cannot use '${args[1]}': No such file or directory`)
      r.files[to] = r.files[file]
      if (cmd === 'mv' && to !== file) delete r.files[file]
      return true
    }
    case 'grep': {
      const [text, ...where] = args
      if (!text) return fail('grep: which text? For example: grep "total" cart.js')
      const names = Object.keys(r.files).sort()
      const targets = where.length ? unique(where.flatMap(w => matchPaths(r, w, names))) : names
      const hits = targets.flatMap(f => r.files[f].split('\n').map((l, i) => [f, i + 1, l]))
        .filter(([, , l]) => (flags.includes('i') ? l.toLowerCase().includes(text.toLowerCase()) : l.includes(text)))
      if (!hits.length) return fail('')
      ctx.write(hits.map(([f, n, l]) => `${targets.length > 1 ? `${f}:` : ''}${flags.includes('n') ? `${n}:` : ''}${l}\n`).join(''))
      return true
    }
  }
}

// Where mv and cp put a file: into a folder, or under a new name.
export function destination(r, input, file) {
  const to = toPath(r, input)
  if (to === null || !file) return null
  if (isFolder(r, to)) return `${to ? `${to}/` : ''}${file.split('/').at(-1)}`
  return input.endsWith('/') || !isFolder(r, parentOf(to)) ? null : to
}

export function writeFile(r, name, op, text) {
  const path = toPath(r, name)
  if (!path || !isFolder(r, parentOf(path))) return `${name}: No such file or directory`
  if (isFolder(r, path)) return `${name}: Is a directory`
  r.files[path] = (op === '>>' ? r.files[path] ?? '' : '') + text
  return null
}

// "npm test" stands in for a real test suite: a script passes when a file
// contains the text the exercise expects.
export function npm(ctx, words) {
  const { r, say, fail } = ctx
  const [sub, name] = words.slice(1).map(w => w.text)
  const script = sub === 'run' ? name : sub
  if (sub === 'install' || sub === 'ci') return say('up to date (this practice terminal has nothing to download)')
  const test = r.scripts[script]
  if (!test) return fail(`npm error Missing script: "${script ?? ''}"`)
  const ok = (r.files[test.file] ?? '').includes(test.includes)
  if (ok) return say(`> ${script}\n\n✓ ${test.name ?? 'all tests passed'}`)
  return fail(`> ${script}\n\n✗ ${test.name ?? 'test failed'}\n  look in ${test.file}`)
}

export const anyChanges = (r) => {
  const s = fileStates(r)
  return [...s.modified, ...s.deleted, ...s.conflicts]
}
