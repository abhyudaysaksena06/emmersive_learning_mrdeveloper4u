// Builds the starting point of a terminal exercise from commands and helpers.
import { headTree, history, initialRepo, makeCommit, objectHash, openFolder, resolve, treeOf } from './core.js'
import { approved, pullRequest, site, siteTree } from './github.js'
import { runCommand } from '../gitEngine.js'

export const HUB = 'https://github.com/you/practice-repo.git'

// Each part is a command line or a function that changes the repo.
export function scenario(...parts) {
  let r = initialRepo()
  for (const part of parts.flat()) {
    if (typeof part === 'function') { r = structuredClone(r); part(r) }
    else {
      const result = runCommand(r, part)
      if (!result.ok) throw new Error(`Setup command failed: ${part}\n${result.output.join('\n')}`)
      r = result.repo
    }
  }
  return { ...runCommand(r, 'clear').repo, typed: [] }
}

export const write = (path, ...lines) => (r) => { r.files[path] = lines.join('\n') + '\n' }
// one commit with these files; a file set to null is deleted
export const save = (msg, files, author) => [
  (r) => { for (const [f, lines] of Object.entries(files)) if (lines === null) delete r.files[f]; else r.files[f] = [lines].flat().join('\n') + '\n' },
  (r) => { r.index = { ...r.files } },
  (r) => {
    const parent = r.head === null ? r.detached : r.branches[r.head]
    const c = makeCommit(r, { msg, tree: r.index, parents: [parent].filter(Boolean), author })
    r.branches[r.head] = c.hash
    r.reflog.unshift({ hash: c.hash, note: `commit${parent ? '' : ' (initial)'}: ${msg.split('\n')[0]}` })
  },
]
export const published = (url = HUB) => [`git remote add origin ${url}`, 'git push -u origin main']
export const home = () => (r) => openFolder(r, null)

// A commit that someone else pushes to GitHub.
export const teammate = (branch, msg, files, { author = 'Maya', url = HUB, from = 'main' } = {}) => (r) => {
  const repo = site(r, url)
  const parent = repo.branches[branch] ?? repo.branches[from]
  const tree = { ...(repo.commits[parent]?.tree ?? {}) }
  for (const [f, lines] of Object.entries(files)) if (lines === null) delete tree[f]; else tree[f] = [lines].flat().join('\n') + '\n'
  const mine = { ...r.commits }
  const c = makeCommit(r, { msg, tree, parents: [parent].filter(Boolean), author })
  r.commits = mine
  repo.commits[c.hash] = c
  repo.branches[branch] = c.hash
}
export const onSite = (change, url = HUB) => (r) => change(site(r, url), r)
export const issue = (n, title, body, more = {}) => onSite(s => s.issues.push({ n, title, body, state: 'open', author: 'maya', labels: [], comments: [], ...more }))
export const pull = (n, title, head, more = {}) => onSite(s => s.prs.push({
  n, title, body: '', head, base: 'main', from: HUB, tip: s.branches[head], state: 'open', author: 'maya', draft: false, reviews: [], comments: [], ...more,
}))

// ── questions the exercise checks ask ──
export const log = (r, ref = 'HEAD') => history(r, resolve(r, ref))
export const messages = (r, ref) => log(r, ref).map(c => c.msg)
export const commitOf = (r, ref) => r.commits[resolve(r, ref)]
export const fileAt = (r, ref, path) => (treeOf(r, resolve(r, ref))[path] ?? null)
export const inHead = (r, path) => headTree(r)[path] ?? null
export const hub = (r, url = HUB) => site(structuredClone(r), url)
export const hubFile = (r, branch, path, url) => siteTree(hub(r, url), branch)[path] ?? null
export const hubLog = (r, branch = 'main', url = HUB) => { const s = hub(r, url); return history(s, s.branches[branch]) }
export const hubPull = (r, n) => { const s = hub(r); const pr = s.prs.find(p => p.n === n); return pr && pullRequest(r, s, pr) }
export const blobOf = (r, path) => objectHash(headTree(r)[path])
export { approved }
