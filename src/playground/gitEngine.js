// A tiny in-browser Git simulator for the terminal mission.
// Pure functions: runCommand(repo, line) -> { repo, output }.
// Supports the commands the Git course teaches — enough to FEEL the workflow.

export function initialRepo() {
  return {
    initialized: false,
    files: {},            // working directory: name -> content
    staged: [],           // staged file names
    branches: { },        // branch -> [{hash, msg}]
    head: 'main',
    mergedFrom: [],       // branch names merged into main (for checks)
    remote: null,         // origin URL once added
    pushed: {},           // branch -> number of commits on the remote
  }
}

const hash = () => Math.random().toString(16).slice(2, 9)

function currentLog(repo) { return repo.branches[repo.head] ?? [] }

export function runCommand(repo, line) {
  const r = structuredClone(repo)
  const out = []
  const say = (s) => out.push(s)
  const parts = line.trim().split(/\s+/)
  const cmd = parts[0]

  // ── shell basics ──
  if (cmd === 'ls') {
    const names = Object.keys(r.files)
    say(names.length ? names.join('  ') : '(empty directory)')
    return { repo: r, output: out }
  }
  if (cmd === 'cat') {
    say(r.files[parts[1]] ?? `cat: ${parts[1]}: No such file`)
    return { repo: r, output: out }
  }
  if (cmd === 'echo') {
    // echo "text" > file  |  echo "text" >> file
    const m = line.match(/^echo\s+"?([^">]*?)"?\s*(>>|>)\s*(\S+)$/)
    if (!m) { say(line.replace(/^echo\s+/, '').replace(/"/g, '')); return { repo: r, output: out } }
    const [, text, op, file] = m
    r.files[file] = op === '>>' ? (r.files[file] ?? '') + text + '\n' : text + '\n'
    return { repo: r, output: out }
  }
  if (cmd === 'clear') return { repo: r, output: ['__CLEAR__'] }
  if (cmd === 'help') {
    say('available: git init/status/add/commit/branch/switch/checkout/log/merge/remote/push · echo "x" > file · ls · cat · clear')
    return { repo: r, output: out }
  }

  if (cmd !== 'git') { say(`${cmd}: command not found (try "help")`); return { repo: r, output: out } }

  const sub = parts[1]
  if (sub === 'init') {
    if (r.initialized) say('Reinitialized existing Git repository.')
    else { r.initialized = true; r.branches = { main: [] }; r.head = 'main'; say('Initialized empty Git repository in ~/practice-repo/.git/') }
    return { repo: r, output: out }
  }
  if (!r.initialized) { say('fatal: not a git repository — run "git init" first'); return { repo: r, output: out } }

  switch (sub) {
    case 'status': {
      say(`On branch ${r.head}`)
      if (r.staged.length) say('Changes to be committed:\n  ' + r.staged.map(f => `new file: ${f}`).join('\n  '))
      const unstaged = Object.keys(r.files).filter(f => !r.staged.includes(f))
      if (unstaged.length) say('Untracked files:\n  ' + unstaged.join('\n  '))
      if (!r.staged.length && !unstaged.length) say('nothing to commit, working tree clean')
      break
    }
    case 'add': {
      const target = parts[2]
      if (!target) { say('Nothing specified. Try "git add <file>" or "git add ."'); break }
      const names = target === '.' ? Object.keys(r.files) : [target]
      const missing = names.filter(n => !(n in r.files))
      if (missing.length) { say(`fatal: pathspec '${missing[0]}' did not match any files`); break }
      r.staged = [...new Set([...r.staged, ...names])]
      break
    }
    case 'commit': {
      const m = line.match(/-m\s+"([^"]+)"/) ?? line.match(/-m\s+(\S+)/)
      if (!m) { say('error: use git commit -m "your message"'); break }
      if (!r.staged.length) { say('nothing to commit (use "git add" first)'); break }
      const c = { hash: hash(), msg: m[1], files: [...r.staged] }
      r.branches[r.head] = [...currentLog(r), c]
      say(`[${r.head} ${c.hash}] ${c.msg}\n ${r.staged.length} file(s) changed`)
      r.staged = []
      break
    }
    case 'branch': {
      const name = parts[2]
      if (!name) { say(Object.keys(r.branches).map(b => (b === r.head ? '* ' : '  ') + b).join('\n')); break }
      if (r.branches[name]) { say(`fatal: a branch named '${name}' already exists`); break }
      r.branches[name] = [...currentLog(r)]
      break
    }
    case 'switch':
    case 'checkout': {
      let name = parts[2]
      if (name === '-c' || name === '-b') {
        name = parts[3]
        if (!name) { say('error: branch name required'); break }
        if (!r.branches[name]) r.branches[name] = [...currentLog(r)]
      }
      if (!name) { say('error: branch name required'); break }
      if (!r.branches[name]) { say(`fatal: invalid reference: ${name}`); break }
      r.head = name
      say(`Switched to branch '${name}'`)
      break
    }
    case 'log': {
      const log = currentLog(r)
      if (!log.length) { say(`fatal: your current branch '${r.head}' does not have any commits yet`); break }
      say([...log].reverse().map(c => `${c.hash} ${c.msg}`).join('\n'))
      break
    }
    case 'remote': {
      // git remote add origin <url>   |   git remote -v
      if (parts[2] === 'add' && parts[3] === 'origin' && parts[4]) {
        r.remote = parts[4]
        break
      }
      if (parts[2] === '-v' || !parts[2]) {
        say(r.remote ? `origin\t${r.remote} (fetch)\norigin\t${r.remote} (push)` : '(no remotes configured)')
        break
      }
      say('usage: git remote add origin <url>')
      break
    }
    case 'push': {
      if (!r.remote) { say(`fatal: no remote configured.\nConnect one first: git remote add origin https://github.com/you/practice-repo.git`); break }
      const local = currentLog(r)
      const already = r.pushed[r.head] ?? 0
      if (local.length === already) { say('Everything up-to-date'); break }
      r.pushed = { ...r.pushed, [r.head]: local.length }
      say(`Enumerating objects: ${local.length - already}, done.\nWriting objects: 100% — done.\nTo ${r.remote}\n   ${r.head} -> ${r.head}${parts.includes('-u') ? `\nbranch '${r.head}' set up to track 'origin/${r.head}'.` : ''}`)
      break
    }
    case 'merge': {
      const name = parts[2]
      if (!name || !r.branches[name]) { say(`merge: ${name ?? '?'} - not something we can merge`); break }
      const ours = currentLog(r)
      const theirs = r.branches[name]
      const newOnes = theirs.filter(c => !ours.some(o => o.hash === c.hash))
      if (!newOnes.length) { say('Already up to date.'); break }
      r.branches[r.head] = [...ours, ...newOnes]
      r.mergedFrom = [...new Set([...r.mergedFrom, name])]
      say(`Updating…\nFast-forward\n ${newOnes.length} commit(s) merged from '${name}'`)
      break
    }
    default:
      say(`git: '${sub}' is not a git command (in this simulator). Try "help".`)
  }
  return { repo: r, output: out }
}
