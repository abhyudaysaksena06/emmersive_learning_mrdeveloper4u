// A tiny in-browser Git simulator for the terminal mission.
// Pure functions: runCommand(repo, line) -> { repo, output }.
// Supports the commands the Git course teaches — enough to FEEL the workflow.
//
// Like real Git, every commit holds a full snapshot of the project (its tree),
// and the staging area (index) holds the snapshot the next commit will save.
// "Staged", "modified" and "untracked" all come from comparing those with the
// working directory.

export function initialRepo() {
  return {
    version: 2,
    initialized: false,
    files: {},            // working directory: name -> content
    index: {},            // staging area: name -> content
    staged: [],           // names whose index differs from the last commit (derived)
    branches: { },        // branch -> [{hash, msg, tree}], oldest first
    head: 'main',
    merging: null,        // { name, commits, conflicts } while a conflict is open
    mergedFrom: [],       // branch names merged so far (for checks)
    remote: null,         // origin URL once added
    pushed: {},           // branch -> number of commits on the remote
    upstream: {},         // branches paired with the remote (push -u)
  }
}

// Repos saved before version 2 kept only file names in commits. Rebuild their
// snapshots from the current file contents, the only ones that were saved.
export function upgradeRepo(repo) {
  if (repo.version === 2) return repo
  const branches = {}
  for (const [name, commits] of Object.entries(repo.branches)) {
    let tree = {}
    branches[name] = commits.map(c => {
      tree = { ...tree }
      for (const f of c.files ?? []) if (f in repo.files) tree[f] = repo.files[f]
      return { hash: c.hash, msg: c.msg, tree }
    })
  }
  const next = { ...initialRepo(), ...repo, version: 2, branches }
  next.index = { ...headTree(next) }
  for (const f of repo.staged) next.index[f] = repo.files[f]
  // files that belong only to other branches should not sit in this one
  const elsewhere = Object.values(branches).flat().flatMap(c => Object.keys(c.tree))
  next.files = Object.fromEntries(Object.entries(repo.files)
    .filter(([f]) => f in next.index || !elsewhere.includes(f)))
  next.staged = stagedNames(next)
  return next
}

const hash = () => Math.random().toString(16).slice(2, 9).padEnd(7, '0')
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const has = (obj, key) => Object.hasOwn(obj, key)

const currentLog = (r) => r.branches[r.head] ?? []
const headTree = (r) => currentLog(r).at(-1)?.tree ?? {}
const stagedNames = (r) => Object.keys(r.index).filter(f => r.index[f] !== headTree(r)[f])

// What git status would say about each file in the working directory.
export function fileStates(r) {
  const names = Object.keys(r.files)
  const conflicts = r.merging?.conflicts ?? []
  return {
    conflicts,
    untracked: names.filter(f => !has(r.index, f)),
    modified: names.filter(f => has(r.index, f) && r.files[f] !== r.index[f] && !conflicts.includes(f)),
  }
}

// Rewrites the working directory and index to match another snapshot. Files that
// are the same in both keep any local edits. Returns the names of edited files
// that would be lost; when there are any, nothing is changed.
function moveTo(r, tree) {
  const from = headTree(r)
  const changed = [...new Set([...Object.keys(from), ...Object.keys(tree)])].filter(f => from[f] !== tree[f])
  const blocked = changed.filter(f => r.files[f] !== from[f] || r.index[f] !== from[f])
  if (blocked.length) return blocked
  for (const f of changed) {
    if (has(tree, f)) { r.files[f] = tree[f]; r.index[f] = tree[f] }
    else { delete r.files[f]; delete r.index[f] }
  }
  return []
}

const wouldLose = (files, action) =>
  `error: Your local changes to the following files would be overwritten by ${action}:\n  ${files.join('\n  ')}\nCommit your changes before you ${action === 'merge' ? 'merge' : 'switch branches'}.\nAborting`

// Marks the lines that differ; lines shared at the top and bottom stay outside.
function conflictText(ours, theirs, name) {
  const a = ours.split('\n'), b = theirs.split('\n')
  const top = [], bottom = []
  while (a.length && b.length && a[0] === b[0]) { top.push(a.shift()); b.shift() }
  while (a.length && b.length && a.at(-1) === b.at(-1)) { bottom.unshift(a.pop()); b.pop() }
  return [...top, '<<<<<<< HEAD', ...a, '=======', ...b, `>>>>>>> ${name}`, ...bottom].join('\n')
}

export function runCommand(repo, line) {
  const r = structuredClone(repo)
  const out = []
  const say = (s) => out.push(s)
  run(r, line.trim(), say)
  r.staged = stagedNames(r)
  return { repo: r, output: out }
}

function run(r, line, say) {
  const parts = line.split(/\s+/)
  const cmd = parts[0]

  // ── shell basics ──
  if (cmd === 'ls') {
    const names = Object.keys(r.files)
    return say(names.length ? names.join('  ') : '(empty directory)')
  }
  if (cmd === 'cat') {
    return say(has(r.files, parts[1]) ? r.files[parts[1]].replace(/\n$/, '') : `cat: ${parts[1]}: No such file`)
  }
  if (cmd === 'echo') {
    // echo "text" > file  |  echo "text" >> file
    const m = line.match(/^echo\s+(?:"([^"]*)"|'([^']*)'|([^"'>]*?))\s*(>>|>)\s*(\S+)$/)
    if (!m) return say(line.replace(/^echo\s*/, '').replace(/"/g, ''))
    const [, double, single, bare, op, file] = m
    const text = (double ?? single ?? bare) + '\n'
    r.files[file] = op === '>>' ? (r.files[file] ?? '') + text : text
    return
  }
  if (cmd === 'clear') return say('__CLEAR__')
  if (cmd === 'help') {
    return say('available: git init/status/add/commit/branch/switch/checkout/log/merge/remote/push · echo "x" > file · ls · cat · clear')
  }

  if (cmd !== 'git') return say(`${cmd}: command not found (try "help")`)

  const sub = parts[1]
  if (sub === 'init') {
    if (r.initialized) return say('Reinitialized existing Git repository.')
    r.initialized = true
    r.branches = { main: [] }
    r.head = 'main'
    return say('Initialized empty Git repository in ~/practice-repo/.git/')
  }
  if (!r.initialized) return say('fatal: not a git repository — run "git init" first')

  const args = parts.slice(2)
  switch (sub) {
    case 'status': return status(r, say)
    case 'add': return add(r, args, say)
    case 'commit': return commit(r, line, say)
    case 'branch': return branch(r, args, say)
    case 'switch':
    case 'checkout': return switchBranch(r, args, say)
    case 'log': {
      const log = currentLog(r)
      if (!log.length) return say(`fatal: your current branch '${r.head}' does not have any commits yet`)
      return say([...log].reverse().map(c => `${c.hash} ${c.msg}`).join('\n'))
    }
    case 'remote': {
      // git remote add origin <url>   |   git remote -v
      if (args[0] === 'add' && args[1] === 'origin' && args[2]) {
        if (r.remote) return say('error: remote origin already exists.')
        r.remote = args[2]
        return
      }
      if (args[0] === '-v' || !args[0]) {
        return say(r.remote ? `origin\t${r.remote} (fetch)\norigin\t${r.remote} (push)` : '(no remotes configured)')
      }
      return say('usage: git remote add origin <url>')
    }
    case 'push': return push(r, args, say)
    case 'merge': return merge(r, args, say)
    default:
      return say(`git: '${sub}' is not a git command (in this simulator). Try "help".`)
  }
}

function status(r, say) {
  const { conflicts, untracked, modified } = fileStates(r)
  const staged = stagedNames(r)
  say(`On branch ${r.head}`)
  if (conflicts.length) say('You have unmerged paths.\n  (fix the conflicts, then git add the files and run git commit)')
  else if (r.merging) say('All conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)')
  if (!currentLog(r).length) say('No commits yet')
  if (staged.length) {
    say('Changes to be committed:\n  ' + staged.map(f => `${has(headTree(r), f) ? 'modified' : 'new file'}: ${f}`).join('\n  '))
  }
  if (conflicts.length) say('Unmerged paths:\n  ' + conflicts.map(f => `both modified: ${f}`).join('\n  '))
  if (modified.length) say('Changes not staged for commit:\n  ' + modified.map(f => `modified: ${f}`).join('\n  '))
  if (untracked.length) say('Untracked files:\n  ' + untracked.join('\n  '))
  if (staged.length || r.merging) return
  if (modified.length) say('no changes added to commit (use "git add")')
  else if (untracked.length) say('nothing added to commit but untracked files present (use "git add" to track)')
  else say(currentLog(r).length ? 'nothing to commit, working tree clean' : 'nothing to commit (create files and use "git add" to track them)')
}

function add(r, args, say) {
  if (!args.length) return say('Nothing specified. Try "git add <file>" or "git add ."')
  const names = args.some(a => a === '.' || a === '-A') ? Object.keys(r.files) : args
  const missing = names.find(n => !has(r.files, n))
  if (missing) return say(`fatal: pathspec '${missing}' did not match any files`)
  for (const f of names) r.index[f] = r.files[f]
  if (r.merging) r.merging.conflicts = r.merging.conflicts.filter(f => !names.includes(f))
}

function commit(r, line, say) {
  if (r.merging?.conflicts.length) {
    return say(`error: Committing is not possible because you have unmerged files: ${r.merging.conflicts.join(', ')}\nFix the conflicts, then git add the files.`)
  }
  const m = line.match(/\s-(a?)m\s*(?:"([^"]+)"|'([^']+)'|([^\s"']\S*))/)
  const msg = m?.[2] ?? m?.[3] ?? m?.[4] ?? (r.merging && `Merge branch '${r.merging.name}'`)
  if (!msg) return say('error: use git commit -m "your message"')
  if (m?.[1]) for (const f of fileStates(r).modified) r.index[f] = r.files[f]

  const staged = stagedNames(r)
  if (!staged.length && !r.merging) return status(r, say)
  const first = !currentLog(r).length
  const c = { hash: hash(), msg, tree: { ...r.index } }
  r.branches[r.head] = [...currentLog(r), ...(r.merging?.commits ?? []), c]
  if (r.merging) {
    r.mergedFrom = [...new Set([...r.mergedFrom, r.merging.name])]
    r.merging = null
  }
  say(`[${r.head} ${first ? '(root-commit) ' : ''}${c.hash}] ${msg}\n ${plural(staged.length, 'file')} changed`)
}

function branch(r, args, say) {
  const [flag, target] = args
  if (!flag) {
    return say(Object.keys(r.branches).map(b => (b === r.head ? '* ' : '  ') + b).join('\n'))
  }
  if (flag === '-m' || flag === '-M') {
    if (!target) return say('fatal: branch name required')
    if (target === r.head) return
    if (r.branches[target] && flag === '-m') return say(`fatal: a branch named '${target}' already exists`)
    for (const map of [r.branches, r.pushed, r.upstream]) {
      delete map[target]
      if (map !== r.branches) delete map[r.head]
    }
    r.branches[target] = currentLog(r)
    delete r.branches[r.head]
    r.head = target
    return
  }
  if (flag === '-d' || flag === '-D') {
    if (!r.branches[target]) return say(`error: branch '${target ?? ''}' not found`)
    if (target === r.head) return say(`error: cannot delete branch '${target}' while you are on it`)
    const here = currentLog(r).map(c => c.hash)
    if (flag === '-d' && r.branches[target].some(c => !here.includes(c.hash))) {
      return say(`error: the branch '${target}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D ${target}'.`)
    }
    const tip = r.branches[target].at(-1)
    delete r.branches[target]
    return say(`Deleted branch ${target} (was ${tip.hash}).`)
  }
  if (flag.startsWith('-')) return say(`error: unknown option '${flag}' (in this simulator)`)
  if (r.branches[flag]) return say(`fatal: a branch named '${flag}' already exists`)
  if (!currentLog(r).length) return say(`fatal: not a valid object name: '${r.head}' — make your first commit before you branch`)
  r.branches[flag] = [...currentLog(r)]
}

function switchBranch(r, args, say) {
  const create = args[0] === '-c' || args[0] === '-b'
  const name = create ? args[1] : args[0]
  if (!name) return say('error: branch name required')
  if (r.merging) return say('error: you are in the middle of a merge. Finish it with git commit, or run git merge --abort.')
  if (create) {
    if (r.branches[name]) return say(`fatal: a branch named '${name}' already exists`)
    r.branches[name] = [...currentLog(r)]
    // with no commits yet there is nothing for the old branch to point at
    if (!currentLog(r).length) delete r.branches[r.head]
    r.head = name
    return say(`Switched to a new branch '${name}'`)
  }
  if (!r.branches[name]) return say(`fatal: invalid reference: ${name}`)
  if (name === r.head) return say(`Already on '${name}'`)
  const blocked = moveTo(r, r.branches[name].at(-1)?.tree ?? {})
  if (blocked.length) return say(wouldLose(blocked, 'checkout'))
  r.head = name
  say(`Switched to branch '${name}'`)
}

function push(r, args, say) {
  if (!r.remote) return say(`fatal: no remote configured.\nConnect one first: git remote add origin https://github.com/you/practice-repo.git`)
  const setUpstream = args.includes('-u') || args.includes('--set-upstream')
  const [remote, named] = args.filter(a => !a.startsWith('-'))
  if (remote && remote !== 'origin') return say(`fatal: '${remote}' does not appear to be a git repository`)
  if (!named && !r.upstream[r.head]) {
    return say(`fatal: The current branch ${r.head} has no upstream branch.\nTo push it and remember the pairing, use\n  git push -u origin ${r.head}`)
  }
  const target = named ?? r.head
  const local = r.branches[target] ?? []
  if (!local.length) return say(`error: src refspec ${target} does not match any`)
  const count = local.length - (r.pushed[target] ?? 0)
  if (count) {
    r.pushed[target] = local.length
    say(`Enumerating objects: ${count}, done.\nWriting objects: 100% — done.\nTo ${r.remote}\n   ${target} -> ${target}`)
  } else say('Everything up-to-date')
  if (setUpstream) {
    r.upstream[target] = true
    say(`branch '${target}' set up to track 'origin/${target}'.`)
  }
}

function merge(r, args, say) {
  const name = args[0]
  if (name === '--abort') {
    if (!r.merging) return say('fatal: There is no merge to abort (MERGE_HEAD missing).')
    const tree = headTree(r)
    for (const f of r.merging.touched) {
      if (has(tree, f)) { r.files[f] = tree[f]; r.index[f] = tree[f] }
      else { delete r.files[f]; delete r.index[f] }
    }
    r.merging = null
    return
  }
  if (r.merging) return say('error: Merging is not possible because you have unmerged files.\nFinish this merge with git commit, or run git merge --abort.')
  if (!name || !r.branches[name]) return say(`merge: ${name ?? '?'} - not something we can merge`)

  const ours = currentLog(r)
  const theirs = r.branches[name]
  const commits = theirs.filter(c => !ours.some(o => o.hash === c.hash))
  if (!commits.length) return say('Already up to date.')
  const theirTree = theirs.at(-1).tree

  // nothing new on our side: just move the branch label forward
  if (ours.every(o => theirs.some(c => c.hash === o.hash))) {
    const from = ours.at(-1)?.hash
    const blocked = moveTo(r, theirTree)
    if (blocked.length) return say(wouldLose(blocked, 'merge'))
    r.branches[r.head] = [...theirs]
    r.mergedFrom = [...new Set([...r.mergedFrom, name])]
    return say(`Updating ${from}..${theirs.at(-1).hash}\nFast-forward\n ${plural(commits.length, 'commit')} merged from '${name}'`)
  }

  if (stagedNames(r).length) return say(wouldLose(stagedNames(r), 'merge'))

  // both sides moved on: compare each file with the last commit they share
  const base = ours.findLast(o => theirs.some(c => c.hash === o.hash))?.tree ?? {}
  const ourTree = headTree(r)
  const merged = { ...ourTree }
  const conflicts = []
  for (const f of Object.keys(theirTree)) {
    if (theirTree[f] === base[f] || theirTree[f] === ourTree[f]) continue
    if (ourTree[f] === base[f]) merged[f] = theirTree[f]
    else { merged[f] = conflictText(ourTree[f], theirTree[f], name); conflicts.push(f) }
  }
  const touched = Object.keys(merged).filter(f => merged[f] !== ourTree[f])
  const blocked = moveTo(r, merged)
  if (blocked.length) return say(wouldLose(blocked, 'merge'))

  if (conflicts.length) {
    for (const f of conflicts) r.index[f] = ourTree[f]
    r.merging = { name, commits, conflicts, touched }
    return say(conflicts.map(f => `CONFLICT (content): Merge conflict in ${f}`).join('\n')
      + '\nAutomatic merge failed; fix conflicts and then commit the result.')
  }
  const c = { hash: hash(), msg: `Merge branch '${name}'`, tree: merged }
  r.branches[r.head] = [...ours, ...commits, c]
  r.mergedFrom = [...new Set([...r.mergedFrom, name])]
  say(`Merge made by the 'ort' strategy.\n ${plural(commits.length, 'commit')} merged from '${name}'`)
}
