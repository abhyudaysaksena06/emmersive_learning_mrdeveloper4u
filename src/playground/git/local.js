// Git commands that only touch your own computer.
import {
  between, changedFiles, contains, diffLines, fileStates, forceTo, has, headHash, headTree, history, isClean, isIgnored, linesOf,
  makeCommit, mergeBase, mergeTrees, moveHead, moveTo, objectHash, plural, resolve, setting, stagedNames, subject, treeOf, unique,
} from './core.js'
import { commitText, dateOf, graphText, parentTree, patch, shortStatus, stat, statusText } from './print.js'
import { destination, matchPaths, npm, toPath } from './shell.js'

const wouldLose = (files, action) =>
  `error: Your local changes to the following files would be overwritten by ${action}:\n  ${files.join('\n  ')}\nPlease commit your changes or stash them before you ${action === 'checkout' ? 'switch branches' : action}.\nAborting`
const tracked = (r) => unique([...Object.keys(r.index), ...Object.keys(headTree(r))])
const badRef = (name) => `fatal: ambiguous argument '${name}': unknown revision or path not in the working tree.`

// Splits arguments into flags and the rest. `withValue` lists flags that take a value.
export function options(args, withValue = []) {
  const flags = {}, rest = []
  let paths = null
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (paths) paths.push(a)
    else if (a === '--') paths = []
    else if (a.startsWith('--') && a.includes('=')) flags[a.slice(0, a.indexOf('='))] = a.slice(a.indexOf('=') + 1)
    else if (withValue.includes(a)) (flags[a] ??= []).push(args[++i])
    else if (a.startsWith('-') && a.length > 1) flags[a] = true
    else rest.push(a)
  }
  const value = (...names) => { for (const n of names) if (flags[n] !== undefined) return Array.isArray(flags[n]) ? flags[n].at(-1) : flags[n]; return undefined }
  return { flags, rest, paths, value }
}

export const local = {
  init(ctx, args) {
    const { r, say, fail } = ctx
    if (r.root === null) return fail('Make a project folder first and cd into it. A repository in your home folder would try to track everything you own.')
    if (r.initialized) return say(`Reinitialized existing Git repository in ~/${r.root}/.git/`)
    const { value } = options(args, ['-b', '--initial-branch'])
    r.initialized = true
    r.head = value('-b', '--initial-branch') ?? setting(r, 'init.defaultBranch') ?? 'main'
    r.branches = { [r.head]: null }
    say(`Initialized empty Git repository in ~/${r.root}/.git/`)
  },

  config({ r, say, fail }, args) {
    let { flags, rest } = options(args)
    const store = flags['--local'] || !flags['--global'] ? r.localConfig : r.config
    const all = { ...r.config, ...r.localConfig }
    if (flags['-e'] || flags['--edit']) return fail('Set one value at a time here: git config --global user.name "Your Name"')
    if (rest[0] === 'list' || flags['--list'] || flags['-l']) return say(Object.entries(all).map(([k, v]) => `${k.toLowerCase()}=${v}`).join('\n'))
    if (rest[0] === 'unset' || flags['--unset']) { delete store[keyOf(rest.at(-1))]; return }
    const reading = rest[0] === 'get' || flags['--get']
    if (rest[0] === 'get' || rest[0] === 'set') rest = rest.slice(1)
    const key = keyOf(rest[0] ?? '')
    if (!key.includes('.')) return fail(`error: key does not contain a section: ${rest[0] ?? ''}\nFor example: git config --global user.name "Your Name"`)
    if (reading || rest.length === 1) return has(all, key) ? say(all[key]) : fail('')
    if (rest.length > 2) return fail('error: too many arguments. Put a value with spaces in "quotes".')
    if (!r.initialized && !flags['--global']) return fail('fatal: --local can only be used inside a git repository. Add --global to set it for every project.')
    store[key] = rest[1]
  },

  status({ r, say }, args) {
    if (args.some(a => ['-s', '--short', '-sb'].includes(a))) { const text = shortStatus(r); return text && say(text) }
    say(statusText(r))
  },

  add({ r, fail }, args) {
    const { flags, rest, paths } = options(args)
    if (flags['-p'] || flags['--patch'] || flags['-i']) return fail('Choosing parts of a file (-p) needs real Git. Here, stage whole files.')
    const states = fileStates(r)
    const names = [...rest, ...(paths ?? [])]
    if (flags['-A'] || flags['--all']) names.push(...(names.length ? [] : [`~/${r.root}`]))
    if (flags['-u'] && !names.length) return stage(r, [...states.modified, ...states.deleted])
    if (!names.length) return fail('Nothing specified, nothing added.\nMaybe you wanted to say "git add ."?')
    const known = unique([...Object.keys(r.files), ...Object.keys(r.index), ...states.conflicts])
    const chosen = []
    for (const name of names) {
      const found = matchPaths(r, name, known)
      if (!found.length && toPath(r, name) !== '') return fail(`fatal: pathspec '${name}' did not match any files`)
      const usable = found.filter(f => !states.ignored.includes(f))
      if (found.length && !usable.length && !flags['-f'] && toPath(r, name) !== '') {
        return fail(`The following paths are ignored by one of your .gitignore files:\n${name}\nhint: Use -f if you really want to add them.`)
      }
      chosen.push(...(flags['-f'] ? found : usable))
    }
    stage(r, chosen)
  },

  commit(ctx, args) {
    const { r, say, fail } = ctx
    const { flags, rest, value } = options(args.map(a => (/^-[a-z]{2,}$/.test(a) ? [...a.slice(1)].map(c => `-${c}`) : [a])).flat(), ['-m', '--message'])
    const messages = flags['-m'] ?? (typeof flags['--message'] === 'string' ? [flags['--message']] : flags['--message'])
    if (messages?.includes(undefined)) return fail("error: switch `m' requires a value")
    if (rest.length) return fail(`error: pathspec '${rest[0]}' did not match any file(s) known to git\nIs your message in quotes? git commit -m "your message"`)
    if (!setting(r, 'user.name') || !setting(r, 'user.email')) {
      return fail('Author identity unknown\n\n*** Please tell me who you are.\n\nRun\n\n  git config --global user.email "you@example.com"\n  git config --global user.name "Your Name"\n\nto set your account\'s default identity.')
    }
    if (flags['-a'] || flags['--all']) { const s = fileStates(r); stage(r, [...s.modified, ...s.deleted, ...s.conflicts]) }
    if (r.op?.conflicts.length) {
      return fail(`error: Committing is not possible because you have unmerged files:\n  ${r.op.conflicts.join('\n  ')}\nhint: Fix them up in the work tree, and then use 'git add <file>'.`)
    }
    const amend = !!flags['--amend']
    if (amend && !headHash(r)) return fail('fatal: You have nothing to amend.')
    if (amend && r.op && r.op.kind !== 'rebase') return fail(`fatal: You are in the middle of a ${r.op.kind} -- cannot amend.`)
    if (!stagedNames(r).length && !amend && !flags['--allow-empty'] && !(r.op?.kind === 'merge')) { say(statusText(r)); return fail('') }

    let msg = messages?.join('\n\n')
    const fixup = value('--fixup')
    if (fixup) {
      const target = resolve(r, fixup)
      if (!target) return fail(badRef(fixup))
      msg = `fixup! ${subject(r.commits[target])}`
    }
    const head = r.commits[headHash(r)]
    const suggested = amend ? head.msg : r.op?.msg ?? r.squashMsg ?? ''
    if (!msg && (r.op || flags['--no-edit']) && suggested) msg = suggested
    if (!msg) {
      r.editor = { kind: 'commit', path: 'COMMIT_EDITMSG', amend, text: `${suggested}\n# Write your commit message above. Lines starting\n# with '#' are ignored, and an empty message aborts\n# the commit.\n#\n${statusText(r).split('\n').map(l => `# ${l}`.trimEnd()).join('\n')}\n` }
      return
    }
    finishCommit(ctx, msg, amend)
  },

  log(ctx, args) {
    const { r, say, fail } = ctx
    const { flags, rest, paths, value } = options(args, ['-n', '-S', '--author', '--grep', '--max-count'])
    const numeric = Object.keys(flags).find(f => /^-\d+$/.test(f))
    const limit = Number(value('-n', '--max-count') ?? (numeric ? numeric.slice(1) : Infinity))
    const attached = Object.keys(flags).find(f => /^-S.+/.test(f))
    const text = value('-S') ?? attached?.slice(2)
    let files = paths ?? []
    const refs = []
    for (const a of rest) {
      if (a.includes('..') || resolve(r, a)) refs.push(a)
      else {
        const found = matchPaths(r, a, unique([...Object.keys(r.files), ...Object.values(r.commits).flatMap(c => Object.keys(c.tree))]))
        if (!found.length) return fail(badRef(a))
        files.push(...found)
      }
    }
    if (paths) files = paths.flatMap(p => matchPaths(r, p, unique(Object.values(r.commits).flatMap(c => Object.keys(c.tree)))))
    if (!headHash(r) && !refs.length) return fail(`fatal: your current branch '${r.head}' does not have any commits yet`)
    const everywhere = flags['--all']
    const tips = everywhere ? unique([headHash(r), ...Object.values(r.branches), ...Object.values(r.tracking), ...Object.values(r.tags).map(t => t.hash)].filter(Boolean)) : []
    let list = []
    const ranges = refs.length || everywhere ? refs : ['HEAD']
    for (const ref of ranges) {
      if (ref.includes('..')) {
        const [from, to] = ref.split(/\.{2,3}/).map(x => resolve(r, x || 'HEAD'))
        if (!from || !to) return fail(badRef(ref))
        list.push(...between(r, from, to))
        if (ref.includes('...')) list.push(...between(r, to, from))
      } else { tips.push(resolve(r, ref)); list.push(...history(r, resolve(r, ref))) }
    }
    if (everywhere) list.push(...tips.flatMap(t => history(r, t)))
    list = unique(list).sort((a, b) => b.at - a.at)
    const author = value('--author')?.toLowerCase(), grep = value('--grep')?.toLowerCase()
    const times = (tree, f) => (tree[f] ?? '').split(text).length
    list = list.filter(c =>
      (!author || c.author.toLowerCase().includes(author)) && (!grep || c.msg.toLowerCase().includes(grep))
      && (!files.length || (c.parents.length < 2 && changedFiles(parentTree(r, c), c.tree).some(f => files.includes(f))))
      && (!text || (c.parents.length < 2 && changedFiles(parentTree(r, c), c.tree).some(f => times(c.tree, f) !== times(parentTree(r, c), f))))
      && (!flags['--no-merges'] || c.parents.length < 2) && (!flags['--merges'] || c.parents.length > 1))
    if (flags['--reverse']) list.reverse()
    const show = { oneline: flags['--oneline'], showStat: flags['--stat'], showPatch: flags['-p'] || flags['--patch'], files }
    if (flags['--graph'] && !author && !grep && !text && !files.length && !refs.some(x => x.includes('..'))) {
      return say(graphText(r, tips, limit, c => commitText(r, c, show)))
    }
    const lines = list.slice(0, limit).map(c => commitText(r, c, show))
    if (lines.length) say(lines.join('\n').trimEnd())
  },

  show({ r, say, fail }, args) {
    const { flags, rest } = options(args)
    const name = rest[0] ?? 'HEAD'
    if (name.includes(':')) {
      const [ref, file] = name.split(/:(.*)/)
      const hash = resolve(r, ref || 'HEAD')
      if (!hash || !has(treeOf(r, hash), file)) return fail(`fatal: path '${file}' does not exist in '${ref}'`)
      return say(treeOf(r, hash)[file].replace(/\n$/, ''))
    }
    const hash = resolve(r, name)
    if (!hash) return fail(badRef(name))
    const tag = r.tags[name]
    if (tag?.msg) say(`tag ${name}\nTagger: ${tag.by}\n\n${tag.msg}\n`)
    if (flags['--name-only']) return say(`${commitText(r, r.commits[hash])}\n${changedFiles(parentTree(r, r.commits[hash]), treeOf(r, hash)).join('\n')}`)
    say(commitText(r, r.commits[hash], { oneline: flags['--oneline'], showStat: flags['--stat'], showPatch: !flags['--stat'] }).trimEnd())
  },

  diff({ r, say, fail }, args) {
    const { flags, rest, paths } = options(args)
    let from, to
    const files = [...(paths ?? [])]
    const refs = []
    for (const a of rest) {
      if (a.includes('..')) {
        let [x, y] = a.split(/\.{2,3}/).map(n => resolve(r, n || 'HEAD'))
        if (!x || !y) return fail(badRef(a))
        if (a.includes('...')) x = mergeBase(r, x, y)
        refs.push(x, y)
      } else if (resolve(r, a)) refs.push(resolve(r, a))
      else if (matchPaths(r, a, unique([...Object.keys(r.files), ...Object.keys(r.index)])).length) files.push(a)
      else return fail(badRef(a))
    }
    // new files stay out of a plain diff until they are staged
    const work = Object.fromEntries(Object.entries(r.files).filter(([f]) => has(r.index, f) || has(treeOf(r, refs[0]), f)))
    if (flags['--staged'] || flags['--cached']) { from = treeOf(r, refs[0] ?? headHash(r)); to = r.index }
    else if (refs.length > 1) { from = treeOf(r, refs[0]); to = treeOf(r, refs[1]) }
    else if (refs.length) { from = treeOf(r, refs[0]); to = work }
    else { from = r.index; to = work }
    let changed = changedFiles(from, to)
    if (files.length) changed = files.flatMap(f => matchPaths(r, f, changed))
    if (!changed.length) return
    if (flags['--name-only']) return say(changed.join('\n'))
    if (flags['--name-status']) return say(changed.map(f => `${!has(from, f) ? 'A' : !has(to, f) ? 'D' : 'M'}\t${f}`).join('\n'))
    say(flags['--stat'] ? stat(from, to, changed) : patch(from, to, changed))
  },

  blame({ r, say, fail }, args) {
    const { rest } = options(args)
    const file = toPath(r, rest.at(-1) ?? '')
    if (!file || !has(headTree(r), file)) return fail(`fatal: no such path '${rest.at(-1) ?? ''}' in HEAD`)
    const owners = blame(r, headHash(r), file)
    const width = Math.max(...owners.map(c => c.author.length))
    say(linesOf(headTree(r)[file]).map((l, i) => `${owners[i].hash} (${owners[i].author.padEnd(width)} ${dateOf(owners[i]).slice(4, 10)} ${String(i + 1).padStart(2)}) ${l}`).join('\n'))
  },

  shortlog({ r, say }) {
    const counts = {}
    for (const c of history(r, headHash(r))) counts[c.author] = (counts[c.author] ?? 0) + 1
    say(Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([a, n]) => `${String(n).padStart(6)}  ${a}`).join('\n'))
  },

  branch({ r, say, fail }, args) {
    const { flags, rest, value } = options(args, ['-u', '--set-upstream-to'])
    if (flags['--show-current']) return r.head && say(r.head)
    const upstream = value('-u', '--set-upstream-to')
    if (upstream) {
      if (!r.tracking[upstream]) return fail(`error: the requested upstream branch '${upstream}' does not exist`)
      r.upstream[rest[0] ?? r.head] = upstream
      return say(`branch '${rest[0] ?? r.head}' set up to track '${upstream}'.`)
    }
    if (flags['-m'] || flags['-M'] || flags['--move']) {
      const to = rest.at(-1), from = rest.length > 1 ? rest[0] : r.head
      if (!to) return fail('fatal: branch name required')
      if (!has(r.branches, from)) return fail(`error: refname refs/heads/${from} not found`)
      if (to === from) return
      if (r.branches[to] && !flags['-M']) return fail(`fatal: a branch named '${to}' already exists`)
      for (const map of [r.branches, r.upstream]) {
        if (has(map, from)) map[to] = map[from]
        else delete map[to]
        delete map[from]
      }
      if (r.head === from) r.head = to
      return
    }
    if (flags['-d'] || flags['-D'] || flags['--delete']) {
      if (!rest.length) return fail('fatal: branch name required')
      for (const name of rest) {
        const tip = r.branches[name]
        if (!tip) return fail(`error: branch '${name}' not found`)
        if (name === r.head) return fail(`error: cannot delete branch '${name}' used by worktree at '~/${r.root}'\n(you are on it: switch to another branch first)`)
        const safe = contains(r, headHash(r), tip) || contains(r, r.tracking[r.upstream[name]], tip)
        if (!flags['-D'] && !safe) return fail(`error: the branch '${name}' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D ${name}'`)
        delete r.branches[name]
        delete r.upstream[name]
        say(`Deleted branch ${name} (was ${tip}).`)
      }
      return
    }
    const listing = flags['-a'] || flags['-r'] || flags['-v'] || flags['-vv'] || flags['--list'] || flags['--merged'] || flags['--no-merged']
    if (!rest.length || listing) {
      let names = flags['-r'] ? [] : Object.keys(r.branches).sort()
      const merged = (n) => contains(r, headHash(r), r.branches[n])
      if (flags['--merged']) names = names.filter(merged)
      if (flags['--no-merged']) names = names.filter(n => !merged(n))
      const lines = names.map(n => {
        const c = r.commits[r.branches[n]]
        const up = flags['-vv'] && r.upstream[n] ? `[${r.upstream[n]}${r.tracking[r.upstream[n]] ? aheadBehind(r, n) : ': gone'}] ` : ''
        return `${n === r.head ? '*' : ' '} ${n}${(flags['-v'] || flags['-vv']) && c ? ` ${c.hash} ${up}${subject(c)}` : ''}`
      })
      if (r.head === null && !flags['-r']) lines.unshift(`* (HEAD detached at ${r.detached})`)
      if (flags['-a'] || flags['-r']) lines.push(...Object.keys(r.tracking).sort().map(b => `  ${flags['-a'] ? 'remotes/' : ''}${b}`))
      return lines.length && say(lines.join('\n'))
    }
    const unknown = Object.keys(flags)[0]
    if (unknown) return fail(`error: unknown option '${unknown}' (in this simulator)`)
    const [name, start] = rest
    if (!validName(name)) return fail(`fatal: '${name}' is not a valid branch name`)
    if (r.branches[name]) return fail(`fatal: a branch named '${name}' already exists`)
    const hash = resolve(r, start ?? 'HEAD')
    if (!hash) return fail(`fatal: not a valid object name: '${start ?? r.head}'${start ? '' : '\nMake your first commit before you branch.'}`)
    r.branches[name] = hash
  },

  switch(ctx, args) {
    const { r, fail } = ctx
    const { flags, rest, value } = options(args, ['-c', '-C', '--create'])
    if (r.op) return fail(`fatal: cannot switch branch while ${{ merge: 'merging', rebase: 'rebasing' }[r.op.kind] ?? `in the middle of a ${r.op.kind}`}\nFinish it, or run git ${r.op.kind} --abort.`)
    const create = value('-c', '-C', '--create')
    if (create) return newBranch(ctx, create, rest[0], !!flags['-C'])
    if (!rest.length) return fail('fatal: missing branch or commit argument')
    const name = rest[0] === '-' ? r.previous : rest[0]
    if (!name) return fail('fatal: there is no previous branch yet')
    if (has(r.branches, name)) return goTo(ctx, name, r.branches[name])
    const remote = Object.keys(r.remotes).find(x => r.tracking[`${x}/${name}`])
    if (remote && !flags['--detach']) {
      newBranch(ctx, name, `${remote}/${name}`, false)
      return
    }
    const hash = resolve(r, name)
    if (!hash) return fail(`fatal: invalid reference: ${name}`)
    if (!flags['--detach'] && !flags['-d']) return fail(`fatal: a branch is expected, got commit '${name}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.`)
    goTo(ctx, null, hash)
  },

  checkout(ctx, args) {
    const { r, say, fail } = ctx
    const { flags, rest, paths, value } = options(args, ['-b', '-B'])
    const create = value('-b', '-B')
    if (create) return local.switch(ctx, ['-c', create, ...rest])
    const ref = resolve(r, rest[0])
    const names = paths ?? (ref || rest[0] === '-' || !rest.length ? rest.slice(1) : rest)
    const conflicts = r.op?.conflicts ?? []
    if (flags['--ours'] || flags['--theirs']) {
      for (const f of (names.length ? names : rest).flatMap(n => matchPaths(r, n, conflicts))) {
        const tree = flags['--ours'] ? headTree(r) : otherSide(r)
        if (!has(tree, f)) return fail(`error: path '${f}' does not have ${flags['--ours'] ? 'our' : 'their'} version\n(that side deleted it: use git rm to agree, or git add to keep it)`)
        r.files[f] = tree[f]
        say(`Updated 1 path from the index`)
      }
      return
    }
    if (names.length) {
      if (paths && rest.length) return local.restore(ctx, [`--source=${rest[0]}`, '--staged', '--worktree', ...names])
      if (ref && rest.length > 1) return local.restore(ctx, [`--source=${rest[0]}`, '--staged', '--worktree', ...names])
      if (!paths && Object.keys(r.remotes).some(x => r.tracking[`${x}/${names[0]}`])) return local.switch(ctx, names)
      if (!matchPaths(r, names[0], tracked(r)).length) return fail(`error: pathspec '${names[0]}' did not match any file(s) known to git`)
      return local.restore(ctx, names)
    }
    if (!rest.length) return
    if (has(r.branches, rest[0]) || rest[0] === '-') return local.switch(ctx, rest)
    if (!r.tracking[rest[0]] && Object.keys(r.remotes).some(x => r.tracking[`${x}/${rest[0]}`])) return local.switch(ctx, rest)
    local.switch(ctx, ['--detach', rest[0]])
  },

  restore({ r, fail }, args) {
    const { flags, rest, paths, value } = options(args, ['-s', '--source'])
    const names = [...rest, ...(paths ?? [])]
    if (!names.length) return fail('fatal: you must specify path(s) to restore')
    const source = value('--source', '-s')
    const hash = source ? resolve(r, source) : null
    if (source && !hash) return fail(`fatal: could not resolve ${source}`)
    const staged = flags['--staged'] || flags['-S']
    const worktree = !staged || flags['--worktree'] || flags['-W']
    const tree = hash ? { ...treeOf(r, hash) } : staged ? { ...headTree(r) } : { ...r.index }
    for (const name of names) {
      const found = matchPaths(r, name, unique([...Object.keys(tree), ...Object.keys(r.index)]))
      if (!found.length) return fail(`error: pathspec '${name}' did not match any file(s) known to git`)
      if (worktree && !source && !staged && found.some(f => r.op?.conflicts.includes(f))) return fail(`error: path '${found[0]}' is unmerged`)
      for (const f of found) {
        if (staged) { if (has(tree, f)) r.index[f] = tree[f]; else delete r.index[f] }
        if (worktree) { if (has(tree, f)) r.files[f] = tree[f]; else delete r.files[f] }
      }
    }
  },

  reset({ r, say, fail }, args) {
    const { flags, rest, paths } = options(args)
    const mode = flags['--hard'] ? 'hard' : flags['--soft'] ? 'soft' : 'mixed'
    const ref = resolve(r, rest[0]) ? rest[0] : null
    const names = [...(ref ? rest.slice(1) : rest), ...(paths ?? [])]
    if (names.length) {
      if (mode !== 'mixed') return fail(`fatal: Cannot do ${mode} reset with paths.`)
      const tree = treeOf(r, resolve(r, ref ?? 'HEAD'))
      for (const name of names) {
        const found = matchPaths(r, name, unique([...Object.keys(tree), ...Object.keys(r.index)]))
        if (!found.length) return fail(badRef(name))
        for (const f of found) { if (has(tree, f)) r.index[f] = tree[f]; else delete r.index[f] }
      }
      return
    }
    const hash = resolve(r, ref ?? 'HEAD')
    if (!hash) return fail(badRef('HEAD'))
    if (mode === 'soft' && r.op) return fail('fatal: Cannot do a soft reset in the middle of a merge.')
    if (mode === 'hard') { forceTo(r, treeOf(r, hash)); dropConflicts(r, treeOf(r, hash)) }
    if (mode === 'mixed') r.index = { ...treeOf(r, hash) }
    if (r.op?.kind !== 'rebase') r.op = null
    if (hash !== headHash(r)) { r.origHead = headHash(r); moveHead(r, hash, `reset: moving to ${ref}`) }
    if (mode === 'hard') return say(`HEAD is now at ${hash} ${subject(r.commits[hash])}`)
    const left = fileStates(r)
    const changed = [...left.modified.map(f => `M\t${f}`), ...left.deleted.map(f => `D\t${f}`)]
    if (mode === 'mixed' && changed.length) say(`Unstaged changes after reset:\n${changed.join('\n')}`)
  },

  rm({ r, say, fail }, args) {
    const { flags, rest, paths } = options(args)
    const names = [...rest, ...(paths ?? [])]
    if (!names.length) return fail('fatal: No pathspec was given. Which files should I remove?')
    for (const name of names) {
      const found = matchPaths(r, name, unique([...Object.keys(r.index), ...(r.op?.conflicts ?? [])]))
      if (!found.length) return fail(`fatal: pathspec '${name}' did not match any files`)
      if (!found.includes(toPath(r, name)) && !/[*?]/.test(name) && !flags['-r'] && !flags['-rf']) return fail(`fatal: not removing '${name}' recursively without -r`)
      const edited = found.filter(f => !r.op?.conflicts.includes(f) && has(r.files, f) && r.files[f] !== headTree(r)[f])
      if (edited.length && !flags['--cached'] && !flags['-f']) return fail(`error: the following file has local modifications:\n    ${edited[0]}\n(use --cached to keep the file, or -f to force removal)`)
      for (const f of found) {
        delete r.index[f]
        if (!flags['--cached']) delete r.files[f]
        say(`rm '${f}'`)
      }
      if (r.op) stage(r, found.filter(f => !has(r.files, f)))
    }
  },

  mv({ r, fail }, args) {
    const from = toPath(r, args[0] ?? ''), to = destination(r, args[1] ?? '', from)
    if (args.length < 2) return fail('usage: git mv <source> <destination>')
    if (!has(r.index, from)) return fail(`fatal: not under version control, source=${args[0]}, destination=${args[1]}`)
    if (!to) return fail(`fatal: destination directory does not exist, source=${args[0]}, destination=${args[1]}`)
    if (has(r.files, to)) return fail(`fatal: destination exists, source=${args[0]}, destination=${args[1]}`)
    r.files[to] = r.files[from]
    r.index[to] = r.index[from]
    delete r.files[from]
    delete r.index[from]
  },

  clean({ r, say, fail }, args) {
    const flags = args.join('')
    const files = fileStates(r).untracked.filter(f => flags.includes('d') || !f.includes('/'))
    if (flags.includes('n')) return files.length && say(files.map(f => `Would remove ${f}`).join('\n'))
    if (!flags.includes('f')) return fail('fatal: clean.requireForce is true and -f not given: refusing to clean\nhint: git clean -n shows what would go; git clean -f removes it for good.')
    for (const f of files) { delete r.files[f]; say(`Removing ${f}`) }
  },

  tag({ r, say, fail }, args) {
    const { flags, rest, value } = options(args.map(a => (a === '-am' ? ['-a', '-m'] : [a])).flat(), ['-m'])
    if (!rest.length || flags['-l'] || flags['--list'] || flags['-n']) {
      const names = Object.keys(r.tags).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
      return names.length && say(names.map(n => (flags['-n'] ? `${n.padEnd(12)}${r.tags[n].msg || subject(r.commits[r.tags[n].hash])}` : n)).join('\n'))
    }
    if (flags['-d']) {
      for (const n of rest) {
        if (!r.tags[n]) return fail(`error: tag '${n}' not found.`)
        say(`Deleted tag '${n}' (was ${r.tags[n].hash})`)
        delete r.tags[n]
      }
      return
    }
    const [name, ref] = rest
    if (r.tags[name] && !flags['-f']) return fail(`fatal: tag '${name}' already exists`)
    if (flags['-a'] && !value('-m')) return fail('An annotated tag needs a message here: git tag -a v1.0.0 -m "First release"')
    const hash = resolve(r, ref ?? 'HEAD')
    if (!hash) return fail(`fatal: Failed to resolve '${ref ?? 'HEAD'}' as a valid ref.`)
    r.tags[name] = { hash, msg: value('-m') ?? '', by: setting(r, 'user.name') }
  },

  describe({ r, say, fail }) {
    const log = history(r, headHash(r))
    const n = log.findIndex(c => Object.values(r.tags).some(t => t.hash === c.hash))
    if (n < 0) return fail('fatal: No names found, cannot describe anything.')
    const name = Object.keys(r.tags).find(t => r.tags[t].hash === log[n].hash)
    say(n ? `${name}-${n}-g${headHash(r)}` : name)
  },

  reflog({ r, say }) {
    if (r.reflog.length) say(r.reflog.slice(0, 40).map((e, i) => `${e.hash} HEAD@{${i}}: ${e.note}`).join('\n'))
  },

  'rev-parse'({ r, say, fail }, args) {
    if (args[0] === '--abbrev-ref') return say(r.head ?? 'HEAD')
    const hash = resolve(r, args.at(-1))
    return hash ? say(hash) : fail(badRef(args.at(-1)))
  },
  'ls-files'({ r, say }) { const names = Object.keys(r.index).sort(); if (names.length) say(names.join('\n')) },
  'check-ignore'({ r, say, fail }, args) {
    const names = args.filter(a => !a.startsWith('-')).filter(n => isIgnored(r, toPath(r, n) ?? ''))
    return names.length ? say(names.join('\n')) : fail('')
  },
  'cat-file'({ r, say, fail }, args) {
    const [mode, name = ''] = args
    const [, ref, path] = name.match(/^(.+?)(?:\^\{tree\}|:(.*))?$/) ?? []
    const wantsTree = name.endsWith('^{tree}')
    const trees = Object.values(r.commits)
    let value, type
    const hash = resolve(r, ref)
    if (hash && path) { type = 'blob'; value = treeOf(r, hash)[path] }
    else if (hash && wantsTree) { type = 'tree'; value = treeOf(r, hash) }
    else if (hash) { type = 'commit'; value = r.commits[hash] }
    else {
      const tree = trees.find(c => objectHash(c.tree) === name)?.tree
      if (tree) { type = 'tree'; value = tree }
      else { type = 'blob'; value = [...trees.flatMap(c => Object.values(c.tree)), ...Object.values(r.index)].find(t => objectHash(t) === name) }
    }
    if (value === undefined || !['-t', '-p'].includes(mode)) return fail(`fatal: Not a valid object name ${name}`)
    if (mode === '-t') return say(type)
    if (type === 'blob') return say(value.replace(/\n$/, ''))
    if (type === 'tree') return say(Object.keys(value).sort().map(f => `100644 blob ${objectHash(value[f])}\t${f}`).join('\n'))
    say([`tree ${objectHash(value.tree)}`, ...value.parents.map(p => `parent ${p}`), `author ${value.author}`, `date ${dateOf(value)}`, '', value.msg].join('\n'))
  },

  merge(ctx, args) {
    const { r, say, fail } = ctx
    const { flags, rest, value } = options(args, ['-m'])
    if (flags['--abort']) {
      if (r.op?.kind !== 'merge') return fail('fatal: There is no merge to abort (MERGE_HEAD missing).')
      return cancel(r)
    }
    if (flags['--continue']) return r.op?.kind === 'merge' ? local.commit(ctx, ['--no-edit']) : fail('fatal: There is no merge in progress (MERGE_HEAD missing).')
    if (r.op) return fail(`error: You are in the middle of a ${r.op.kind}. Finish it, or run git ${r.op.kind} --abort.`)
    const name = rest[0] ?? r.upstream[r.head]
    if (!name) return fail('fatal: No remote for the current branch. Name a branch: git merge <branch>')
    const other = resolve(r, name)
    if (!other) return fail(`merge: ${name} - not something we can merge`)
    const head = headHash(r)
    if (contains(r, head, other)) return say('Already up to date.')
    const merged = () => { r.mergedFrom = unique([...r.mergedFrom, name]) }
    const before = headTree(r)

    if (!head || (contains(r, other, head) && !flags['--no-ff'] && !flags['--squash'])) {
      const blocked = moveTo(r, treeOf(r, other))
      if (blocked.length) return fail(wouldLose(blocked, 'merge'))
      moveHead(r, other, `merge ${name}: Fast-forward`)
      merged()
      return say(`Updating ${head ?? '0000000'}..${other}\nFast-forward\n${stat(before, treeOf(r, other))}`)
    }
    if (flags['--ff-only']) return fail('fatal: Not possible to fast-forward, aborting.')
    if (!mergeBase(r, head, other)) return fail('fatal: refusing to merge unrelated histories')
    if (stagedNames(r).length) return fail(wouldLose(stagedNames(r), 'merge'))
    const result = combine(r, treeOf(r, mergeBase(r, head, other)), treeOf(r, other), name)
    if (result.blocked) return fail(wouldLose(result.blocked, 'merge'))
    const into = ['main', 'master'].includes(r.head) || r.head === null ? '' : ` into ${r.head}`
    const kind = r.tracking[name] ? 'remote-tracking branch' : 'branch'
    const msg = value('-m') ?? `Merge ${kind} '${name}'${into}`
    if (flags['--squash']) {
      r.squashMsg = `Squashed commit of the following:\n\n${between(r, head, other).map(c => `* ${subject(c)}`).join('\n')}`
      if (result.conflicts.length) { r.op = { kind: 'merge', squash: true, name, other, conflicts: result.conflicts, msg: r.squashMsg }; return fail(conflictList(result)) }
      return say('Squash commit -- not updating HEAD\nAutomatic merge went well; stopped before committing as requested')
    }
    r.op = { kind: 'merge', name, other, conflicts: result.conflicts, msg }
    if (result.conflicts.length) return fail(`${conflictList(result)}\nAutomatic merge failed; fix conflicts and then commit the result.`)
    const c = makeCommit(r, { msg, tree: r.index, parents: [head, other] })
    moveHead(r, c.hash, `merge ${name}: Merge made by the 'ort' strategy.`)
    r.op = null
    merged()
    say(`Merge made by the 'ort' strategy.\n${stat(before, c.tree)}`)
  },

  rebase(ctx, args) {
    const { r, say, fail } = ctx
    const { flags, rest, value } = options(args, ['--onto'])
    if (flags['--abort'] || flags['--continue'] || flags['--skip']) return resume(ctx, 'rebase', flags)
    if (r.op) return fail(`error: You are in the middle of a ${r.op.kind}. Finish it, or run git ${r.op.kind} --abort.`)
    if (!isClean(r)) return fail('error: cannot rebase: You have unstaged or uncommitted changes.\nerror: Please commit or stash them.')
    if (r.head === null) return fail('Switch to a branch before you rebase.')
    const name = rest[0] ?? r.upstream[r.head]
    if (!name) return fail('There is no tracking information for the current branch.\nPlease specify which branch you want to rebase against: git rebase <branch>')
    const target = resolve(r, name)
    const onto = value('--onto') ? resolve(r, value('--onto')) : target
    if (!target || !onto) return fail(`fatal: invalid upstream '${name}'`)
    const head = headHash(r)
    const list = between(r, target, head).filter(c => c.parents.length < 2).reverse()
    const interactive = flags['-i'] || flags['--interactive']
    if (!interactive && !value('--onto') && contains(r, head, onto) && between(r, target, head).every(c => c.parents.length < 2)) return say(`Current branch ${r.head} is up to date.`)
    let todo = list.map(c => ({ do: 'pick', hash: c.hash }))
    if (flags['--autosquash'] || setting(r, 'rebase.autoSquash') === 'true' || setting(r, 'rebase.autosquash') === 'true') {
      for (const c of list.filter(x => /^fixup! /.test(x.msg))) {
        const target = list.find(x => x.msg !== c.msg && subject(x) === subject(c).replace(/^(fixup! )+/, ''))
        if (!target) continue
        todo = todo.filter(t => t.hash !== c.hash)
        let at = todo.findIndex(t => t.hash === target.hash) + 1
        while (todo[at]?.do === 'fixup') at++
        todo.splice(at, 0, { do: 'fixup', hash: c.hash })
      }
    }
    const start = { onto, name }
    if (interactive) {
      if (!todo.length) return say('There are no commits to change here. Go further back, for example: git rebase -i HEAD~3')
      r.editor = {
        kind: 'rebase', path: 'git-rebase-todo', start,
        text: `${todo.map(t => `${t.do} ${t.hash} ${subject(r.commits[t.hash])}`).join('\n')}

# Rebase ${plural(todo.length, 'commit')} onto ${onto}. Oldest first.
#
# pick   = keep the commit
# reword = keep it, but edit its message
# squash = join it to the commit above and combine the messages
# fixup  = like squash, but throw this message away
# edit   = stop here so you can change the commit
# drop   = remove the commit
#
# You can move lines to change the order. Deleting a line drops
# that commit. Deleting everything cancels the rebase.
`,
      }
      return
    }
    startRebase(ctx, start, todo)
  },

  'cherry-pick'(ctx, args) {
    const { r, fail } = ctx
    const { flags, rest } = options(args)
    if (flags['--abort'] || flags['--continue'] || flags['--skip']) return resume(ctx, 'cherry-pick', flags)
    startSequence(ctx, 'cherry-pick', rest.flatMap(a => {
      if (!a.includes('..')) return [resolve(r, a)]
      const [from, to] = a.split('..').map(x => resolve(r, x || 'HEAD'))
      return from && to ? between(r, from, to).map(c => c.hash).reverse() : [null]
    }), rest, flags, fail)
  },

  revert(ctx, args) {
    const { r, fail } = ctx
    const { flags, rest, value } = options(args, ['-m'])
    if (flags['--abort'] || flags['--continue'] || flags['--skip']) return resume(ctx, 'revert', flags)
    const hashes = rest.map(a => resolve(r, a))
    const merge = hashes.find(h => r.commits[h]?.parents.length > 1)
    if (merge && !value('-m')) return fail(`error: commit ${merge} is a merge but no -m option was given.\nfatal: revert failed`)
    startSequence(ctx, 'revert', hashes, rest, flags, fail, Number(value('-m') ?? 1) - 1)
  },

  stash(ctx, args) {
    const { r, say, fail } = ctx
    const sub = args[0] && !args[0].startsWith('-') ? args[0] : 'push'
    const { flags, rest, value } = options(args.slice(args[0] === sub ? 1 : 0), ['-m', '--message'])
    const at = rest[0] ? Number(rest[0].match(/^(?:stash@\{)?(\d+)\}?$/)?.[1] ?? NaN) : 0
    const entry = r.stash[at]
    if (['pop', 'apply', 'drop', 'show'].includes(sub) && !entry) return fail(r.stash.length ? `error: ${rest[0]} is not a valid reference` : 'No stash entries found.')
    switch (sub) {
      case 'push': case 'save': {
        if (!headHash(r)) return fail('You do not have the initial commit yet')
        if (r.op) return fail(`error: could not write index (you are in the middle of a ${r.op.kind})`)
        const s = fileStates(r)
        const extra = flags['-u'] || flags['--include-untracked'] ? s.untracked : []
        if (!stagedNames(r).length && !s.modified.length && !s.deleted.length && !extra.length) return say(`No local changes to save${s.untracked.length ? '\n(new files are left alone: add -u to stash them too)' : ''}`)
        const tree = Object.fromEntries(Object.entries(r.files).filter(([f]) => has(r.index, f)))
        const head = r.commits[headHash(r)]
        const note = value('-m', '--message') ?? (sub === 'save' ? rest.join(' ') : '')
        const msg = note ? `On ${r.head ?? '(no branch)'}: ${note}` : `WIP on ${r.head ?? '(no branch)'}: ${head.hash} ${subject(head)}`
        const c = makeCommit(r, { msg, tree, parents: [head.hash] })
        r.stash.unshift({ hash: c.hash, msg, untracked: Object.fromEntries(extra.map(f => [f, r.files[f]])) })
        for (const f of extra) delete r.files[f]
        forceTo(r, headTree(r))
        return say(`Saved working directory and index state ${msg}`)
      }
      case 'list': return r.stash.length && say(r.stash.map((s, i) => `stash@{${i}}: ${s.msg}`).join('\n'))
      case 'show': {
        const c = r.commits[entry.hash]
        return say((flags['-p'] ? patch : stat)(parentTree(r, c), { ...c.tree, ...entry.untracked }))
      }
      case 'clear': r.stash = []; return
      case 'drop': r.stash.splice(at, 1); return say(`Dropped stash@{${at}} (${entry.hash})`)
      case 'pop': case 'apply': {
        const c = r.commits[entry.hash]
        const taken = Object.keys(entry.untracked).filter(f => has(r.files, f))
        if (taken.length) return fail(`${taken[0]} already exists, no checkout\nerror: could not restore untracked files from stash`)
        const index = { ...r.index }
        const result = combine(r, parentTree(r, c), c.tree, 'Stashed changes', 'Updated upstream')
        if (result.blocked) return fail(wouldLose(result.blocked, 'merge'))
        // restored edits come back unstaged; brand-new files stay staged
        for (const f of Object.keys(r.index)) if (has(index, f)) r.index[f] = index[f]
        for (const f of Object.keys(index)) r.index[f] ??= index[f]
        Object.assign(r.files, entry.untracked)
        if (result.conflicts.length) {
          r.op = { kind: 'stash', conflicts: result.conflicts, other: c.hash }
          return fail(`${conflictList(result)}\nThe stash entry is kept in case you need it again.`)
        }
        say(statusText(r))
        if (sub === 'pop') { r.stash.splice(at, 1); say(`Dropped stash@{${at}} (${entry.hash})`) }
        return
      }
      default: return fail(`error: unknown subcommand: ${sub}`)
    }
  },

  bisect(ctx, args) {
    const { r, say, fail } = ctx
    const [sub, ...rest] = args
    if (sub === 'start') {
      if (!isClean(r)) return fail('Commit or stash your changes before you bisect.')
      r.bisect = { from: r.head ?? r.detached, bad: null, good: [] }
      if (rest[0]) return local.bisect(ctx, ['bad', rest[0]]) ?? rest.slice(1).forEach(g => local.bisect(ctx, ['good', g]))
      return say('status: waiting for both good and bad commits')
    }
    if (!r.bisect) return fail('You need to start by "git bisect start"')
    if (sub === 'reset') {
      const { from } = r.bisect
      r.bisect = null
      return has(r.branches, from) ? goTo(ctx, from, r.branches[from]) : goTo(ctx, null, from)
    }
    if (sub === 'log') return say([`bad: ${r.bisect.bad ?? '?'}`, ...r.bisect.good.map(g => `good: ${g}`)].join('\n'))
    if (sub === 'run') {
      if (!r.bisect.bad || !r.bisect.good.length) return fail('error: bisect run cannot continue without any good/bad commits')
      while (r.bisect.found === undefined) {
        let passed = true
        npm({ r, say: () => {}, fail: () => { passed = false } }, rest.map(text => ({ text })))
        say(`running '${rest.join(' ')}' on ${headHash(r)}: ${passed ? 'passed' : 'failed'}`)
        local.bisect(ctx, [passed ? 'good' : 'bad'])
      }
      return say('bisect run success')
    }
    if (sub !== 'good' && sub !== 'bad' && sub !== 'old' && sub !== 'new') return fail('usage: git bisect start | bad [commit] | good [commit] | run npm test | reset')
    const hash = resolve(r, rest[0] ?? 'HEAD')
    if (!hash) return fail(`error: Bad rev input: ${rest[0]}`)
    if (sub === 'bad' || sub === 'new') r.bisect.bad = hash
    else r.bisect.good.push(hash)
    const { bad, good } = r.bisect
    if (!bad || !good.length) return say(`status: waiting for ${bad ? 'good commit(s), bad commit known' : 'bad commit, 1 good commit known'}`)
    if (good.some(g => !contains(r, bad, g))) return fail('The good commit has to be older than the bad one. Run git bisect reset and start again.')
    const known = new Set(good.flatMap(g => history(r, g).map(c => c.hash)))
    const suspects = history(r, bad).filter(c => !known.has(c.hash) && c.hash !== bad)
    if (!suspects.length) {
      r.bisect.found = bad
      return say(`${bad} is the first bad commit\n${commitText(r, r.commits[bad], { showStat: true })}`)
    }
    const next = suspects[Math.floor(suspects.length / 2)]
    say(`Bisecting: ${plural(Math.floor(suspects.length / 2), 'revision')} left to test after this (roughly ${plural(Math.ceil(Math.log2(suspects.length + 1)) - 1, 'step')})`)
    goTo({ ...ctx, say: () => {} }, null, next.hash)
    say(`[${next.hash}] ${subject(next)}`)
  },
}

// ── helpers ──
const keyOf = (key) => key.replace(/^[^.]+/, s => s.toLowerCase())
export const validName = (name) => /^[^\s~^:?*[\\]+$/.test(name) && !/^[-/]|\.\.|\/$|\.lock$|\/\/|@\{/.test(name)
const conflictList = ({ conflicts, oneSided }) => conflicts.map(f => (oneSided.includes(f)
  ? `CONFLICT (modify/delete): ${f} was deleted on one side and changed on the other.\nThe changed version is still here: git add keeps it, git rm deletes it.`
  : `CONFLICT (content): Merge conflict in ${f}`)).join('\n')

function aheadBehind(r, name) {
  const up = r.tracking[r.upstream[name]]
  const a = between(r, up, r.branches[name]).length, b = between(r, r.branches[name], up).length
  return a || b ? `: ${[a && `ahead ${a}`, b && `behind ${b}`].filter(Boolean).join(', ')}` : ''
}

function stage(r, names) {
  for (const f of names) {
    if (has(r.files, f)) r.index[f] = r.files[f]
    else delete r.index[f]
  }
  if (!r.op) return
  r.op.conflicts = r.op.conflicts.filter(f => !names.includes(f))
  if (r.op.kind === 'stash' && !r.op.conflicts.length) r.op = null
}

function dropConflicts(r, tree) {
  for (const f of r.op?.conflicts ?? []) if (!has(tree, f)) delete r.files[f]
}

// Three-way merges a change into the working directory and the index.
function combine(r, base, theirs, name, ourName) {
  const ours = headTree(r)
  const { merged, conflicts } = mergeTrees(base, ours, theirs, name, ourName)
  const blocked = moveTo(r, merged)
  if (blocked.length) return { blocked }
  for (const f of conflicts) {
    r.files[f] = merged[f]
    if (has(ours, f)) r.index[f] = ours[f]
    else delete r.index[f]
  }
  return { conflicts, oneSided: conflicts.filter(f => !has(ours, f) || !has(theirs, f)) }
}

function otherSide(r) {
  const c = r.commits[r.op.current?.hash ?? r.op.other]
  return r.op.kind === 'revert' ? treeOf(r, c.parents[r.op.parent ?? 0]) : c.tree
}

function goTo({ r, say, fail }, branch, hash) {
  if (branch !== null && branch === r.head) return say(`Already on '${branch}'`)
  const blocked = moveTo(r, treeOf(r, hash))
  if (blocked.length) return fail(wouldLose(blocked, 'checkout'))
  const from = r.head ?? r.detached
  const wasDetached = r.head === null
  if (wasDetached && branch !== null) {
    const kept = [...Object.values(r.branches), ...Object.values(r.tags).map(t => t.hash), hash]
    const left = history(r, r.detached).filter(c => !kept.some(k => contains(r, k, c.hash)))
    if (left.length) say(`Warning: you are leaving ${plural(left.length, 'commit')} behind, not connected to\nany of your branches:\n\n  ${left.map(c => `${c.hash} ${subject(c)}`).join('\n  ')}\n\nIf you want to keep them by creating a new branch, this may be a good time\nto do so with:\n\n git branch <new-branch-name> ${left[0].hash}\n`)
  }
  r.previous = r.head
  r.head = branch
  r.detached = branch === null ? hash : null
  r.reflog.unshift({ hash, note: `checkout: moving from ${from} to ${branch ?? hash}` })
  if (branch !== null) return say(`Switched to branch '${branch}'`)
  say(`Note: switching to '${hash}'.\n\nYou are in 'detached HEAD' state. You can look around, make experimental\nchanges and commit them. To keep new commits, make a branch:\n\n  git switch -c <new-branch-name>\n\nHEAD is now at ${hash} ${subject(r.commits[hash])}`)
}

function newBranch({ r, say, fail }, name, start, replace) {
  if (!validName(name)) return fail(`fatal: '${name}' is not a valid branch name`)
  if (r.branches[name] && !replace) return fail(`fatal: a branch named '${name}' already exists`)
  const hash = start ? resolve(r, start) : headHash(r)
  if (start && !hash) return fail(`fatal: invalid reference: ${start}`)
  const blocked = moveTo(r, treeOf(r, hash))
  if (blocked.length) return fail(wouldLose(blocked, 'checkout'))
  const from = r.head ?? r.detached
  // with no commits yet there is nothing for the old branch to point at
  if (!headHash(r) && r.head !== null) delete r.branches[r.head]
  r.branches[name] = hash
  r.previous = r.head
  r.head = name
  r.detached = null
  if (hash) r.reflog.unshift({ hash, note: `checkout: moving from ${from} to ${name}` })
  if (r.tracking[start]) { r.upstream[name] = start; say(`branch '${name}' set up to track '${start}'.`) }
  say(`Switched to a new branch '${name}'`)
}

function finishCommit(ctx, msg, amend) {
  const { r, say } = ctx
  const head = headHash(r)
  const before = amend ? parentTree(r, r.commits[head]) : headTree(r)
  const merging = r.op?.kind === 'merge' && !r.op.squash
  const c = makeCommit(r, {
    msg, tree: r.index, author: amend ? r.commits[head].author : r.op?.author,
    parents: amend ? r.commits[head].parents : [head, merging && r.op.other].filter(Boolean),
  })
  moveHead(r, c.hash, `commit${amend ? ' (amend)' : head ? merging ? ' (merge)' : '' : ' (initial)'}: ${subject(c)}`)
  r.squashMsg = undefined
  if (merging) r.mergedFrom = unique([...r.mergedFrom, r.op.name])
  if (r.op?.kind === 'rebase') { if (!amend) r.op.current = null }
  else if (r.op?.todo?.length) r.op.current = null
  else r.op = null
  say(`[${r.head ?? 'detached HEAD'}${head ? '' : ' (root-commit)'} ${c.hash}] ${subject(c)}\n${stat(before, c.tree)}`)
}

function blame(r, hash, file) {
  const c = r.commits[hash]
  const lines = linesOf(c.tree[file])
  const owners = lines.map(() => c)
  for (const p of c.parents) {
    if (!has(treeOf(r, p), file)) continue
    const older = blame(r, p, file)
    let i = 0, j = 0
    for (const [mark] of diffLines(treeOf(r, p)[file], c.tree[file])) {
      if (mark === ' ') owners[j++] = older[i++]
      else if (mark === '-') i++
      else j++
    }
  }
  return owners
}

// ── rebase, cherry-pick and revert: one commit after another ──
function startSequence(ctx, kind, hashes, names, flags, fail, parent = 0) {
  const { r } = ctx
  if (r.op) return fail(`error: You are in the middle of a ${r.op.kind}. Finish it, or run git ${r.op.kind} --abort.`)
  if (!hashes.length) return fail(`usage: git ${kind} <commit>`)
  const missing = hashes.indexOf(null)
  if (missing >= 0) return fail(`fatal: bad revision '${names[missing] ?? names[0]}'`)
  if (stagedNames(r).length) return fail(`error: your local changes would be overwritten by ${kind}.\nhint: commit your changes or stash them to proceed.`)
  r.op = { kind, orig: headHash(r), conflicts: [], parent, keepStaged: !!(flags['-n'] || flags['--no-commit']), todo: hashes.map(hash => ({ do: 'pick', hash })) }
  proceed(ctx)
}

function startRebase(ctx, { onto, name }, todo) {
  const { r } = ctx
  r.origHead = headHash(r)
  r.op = { kind: 'rebase', branch: r.head, orig: headHash(r), conflicts: [], todo }
  const tree = treeOf(r, onto)
  forceTo(r, tree)
  r.head = null
  r.detached = onto
  r.reflog.unshift({ hash: onto, note: `rebase (start): checkout ${name}` })
  proceed(ctx)
}

function proceed(ctx) {
  const { r, fail } = ctx
  const op = r.op
  while (op.todo.length) {
    const step = op.current = op.todo.shift()
    const c = r.commits[step.hash]
    if (step.do === 'drop') continue
    if (op.kind === 'rebase' && step.do === 'pick' && c.parents[0] === headHash(r)) {
      forceTo(r, c.tree)
      moveHead(r, c.hash, `rebase (pick): ${subject(c)}`)
      continue
    }
    const parent = treeOf(r, c.parents[op.parent ?? 0])
    const [base, theirs] = op.kind === 'revert' ? [c.tree, parent] : [parent, c.tree]
    const result = combine(r, base, theirs, op.kind === 'revert' ? `parent of ${c.hash} (${subject(c)})` : `${c.hash} (${subject(c)})`)
    if (result.blocked) { r.op = null; return fail(wouldLose(result.blocked, op.kind)) }
    op.author = op.kind === 'revert' ? undefined : c.author
    op.msg = messageFor(op, c)
    if (result.conflicts.length) {
      op.conflicts = result.conflicts
      return fail(`${conflictList(result)}\nerror: could not ${op.kind === 'revert' ? 'revert' : 'apply'} ${c.hash}... ${subject(c)}\nhint: Fix the conflicts, git add the files, then run "git ${op.kind} --continue".\nhint: To go back to before this started, run "git ${op.kind} --abort".`)
    }
    if (op.keepStaged) continue
    if (!finishStep(ctx)) return
  }
  finishSequence(ctx)
}
const messageFor = (op, c) => (op.kind === 'revert' ? `${/^Revert "/.test(subject(c)) ? subject(c).replace(/^Revert "(.*)"$/, 'Reapply $1').replace(/^Reapply (?!")(.*)$/, 'Reapply "$1"') : `Revert "${subject(c)}"`}\n\nThis reverts commit ${c.hash}.` : c.msg)

// Commits the current step. False when it has to wait for the learner.
function finishStep(ctx) {
  const { r, say, fail } = ctx
  const op = r.op, step = op.current, head = r.commits[headHash(r)]
  op.current = null
  const joins = step.do === 'squash' || step.do === 'fixup'
  if (!joins && !stagedNames(r).length) {
    if (op.kind === 'rebase') { say(`dropping ${step.hash} ${subject(r.commits[step.hash])} -- patch contents already upstream`); return true }
    op.current = step
    fail(`The previous ${op.kind} is now empty: the change is already here.\nUse "git ${op.kind} --skip" to move on, or "git ${op.kind} --abort" to stop.`)
    return false
  }
  const msg = joins ? (step.do === 'squash' ? `${head.msg}\n\n${op.msg}` : head.msg) : op.msg
  const c = makeCommit(r, { msg, tree: r.index, author: joins ? head.author : op.author, parents: joins ? head.parents : [headHash(r)].filter(Boolean) })
  moveHead(r, c.hash, `${op.kind}${op.kind === 'rebase' ? ` (${step.do})` : ''}: ${subject(c)}`)
  if (op.kind !== 'rebase') say(`[${r.head ?? 'detached HEAD'} ${c.hash}] ${subject(c)}\n${stat(treeOf(r, c.parents[0]), c.tree)}`)
  if (step.do === 'squash') op.combining = true
  const chainGoesOn = ['squash', 'fixup'].includes(op.todo[0]?.do)
  if (step.do === 'reword' || (op.combining && !chainGoesOn)) {
    op.combining = false
    r.editor = { kind: 'reword', path: 'COMMIT_EDITMSG', text: `${msg}\n\n# Edit the message above, then save.\n` }
    return false
  }
  if (step.do === 'edit') {
    op.stopped = true
    say(`Stopped at ${c.hash}...  ${subject(c)}\nYou can amend the commit now, with\n\n  git commit --amend\n\nOnce you are satisfied with your changes, run\n\n  git rebase --continue`)
    return false
  }
  return true
}

function finishSequence({ r, say }) {
  const { kind, branch } = r.op
  r.op = null
  if (kind !== 'rebase') return
  r.branches[branch] = r.detached
  r.head = branch
  r.detached = null
  r.reflog.unshift({ hash: r.branches[branch], note: `rebase (finish): returning to refs/heads/${branch}` })
  say(`Successfully rebased and updated refs/heads/${branch}.`)
}

function cancel(r) {
  const { kind, branch, orig } = r.op
  const tree = kind === 'merge' ? headTree(r) : treeOf(r, orig)
  // edits to files that the operation never touched survive
  for (const f of unique([...r.op.conflicts, ...changedFiles(r.index, tree)])) {
    if (has(tree, f)) r.files[f] = tree[f]
    else delete r.files[f]
  }
  r.index = { ...tree }
  if (kind === 'rebase') { r.head = branch; r.detached = null; r.reflog.unshift({ hash: orig, note: `rebase (abort): returning to refs/heads/${branch}` }) }
  else if (orig && orig !== headHash(r)) moveHead(r, orig, `reset: moving to ${orig}`)
  r.op = null
}

function resume(ctx, kind, flags) {
  const { r, fail } = ctx
  if (r.op?.kind !== kind) return fail(kind === 'rebase' ? 'fatal: no rebase in progress' : `error: no ${kind} in progress`)
  if (flags['--abort']) return cancel(r)
  if (flags['--skip']) {
    forceTo(r, headTree(r))
    dropConflicts(r, headTree(r))
    Object.assign(r.op, { conflicts: [], current: null })
    return proceed(ctx)
  }
  if (r.op.conflicts.length) return fail(`error: you still have conflicts in:\n  ${r.op.conflicts.join('\n  ')}\nhint: Fix them, then mark them as resolved with git add.`)
  if (r.op.stopped && stagedNames(r).length) local.commit({ ...ctx, say: () => {} }, ['--amend', '--no-edit'])
  r.op.stopped = false
  if (r.op.current && !finishStep(ctx)) return
  proceed(ctx)
}

// ── what happens when a text editor is saved ──
const ACTIONS = { p: 'pick', r: 'reword', e: 'edit', s: 'squash', f: 'fixup', d: 'drop' }
export function saveEditor(ctx, editor, text) {
  const { r, say, fail } = ctx
  if (editor.kind === 'file') { r.files[editor.path] = text === '' || text.endsWith('\n') ? text : `${text}\n`; return }
  const lines = text.split('\n').filter(l => !l.startsWith('#'))
  const msg = lines.join('\n').trim()
  if (editor.kind === 'commit') return msg ? finishCommit(ctx, msg, editor.amend) : fail('Aborting commit due to empty commit message.')
  if (editor.kind === 'reword') {
    if (msg) {
      const old = r.commits[headHash(r)]
      if (msg !== old.msg) moveHead(r, makeCommit(r, { ...old, msg }).hash, `rebase (reword): ${msg.split('\n')[0]}`)
    }
    return proceed(ctx)
  }
  const todo = []
  for (const line of lines.filter(l => l.trim())) {
    const [word, hash] = line.trim().split(/\s+/)
    const action = ACTIONS[word] ?? word
    if (!Object.values(ACTIONS).includes(action) || !r.commits[hash]) { r.editor = { ...editor, text }; return fail(`error: invalid line: ${line}\nEach line needs an action and a commit, for example: squash ${Object.keys(r.commits)[0]}`) }
    todo.push({ do: action, hash })
  }
  if (!todo.length) return say('error: nothing to do')
  const first = todo.find(t => t.do !== 'drop')
  if (first && ['squash', 'fixup'].includes(first.do)) { r.editor = { ...editor, text }; return fail(`error: cannot '${first.do}' without a previous commit\nThe first line has nothing above it to join.`) }
  startRebase(ctx, editor.start, todo)
}
export function cancelEditor(ctx, editor) {
  if (editor.kind === 'commit') return ctx.fail('Aborting commit due to empty commit message.')
  if (editor.kind === 'rebase') return ctx.say('Nothing was changed.')
  if (editor.kind === 'reword') return proceed(ctx)
}
