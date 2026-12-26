// Text that commands print: diffs, logs, status and the ASCII graph.
import { changedFiles, diffLines, fileStates, graphRows, has, headHash, headTree, history, plural, stagedNames, subject, treeOf, unique } from './core.js'

const START = Date.UTC(2026, 0, 5, 9)
export function dateOf(c) {
  const d = new Date(START + c.at * 97 * 60_000)
  const [day, date, month, year, time] = d.toUTCString().replace(',', '').split(' ')
  return `${day} ${month} ${Number(date)} ${time} ${year} +0000`
}

// Names shown in brackets after a commit: HEAD, branches, tags, remote branches.
export function refNames(r, hash) {
  const names = []
  if (headHash(r) === hash) names.push(r.head === null ? 'HEAD' : `HEAD -> ${r.head}`)
  for (const [t, v] of Object.entries(r.tags)) if (v.hash === hash) names.push(`tag: ${t}`)
  for (const [b, h] of Object.entries(r.tracking)) if (h === hash) names.push(b)
  for (const [b, h] of Object.entries(r.branches)) if (h === hash && b !== r.head) names.push(b)
  return names
}
const decorate = (r, c) => { const n = refNames(r, c.hash); return n.length ? `(${n.join(', ')}) ` : '' }

export function patch(from, to, files = changedFiles(from, to)) {
  return files.filter(f => from[f] !== to[f]).map(f => {
    const head = [`diff --git a/${f} b/${f}`]
    if (!has(from, f)) head.push('new file mode 100644')
    if (!has(to, f)) head.push('deleted file mode 100644')
    head.push(`--- ${has(from, f) ? `a/${f}` : '/dev/null'}`, `+++ ${has(to, f) ? `b/${f}` : '/dev/null'}`)
    return [...head, ...hunks(diffLines(from[f], to[f]))].join('\n')
  }).join('\n')
}
function hunks(lines) {
  const near = lines.map((_, i) => lines.slice(Math.max(0, i - 3), i + 4).some(([m]) => m !== ' '))
  const out = []
  let oldNo = 1, newNo = 1
  for (let i = 0; i < lines.length; i++) {
    if (near[i] && !near[i - 1]) {
      let end = i
      while (near[end]) end++
      const part = lines.slice(i, end)
      const a = part.filter(([m]) => m !== '+').length, b = part.filter(([m]) => m !== '-').length
      out.push(`@@ -${a ? oldNo : oldNo - 1},${a} +${b ? newNo : newNo - 1},${b} @@`)
    }
    if (near[i]) out.push(lines[i].join(''))
    if (lines[i][0] !== '+') oldNo++
    if (lines[i][0] !== '-') newNo++
  }
  return out
}

export function stat(from, to, files = changedFiles(from, to)) {
  let plus = 0, minus = 0
  const width = Math.max(0, ...files.map(f => f.length))
  const rows = files.map(f => {
    const d = diffLines(from[f], to[f])
    const a = d.filter(([m]) => m === '+').length, b = d.filter(([m]) => m === '-').length
    plus += a; minus += b
    return ` ${f.padEnd(width)} | ${a + b} ${'+'.repeat(Math.min(a, 20))}${'-'.repeat(Math.min(b, 20))}`
  })
  return [...rows, ` ${plural(files.length, 'file')} changed${plus ? `, ${plural(plus, 'insertion')}(+)` : ''}${minus ? `, ${plural(minus, 'deletion')}(-)` : ''}`].join('\n')
}

export const parentTree = (r, c) => treeOf(r, c.parents[0])

export function commitText(r, c, { oneline, showStat, showPatch, files } = {}) {
  const body = oneline ? `${c.hash} ${decorate(r, c)}${subject(c)}` : [
    `commit ${c.hash} ${decorate(r, c)}`.trimEnd(),
    ...(c.parents.length > 1 ? [`Merge: ${c.parents.join(' ')}`] : []),
    `Author: ${c.author} <${c.author.toLowerCase().replace(/\s+/g, '.')}@example.com>`,
    `Date:   ${dateOf(c)}`, '',
    ...c.msg.split('\n').map(l => `    ${l}`.trimEnd()),
  ].join('\n')
  const from = parentTree(r, c)
  const changed = changedFiles(from, c.tree).filter(f => !files?.length || files.includes(f))
  const merge = c.parents.length > 1
  if (showStat && !merge) return `${body}\n${oneline ? '' : '\n'}${stat(from, c.tree, changed)}${oneline ? '' : '\n'}`
  if (showPatch && !merge) return `${body}\n${oneline ? '' : '\n'}${patch(from, c.tree, changed)}${oneline ? '' : '\n'}`
  return oneline ? body : `${body}\n`
}

export function graphText(r, tips, limit = Infinity, detail) {
  const out = []
  const line = (cells) => out.push(cells.join(' ').replace(/ ([/\\])/g, '$1').trimEnd())
  graphRows(r, tips).slice(0, limit).forEach(({ commit, col, above, parentCols, open }) => {
    const passing = above.map(e => e.from).filter(i => i !== col)
    const width = Math.max(col, ...passing) + 1
    const cells = Array.from({ length: width }, (_, i) => (i === col ? '*' : passing.includes(i) ? '|' : ' '))
    const text = detail(commit).split('\n')
    out.push(`${cells.join(' ')} ${text[0]}`)
    const bars = cells.map(c => (c === '*' ? (commit.parents.length ? '|' : ' ') : c)).join(' ')
    for (const l of text.slice(1)) out.push(`${bars} ${l}`.trimEnd())
    parentCols.forEach(to => {
      if (to === col) return
      const w = Math.max(open.length, to + 1, col + 1)
      line(Array.from({ length: w }, (_, i) => (to > col && i === to ? '\\' : to < col && i === col ? '/' : passing.includes(i) || i === to || (i === col && parentCols[0] === col) ? '|' : ' ')))
    })
  })
  return out.join('\n')
}

export function statusText(r) {
  const { conflicts, untracked, modified, deleted } = fileStates(r)
  const staged = stagedNames(r).filter(f => !conflicts.includes(f))
  const out = [r.head === null ? `HEAD detached at ${r.detached}` : `On branch ${r.head}`]
  const up = r.upstream[r.head]
  if (up && r.tracking[up]) {
    const mine = history(r, headHash(r)).map(c => c.hash), theirs = history(r, r.tracking[up]).map(c => c.hash)
    const ahead = mine.filter(h => !theirs.includes(h)).length, behind = theirs.filter(h => !mine.includes(h)).length
    if (ahead && behind) out.push(`Your branch and '${up}' have diverged,\nand have ${ahead} and ${behind} different commits each, respectively.\n  (use "git pull" to bring the remote commits in)`)
    else if (ahead) out.push(`Your branch is ahead of '${up}' by ${plural(ahead, 'commit')}.\n  (use "git push" to publish your local commits)`)
    else if (behind) out.push(`Your branch is behind '${up}' by ${plural(behind, 'commit')}, and can be fast-forwarded.\n  (use "git pull" to update your local branch)`)
    else out.push(`Your branch is up to date with '${up}'.`)
  }
  if (r.bisect) out.push('You are currently bisecting.\n  (use "git bisect reset" to get back)')
  if (r.op) out.push(opStatus(r))
  if (!headHash(r)) out.push('No commits yet')
  if (staged.length) out.push('Changes to be committed:\n  (use "git restore --staged <file>..." to unstage)\n' + staged.map(f => `        ${stageWord(r, f)}   ${f}`).join('\n'))
  if (conflicts.length) out.push('Unmerged paths:\n  (use "git add <file>..." to mark resolution)\n' + conflicts.map(f => `        both modified:   ${f}`).join('\n'))
  if (modified.length || deleted.length) {
    out.push('Changes not staged for commit:\n  (use "git add <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes)\n'
      + [...modified.map(f => `        modified:   ${f}`), ...deleted.map(f => `        deleted:    ${f}`)].join('\n'))
  }
  if (untracked.length) out.push('Untracked files:\n  (use "git add <file>..." to include in what will be committed)\n' + untracked.map(f => `        ${f}`).join('\n'))
  if (staged.length || r.op) return out.join('\n')
  if (modified.length || deleted.length) out.push('no changes added to commit (use "git add" and/or "git commit -a")')
  else if (untracked.length) out.push('nothing added to commit but untracked files present (use "git add" to track)')
  else out.push(headHash(r) ? 'nothing to commit, working tree clean' : 'nothing to commit (create files and use "git add" to track them)')
  return out.join('\n')
}
const stageWord = (r, f) => (!has(r.index, f) ? 'deleted: ' : has(headTree(r), f) ? 'modified:' : 'new file:')

function opStatus(r) {
  const { kind, conflicts } = r.op
  const name = { merge: 'merging', rebase: 'rebasing', 'cherry-pick': 'cherry-picking', revert: 'reverting', stash: 'applying a stash' }[kind]
  if (kind === 'merge') {
    return conflicts.length
      ? 'You have unmerged paths.\n  (fix conflicts and run "git commit")\n  (use "git merge --abort" to abort the merge)'
      : 'All conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)'
  }
  if (kind === 'stash') return 'You have unmerged paths from a stash.\n  (fix them, then git add the files)'
  return `You are currently ${name}.\n  (${conflicts.length ? 'fix conflicts and git add them, then run' : 'all conflicts fixed: run'} "git ${kind} --continue")\n  (use "git ${kind} --abort" to go back to before it)`
}

export function shortStatus(r) {
  const { conflicts, untracked, modified, deleted } = fileStates(r)
  const staged = stagedNames(r)
  const names = unique([...staged, ...modified, ...deleted, ...conflicts]).sort()
  return [
    ...names.map(f => {
      if (conflicts.includes(f)) return `UU ${f}`
      const x = !staged.includes(f) ? ' ' : !has(r.index, f) ? 'D' : has(headTree(r), f) ? 'M' : 'A'
      return `${x}${modified.includes(f) ? 'M' : deleted.includes(f) ? 'D' : ' '} ${f}`
    }),
    ...untracked.map(f => `?? ${f}`),
  ].join('\n')
}
