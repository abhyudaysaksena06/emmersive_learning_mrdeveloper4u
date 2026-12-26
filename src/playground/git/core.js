// State and pure helpers for the Git simulator: the commit graph, refs, line
// diffs and three-way merges. Nothing here prints; commands live next door.
//
// Like real Git, every commit holds a full snapshot (tree) and points at its
// parents, a branch is only a name for a commit, and the index holds the
// snapshot that the next commit will save.

// What belongs to one project folder. `cd` swaps these for another folder's.
const folderState = () => ({
  initialized: false,
  files: {},          // working directory: path -> content
  dirs: [],           // folders made with mkdir (Git itself ignores empty ones)
  cwd: '',            // '' at the top of the project, otherwise 'src/'
  index: {},          // staging area: path -> content
  staged: [],         // paths whose index differs from the last commit (derived)
  commits: {},        // hash -> { hash, msg, tree, parents, author, at }
  branches: {},       // name -> hash, or null before the first commit
  head: 'main',       // current branch, or null when HEAD is detached
  detached: null,     // the commit HEAD points at when it is detached
  previous: null,     // where "git switch -" goes
  op: null,           // a merge, rebase, cherry-pick, revert or stash pop in progress
  mergedFrom: [],     // names merged so far
  remotes: {},        // name -> url
  tracking: {},       // 'origin/main' -> hash, as of the last fetch
  upstream: {},       // local branch -> 'origin/main'
  tags: {},           // name -> { hash, msg }
  stash: [],          // newest first
  reflog: [],         // newest first: { hash, note }
  bisect: null,
  localConfig: {},
  scripts: {},        // pretend npm scripts: { test: { file, includes } }
})

export const initialRepo = () => ({
  version: 3,
  root: 'practice-repo', // name of the open folder, null in the home folder
  folders: {},           // the other project folders
  server: {},            // url -> a repository on the pretend GitHub
  config: { 'user.name': 'You', 'user.email': 'you@example.com' },
  signedIn: false,       // gh auth login
  clock: 0,              // orders commits; also gives them a date
  editor: null,          // { kind, path, text } while a text editor is open
  ...folderState(),
})

export const has = (obj, key) => Object.hasOwn(obj, key)
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
export const unique = (list) => [...new Set(list)]

// ── folders ──
export function openFolder(r, name) {
  const fields = Object.keys(folderState())
  if (r.root !== null) r.folders[r.root] = Object.fromEntries(fields.map(k => [k, r[k]]))
  Object.assign(r, folderState(), name === null ? {} : r.folders[name])
  r.root = name
  r.cwd = ''
  if (name !== null) delete r.folders[name]
}

// ── commits and refs ──
function hashOf(text) {
  let a = 0xdeadbeef, b = 0x41c6ce57
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i)
    a = Math.imul(a ^ ch, 2654435761)
    b = Math.imul(b ^ ch, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return ((b >>> 0).toString(16) + (a >>> 0).toString(16)).padStart(10, '0').slice(0, 7)
}
export const objectHash = (value) => hashOf(JSON.stringify(value))

// Does not move any branch.
export function makeCommit(r, { msg, tree, parents, author }) {
  const at = ++r.clock
  const c = { msg, tree: { ...tree }, parents, author: author ?? setting(r, 'user.name'), at }
  c.hash = objectHash(c)
  r.commits[c.hash] = c
  return c
}

export const setting = (r, key) => r.localConfig[key] ?? r.config[key]
export const headHash = (r) => (r.head === null ? r.detached : r.branches[r.head] ?? null)
export const treeOf = (r, hash) => r.commits[hash]?.tree ?? {}
export const headTree = (r) => treeOf(r, headHash(r))
export const subject = (c) => c.msg.split('\n')[0]
export const stagedNames = (r) =>
  unique([...Object.keys(r.index), ...Object.keys(headTree(r))]).filter(f => r.index[f] !== headTree(r)[f]).sort()

export function moveHead(r, hash, note) {
  if (r.head === null) r.detached = hash
  else r.branches[r.head] = hash
  r.reflog.unshift({ hash, note })
}

// Every commit reachable from here, newest first.
export function history(r, hash, commits = r.commits) {
  const seen = new Set()
  const queue = [hash]
  while (queue.length) {
    const h = queue.pop()
    if (!h || seen.has(h) || !commits[h]) continue
    seen.add(h)
    queue.push(...commits[h].parents)
  }
  return [...seen].map(h => commits[h]).sort((a, b) => b.at - a.at)
}
export const contains = (r, tip, hash) => history(r, tip).some(c => c.hash === hash)
export const mergeBase = (r, a, b) => {
  const theirs = new Set(history(r, b).map(c => c.hash))
  return history(r, a).find(c => theirs.has(c.hash))?.hash ?? null
}
// commits in `to` that are not in `from`, newest first
export const between = (r, from, to) => {
  const known = new Set(history(r, from).map(c => c.hash))
  return history(r, to).filter(c => !known.has(c.hash))
}

// Turns HEAD~2, main, v1.0, origin/main, HEAD@{1} or a short hash into a full
// hash; null when nothing matches.
export function resolve(r, name) {
  if (!name) return null
  const [, base, steps] = name.match(/^(.*?)((?:~\d*|\^\d*)*)$/)
  let hash = resolveBase(r, base)
  for (const [, sign, n] of steps.matchAll(/([~^])(\d*)/g)) {
    if (sign === '^') hash = r.commits[hash]?.parents[(n === '' ? 1 : Number(n)) - 1] ?? null
    else for (let i = 0; i < (n === '' ? 1 : Number(n)); i++) hash = r.commits[hash]?.parents[0] ?? null
  }
  return hash
}
function resolveBase(r, name) {
  if (name === 'HEAD' || name === '@') return headHash(r)
  if (name === 'ORIG_HEAD') return r.origHead ?? null
  if (name === '@{u}' || name === '@{upstream}') return r.tracking[r.upstream[r.head]] ?? null
  const log = name.match(/^(?:HEAD)?@\{(\d+)\}$/)
  if (log) return r.reflog[log[1]]?.hash ?? null
  const stash = name.match(/^stash(?:@\{(\d+)\})?$/)
  if (stash) return r.stash[stash[1] ?? 0]?.hash ?? null
  if (r.branches[name]) return r.branches[name]
  if (r.tags[name]) return r.tags[name].hash
  if (r.tracking[name]) return r.tracking[name]
  if (r.tracking[`${name}/main`]) return r.tracking[`${name}/main`]
  if (/^[0-9a-f]{4,}$/.test(name)) {
    const found = Object.keys(r.commits).filter(h => h.startsWith(name.slice(0, 7)))
    if (found.length === 1) return found[0]
  }
  return null
}

// ── .gitignore ──
export function isIgnored(r, path) {
  let ignored = false
  for (const line of (r.files['.gitignore'] ?? '').split('\n')) {
    const text = line.trim()
    if (!text || text.startsWith('#')) continue
    const negate = text.startsWith('!')
    if (ignoreRegex(negate ? text.slice(1) : text).test(path)) ignored = !negate
  }
  return ignored
}
function ignoreRegex(pattern) {
  const folderOnly = pattern.endsWith('/')
  const body = pattern.replace(/\/$/, '')
  const anchored = body.includes('/')
  return new RegExp(`${anchored ? '^' : '(^|/)'}${globSource(body.replace(/^\//, ''))}${folderOnly ? '/' : '(/|$)'}`)
}
const globSource = (glob) => glob.replace(/[.+^${}()|[\]\\]/g, '\\$&')
  .replace(/\*\*\/|\*\*|\*|\?/g, m => ({ '**/': '(.*/)?', '**': '.*', '*': '[^/]*', '?': '[^/]' })[m])
export const matchGlob = (glob, path) => new RegExp(`^${globSource(glob)}$`).test(path)

// ── working directory ──
// What git status would say about each file.
export function fileStates(r) {
  const names = Object.keys(r.files).sort()
  const conflicts = r.op?.conflicts ?? []
  return {
    conflicts,
    ignored: names.filter(f => !has(r.index, f) && isIgnored(r, f)),
    untracked: names.filter(f => !has(r.index, f) && !conflicts.includes(f) && !isIgnored(r, f)),
    modified: names.filter(f => has(r.index, f) && r.files[f] !== r.index[f] && !conflicts.includes(f)),
    deleted: Object.keys(r.index).filter(f => !has(r.files, f) && !conflicts.includes(f)).sort(),
  }
}
export const isClean = (r) => {
  const s = fileStates(r)
  return !r.op && !stagedNames(r).length && !s.modified.length && !s.deleted.length
}

// Rewrites the working directory and index to match another snapshot. Files that
// are the same in both keep any local edits. Returns the names of edited files
// that would be lost; when there are any, nothing is changed.
export function moveTo(r, tree) {
  const from = headTree(r)
  const changed = unique([...Object.keys(from), ...Object.keys(tree)]).filter(f => from[f] !== tree[f])
  const blocked = changed.filter(f => ((has(r.files, f) && r.files[f] !== from[f]) || r.index[f] !== from[f]) && r.files[f] !== tree[f])
  if (blocked.length) return blocked
  for (const f of changed) {
    if (has(tree, f)) { r.files[f] = tree[f]; r.index[f] = tree[f] }
    else { delete r.files[f]; delete r.index[f] }
  }
  return []
}
// git reset --hard: untracked files stay.
export function forceTo(r, tree) {
  for (const f of unique([...Object.keys(r.index), ...Object.keys(headTree(r))])) delete r.files[f]
  Object.assign(r.files, tree)
  r.index = { ...tree }
}

// ── line diffs ──
export const linesOf = (text) => {
  if (!text) return []
  const lines = text.split('\n')
  if (lines.at(-1) === '') lines.pop()
  return lines
}
const textOf = (lines) => (lines.length ? lines.join('\n') + '\n' : '')

// [' ' | '-' | '+', line] for every line of both texts
export function diffLines(before, after) {
  const a = linesOf(before), b = linesOf(after)
  const common = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i][j] = a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1])
    }
  }
  const out = []
  let i = 0, j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { out.push([' ', a[i]]); i++; j++ }
    else if (i < a.length && (j >= b.length || common[i + 1][j] >= common[i][j + 1])) out.push(['-', a[i++]])
    else out.push(['+', b[j++]])
  }
  return out
}

export function changedFiles(from, to) {
  return unique([...Object.keys(from), ...Object.keys(to)]).filter(f => from[f] !== to[f]).sort()
}

// Changes from base to side, as [first base line, base line after the change, new lines].
function edits(base, side) {
  const list = []
  let at = 0, open = null
  for (const [mark, line] of diffLines(base, side)) {
    if (mark === ' ') { open = null; at++; continue }
    if (!open) list.push(open = [at, at, []])
    if (mark === '-') open[1] = ++at
    else open[2].push(line)
  }
  return list
}

// Merges two versions of one file. Changes that touch the same or neighbouring
// lines conflict, as they do in Git.
function mergeText(base, ours, theirs, name, ourName) {
  const lines = linesOf(base)
  const queue = [...edits(base, ours).map(e => ({ e, side: 0 })), ...edits(base, theirs).map(e => ({ e, side: 1 }))]
    .sort((x, y) => x.e[0] - y.e[0] || x.e[1] - y.e[1])
  const parts = [] // { same, a, b }: lines both versions share, or ones that disagree
  const agree = (list) => {
    if (!list.length) return
    if (parts.at(-1)?.same) { parts.at(-1).a.push(...list); parts.at(-1).b.push(...list) }
    else parts.push({ same: true, a: [...list], b: [...list] })
  }
  let at = 0
  while (queue.length) {
    const group = [queue.shift()]
    let end = group[0].e[1]
    while (queue.length && queue[0].e[0] <= end) { group.push(queue.shift()); end = Math.max(end, group.at(-1).e[1]) }
    const start = group[0].e[0]
    agree(lines.slice(at, start))
    // what one side made of the lines start..end
    const version = (side) => {
      const result = []
      let pos = start
      for (const { e } of group.filter(g => g.side === side)) { result.push(...lines.slice(pos, e[0]), ...e[2]); pos = e[1] }
      return [...result, ...lines.slice(pos, end)]
    }
    const a = version(0), b = version(1)
    const sides = new Set(group.map(g => g.side))
    if (sides.size === 1) agree(sides.has(0) ? a : b)
    else if (a.join('\n') === b.join('\n')) agree(a)
    else {
      for (const [mark, line] of diffLines(textOf(a), textOf(b))) {
        if (mark === ' ') { agree([line]); continue }
        if (parts.at(-1)?.same !== false) parts.push({ same: false, a: [], b: [] })
        parts.at(-1)[mark === '-' ? 'a' : 'b'].push(line)
      }
    }
    at = end
  }
  agree(lines.slice(at))
  // like Git, show conflicts with three or fewer shared lines between them as one
  for (let i = 1; i < parts.length - 1; i++) {
    if (!parts[i].same || parts[i].a.length > 3) continue
    const [before, middle, after] = parts.splice(i - 1, 3)
    parts.splice(--i, 0, { same: false, a: [...before.a, ...middle.a, ...after.a], b: [...before.b, ...middle.b, ...after.b] })
  }
  return {
    text: textOf(parts.flatMap(p => (p.same ? p.a : [`<<<<<<< ${ourName}`, ...p.a, '=======', ...p.b, `>>>>>>> ${name}`]))),
    conflict: parts.some(p => !p.same),
  }
}

// [old path, new path] for files that moved: gone from one place, and at least
// half the same in a new one.
export function renames(from, to) {
  const added = Object.keys(to).filter(f => !has(from, f))
  const found = []
  for (const old of Object.keys(from).filter(f => !has(to, f))) {
    const alike = (f) => {
      const lines = diffLines(from[old], to[f])
      return lines.length ? 2 * lines.filter(([m]) => m === ' ').length / (linesOf(from[old]).length + linesOf(to[f]).length) : 0
    }
    const best = added.filter(f => !found.some(([, t]) => t === f)).map(f => [alike(f), f]).sort((a, b) => b[0] - a[0])[0]
    if (best?.[0] >= 0.5) found.push([old, best[1]])
  }
  return found
}

export function mergeTrees(base, ours, theirs, name, ourName = 'HEAD') {
  // a file that one side renamed is followed, so the other side's edits land in it
  base = { ...base }; ours = { ...ours }; theirs = { ...theirs }
  for (const [side, other] of [[ours, theirs], [theirs, ours]]) {
    for (const [from, to] of renames(base, side)) {
      if (!has(other, from) || has(other, to)) continue
      for (const tree of [base, other]) { tree[to] = tree[from]; delete tree[from] }
    }
  }
  const merged = { ...ours }
  const conflicts = []
  for (const f of changedFiles(base, theirs)) {
    if (theirs[f] === ours[f]) continue
    if (ours[f] === base[f]) {
      if (has(theirs, f)) merged[f] = theirs[f]
      else delete merged[f]
    } else if (!has(ours, f) || !has(theirs, f)) {
      // one side changed the file and the other deleted it: keep the changed one and ask
      merged[f] = ours[f] ?? theirs[f]
      conflicts.push(f)
    } else {
      const m = mergeText(base[f] ?? '', ours[f], theirs[f], name, ourName)
      merged[f] = m.text
      if (m.conflict) conflicts.push(f)
    }
  }
  return { merged, conflicts }
}

// ── commit graph for the picture and for git log --graph ──
// Each row is one commit with its column, the columns open above it and the
// columns of its parents below it.
export function graphRows(r, tips) {
  const lanes = [] // the commit each column is waiting for
  const seen = new Map(tips.flatMap(t => history(r, t)).map(c => [c.hash, c]))
  return [...seen.values()].sort((a, b) => b.at - a.at).map(c => {
    let col = lanes.indexOf(c.hash)
    if (col < 0) { col = lanes.indexOf(null); if (col < 0) col = lanes.length }
    const above = lanes.map((h, i) => (h === null ? null : { from: i, to: h === c.hash ? col : i })).filter(Boolean)
    lanes.forEach((h, i) => { if (h === c.hash) lanes[i] = null })
    const parentCols = c.parents.map((p, i) => {
      let to = lanes.indexOf(p)
      if (to < 0) {
        to = i === 0 ? col : lanes.indexOf(null)
        if (to < 0) to = lanes.length
        lanes[to] = p
      }
      return to
    })
    // drawn only when no other open line already goes there
    while (lanes.length && lanes.at(-1) === null) lanes.pop()
    return { commit: c, col, above, parentCols, open: lanes.map(h => h !== null) }
  })
}

// ── repos saved by earlier versions of this page ──
export function upgradeRepo(repo) {
  if (repo.version === 3) return repo
  const r = { ...initialRepo(), initialized: repo.initialized, files: { ...repo.files }, head: repo.head }
  if (!repo.initialized) return r
  const known = new Map() // old hash -> new hash
  const chains = {}
  for (const [name, list] of Object.entries(repo.branches)) {
    let parent = null, tree = {}
    chains[name] = list.map(old => {
      // the first version kept only file names, so use today's contents
      if (!old.tree) { tree = { ...tree }; for (const f of old.files ?? []) if (f in repo.files) tree[f] = repo.files[f] }
      if (!known.has(old.hash)) {
        known.set(old.hash, makeCommit(r, { msg: old.msg, tree: old.tree ?? tree, parents: parent ? [parent] : [] }).hash)
      }
      return parent = known.get(old.hash)
    })
    r.branches[name] = parent
  }
  r.index = { ...headTree(r), ...(repo.version === 2 ? repo.index : Object.fromEntries((repo.staged ?? []).map(f => [f, repo.files[f]]))) }
  // files that belong only to other branches should not sit in this one
  const elsewhere = Object.values(r.commits).flatMap(c => Object.keys(c.tree))
  if (repo.version !== 2) for (const f of Object.keys(r.files)) if (!(f in r.index) && elsewhere.includes(f)) delete r.files[f]
  r.mergedFrom = repo.mergedFrom ?? []
  if (repo.merging) {
    const { name, conflicts, commits } = repo.merging
    r.op = { kind: 'merge', name, conflicts, other: known.get(commits.at(-1)?.hash) ?? r.branches[name], msg: `Merge branch '${name}'` }
  }
  if (repo.remote) {
    r.remotes.origin = repo.remote
    const site = newServerRepo()
    for (const [name, count] of Object.entries(repo.pushed ?? {})) {
      const hash = chains[name]?.[count - 1]
      if (!hash) continue
      site.branches[name] = r.tracking[`origin/${name}`] = hash
      for (const c of history(r, hash)) site.commits[c.hash] = c
      if (repo.upstream?.[name]) r.upstream[name] = `origin/${name}`
    }
    r.server[repo.remote] = site
  }
  r.staged = stagedNames(r)
  return r
}

export const newServerRepo = () => ({ branches: {}, commits: {}, tags: {}, issues: [], prs: [], releases: [], parent: null })
