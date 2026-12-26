// Remotes and a pretend GitHub. `r.server` maps a URL to a repository with its
// own commits, branches, issues and pull requests; nothing leaves the browser.
import {
  between, contains, has, headHash, history, isClean, makeCommit, mergeBase, mergeTrees, newServerRepo, openFolder, plural, setting, subject, treeOf, unique,
} from './core.js'
import { patch } from './print.js'
import { local, options } from './local.js'

const urlKey = (url) => url.replace(/^git@github\.com:/, 'https://github.com/').replace(/\/$/, '').replace(/(\.git)?$/, '.git')
const fullName = (url) => urlKey(url).replace(/^https?:\/\/[^/]+\//, '').replace(/\.git$/, '')
export const site = (r, url) => (r.server[urlKey(url)] ??= newServerRepo())
export const siteTree = (repo, branch) => repo.commits[repo.branches[branch]]?.tree ?? {}

// Copies what a remote has. Local branches never move.
function download(r, name, prune) {
  const repo = site(r, r.remotes[name])
  const news = []
  for (const [branch, hash] of Object.entries(repo.branches)) {
    const key = `${name}/${branch}`
    for (const c of history(r, hash, repo.commits)) r.commits[c.hash] ??= c
    if (r.tracking[key] === hash) continue
    news.push(r.tracking[key] ? `   ${r.tracking[key]}..${hash}  ${branch.padEnd(10)} -> ${key}` : ` * [new branch]      ${branch.padEnd(10)} -> ${key}`)
    r.tracking[key] = hash
  }
  for (const [tag, value] of Object.entries(repo.tags)) if (!r.tags[tag] && r.commits[value.hash]) { r.tags[tag] = value; news.push(` * [new tag]         ${tag.padEnd(10)} -> ${tag}`) }
  if (prune) {
    for (const key of Object.keys(r.tracking)) {
      if (key.startsWith(`${name}/`) && !repo.branches[key.slice(name.length + 1)]) { delete r.tracking[key]; news.push(` - [deleted]         (none)     -> ${key}`) }
    }
  }
  return news.length ? `From ${r.remotes[name].replace(/\.git$/, '')}\n${news.join('\n')}` : ''
}
const noRemote = (name) => `fatal: '${name}' does not appear to be a git repository\nfatal: Could not read from remote repository.\nAdd one first: git remote add ${name} https://github.com/you/practice-repo.git`

export const remote = {
  remote({ r, say, fail }, args) {
    const [sub, name, url] = args
    if (!sub || sub === '-v') {
      const names = Object.keys(r.remotes)
      return say(names.length ? names.map(n => (sub ? `${n}\t${r.remotes[n]} (fetch)\n${n}\t${r.remotes[n]} (push)` : n)).join('\n') : '(no remotes configured)')
    }
    if (sub === 'add') {
      if (!name || !url) return fail('usage: git remote add <name> <url>')
      if (r.remotes[name]) return fail(`error: remote ${name} already exists.`)
      r.remotes[name] = url
      return
    }
    if (!r.remotes[name]) return fail(`error: No such remote '${name ?? ''}'`)
    const forget = () => { for (const k of Object.keys(r.tracking)) if (k.startsWith(`${name}/`)) delete r.tracking[k] }
    switch (sub) {
      case 'get-url': return say(r.remotes[name])
      case 'set-url': if (!url) return fail('usage: git remote set-url <name> <newurl>'); r.remotes[name] = url; return
      case 'remove': case 'rm':
        delete r.remotes[name]
        forget()
        for (const b of Object.keys(r.upstream)) if (r.upstream[b].startsWith(`${name}/`)) delete r.upstream[b]
        return
      case 'rename':
        if (!url) return fail('usage: git remote rename <old> <new>')
        r.remotes[url] = r.remotes[name]
        delete r.remotes[name]
        for (const k of Object.keys(r.tracking)) if (k.startsWith(`${name}/`)) { r.tracking[url + k.slice(name.length)] = r.tracking[k]; delete r.tracking[k] }
        for (const b of Object.keys(r.upstream)) if (r.upstream[b].startsWith(`${name}/`)) r.upstream[b] = url + r.upstream[b].slice(name.length)
        return
      case 'prune': { const text = download(r, name, true); return text && say(text) }
      case 'show': return say(`* remote ${name}\n  URL: ${r.remotes[name]}\n  Branches: ${Object.keys(site(r, r.remotes[name]).branches).join(', ') || '(none)'}`)
      default: return fail(`error: unknown subcommand: ${sub}`)
    }
  },

  fetch({ r, say, fail }, args) {
    const { flags, rest } = options(args)
    const names = flags['--all'] ? Object.keys(r.remotes) : [rest[0] ?? r.upstream[r.head]?.split('/')[0] ?? 'origin']
    for (const name of names) {
      if (!r.remotes[name]) return fail(noRemote(name))
      const text = download(r, name, flags['--prune'] || flags['-p'] || setting(r, 'fetch.prune') === 'true')
      if (text) say(text)
    }
  },

  pull(ctx, args) {
    const { r, say, fail } = ctx
    const { flags, rest } = options(args)
    const up = rest.length ? `${rest[0]}/${rest[1] ?? r.head}` : r.upstream[r.head]
    if (r.op) return fail(`error: You have not concluded your ${r.op.kind}. Finish it, or run git ${r.op.kind} --abort.`)
    if (!up) {
      const name = Object.keys(r.remotes)[0]
      return fail(name ? `There is no tracking information for the current branch.\nTo set it, run:\n\n    git branch --set-upstream-to=${name}/${r.head} ${r.head}` : noRemote('origin'))
    }
    const name = up.split('/')[0]
    if (!r.remotes[name]) return fail(noRemote(name))
    const text = download(r, name, setting(r, 'fetch.prune') === 'true')
    if (text) say(text)
    const theirs = r.tracking[up], mine = headHash(r)
    if (!theirs) return fail(`Your configuration specifies to merge with the ref 'refs/heads/${up.slice(name.length + 1)}'\nfrom the remote, but no such ref was fetched.`)
    const diverged = !contains(r, theirs, mine) && !contains(r, mine, theirs)
    const mode = setting(r, 'pull.rebase')
    const rebase = flags['--rebase'] || (mode === 'true' && !flags['--no-rebase'])
    if (diverged && !rebase && !flags['--no-rebase'] && mode !== 'false') {
      return fail('hint: You have divergent branches and need to specify how to reconcile them.\nhint:   git pull --no-rebase   # merge\nhint:   git pull --rebase      # put your commits on top\nhint: To always do one of them: git config pull.rebase true (or false)\nfatal: Need to specify how to reconcile divergent branches.')
    }
    if (rebase && diverged) return local.rebase(ctx, [up])
    if (contains(r, mine, theirs)) return say('Already up to date.')
    local.merge(ctx, [up, ...(flags['--ff-only'] ? ['--ff-only'] : []), '-m', `Merge branch '${up.slice(name.length + 1)}' of ${r.remotes[name].replace(/\.git$/, '')}`])
  },

  push({ r, say, fail }, args) {
    const { flags, rest } = options(args)
    const force = flags['--force'] || flags['-f'], lease = flags['--force-with-lease']
    const name = rest[0] ?? r.upstream[r.head]?.split('/')[0] ?? 'origin'
    if (!r.remotes[name]) return fail(noRemote(name))
    const url = r.remotes[name], repo = site(r, url)
    const to = `To ${url}`
    if (repo.readOnly) return fail(`remote: Permission to ${fullName(url)} denied to you.\nfatal: unable to access '${url}': The requested URL returned error: 403`)
    if (flags['--delete'] || flags['-d']) {
      for (const b of rest.slice(1)) {
        if (!repo.branches[b] && !repo.tags[b]) return fail(`error: unable to delete '${b}': remote ref does not exist`)
        delete repo.branches[b]
        delete repo.tags[b]
        delete r.tracking[`${name}/${b}`]
        say(`${to}\n - [deleted]         ${b}`)
      }
      return
    }
    const tags = flags['--tags'] ? Object.keys(r.tags) : rest.slice(1).filter(x => r.tags[x])
    const news = []
    for (const t of tags) {
      if (repo.tags[t]?.hash === r.tags[t].hash) continue
      for (const c of history(r, r.tags[t].hash)) repo.commits[c.hash] = c
      repo.tags[t] = r.tags[t]
      news.push(` * [new tag]         ${t} -> ${t}`)
    }
    if (tags.length || flags['--tags']) {
      if (rest.slice(1).every(x => r.tags[x])) return say(news.length ? `${to}\n${news.join('\n')}` : 'Everything up-to-date')
    }

    const setUpstream = flags['-u'] || flags['--set-upstream']
    if (!rest[1] && r.head === null) return fail('fatal: You are not currently on a branch.')
    if (!rest.length && !r.upstream[r.head] && !setUpstream && setting(r, 'push.autoSetupRemote') !== 'true') {
      return fail(`fatal: The current branch ${r.head} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream origin ${r.head}`)
    }
    const [from, target = from] = (rest[1] ?? r.head).split(':')
    const source = from === 'HEAD' ? r.head : from, branch = target === 'HEAD' ? r.head : target
    const hash = r.branches[source]
    if (!hash) return fail(`error: src refspec ${source} does not match any`)
    const key = `${name}/${branch}`
    const theirs = repo.branches[branch]
    const pair = () => {
      r.tracking[key] = hash
      if (setUpstream || setting(r, 'push.autoSetupRemote') === 'true') { r.upstream[source] = key; say(`branch '${source}' set up to track '${key}'.`) }
    }
    if (theirs === hash) { pair(); return say('Everything up-to-date') }
    if (repo.protected?.includes(branch)) {
      return fail(`remote: error: GH013: Repository rule violations found for refs/heads/${branch}.\nremote: - Changes must be made through a pull request.\n${to}\n ! [remote rejected] ${source} -> ${branch} (push declined due to repository rule violations)\nerror: failed to push some refs to '${url}'`)
    }
    const forward = !theirs || history(r, hash).some(c => c.hash === theirs)
    if (!forward && lease && r.tracking[key] !== theirs) return fail(`${to}\n ! [rejected]        ${source} -> ${branch} (stale info)\nerror: failed to push some refs to '${url}'\nSomeone pushed since your last fetch. Fetch and look before you overwrite it.`)
    if (!forward && !force && !lease) {
      const known = r.tracking[key] === theirs
      return fail(`${to}\n ! [rejected]        ${source} -> ${branch} (${known ? 'non-fast-forward' : 'fetch first'})\nerror: failed to push some refs to '${url}'\nhint: Updates were rejected because ${known ? 'the tip of your current branch is behind\nhint: its remote counterpart.' : 'the remote contains work that you do not\nhint: have locally.'} Integrate the remote changes (git pull) before pushing again.`)
    }
    const secret = history(r, hash).filter(c => !theirs || !history(r, theirs, repo.commits).some(x => x.hash === c.hash))
      .flatMap(c => Object.entries(c.tree).filter(([, text]) => /\b(ghp_|sk_live_)\w+/.test(text)).map(([f]) => `${c.hash}: ${f}`))
    if (secret.length) return fail(`remote: error: GH013: Repository rule violations found for refs/heads/${branch}.\nremote: - Push cannot contain secrets\nremote:   locations:\n${unique(secret).map(s => `remote:     commit ${s}`).join('\n')}\n${to}\n ! [remote rejected] ${source} -> ${branch} (push declined due to repository rule violations)`)
    for (const c of history(r, hash)) repo.commits[c.hash] = c
    repo.branches[branch] = hash
    say(`${to}\n${theirs ? `${forward ? '   ' : ' + '}${theirs}${forward ? '..' : '...'}${hash}  ${source} -> ${branch}${forward ? '' : ' (forced update)'}` : ` * [new branch]      ${source} -> ${branch}`}`)
    pair()
  },
}

export function clone(ctx, args) {
  const { r, say, fail } = ctx
  const { rest } = options(args)
  const [url, as] = rest
  if (!url) return fail('fatal: You must specify a repository to clone.')
  const known = r.server[urlKey(url)]
  if (!known) return fail(`Cloning into '${as ?? fullName(url).split('/').at(-1)}'...\nremote: Repository not found.\nfatal: repository '${url}' not found`)
  const name = as ?? fullName(url).split('/').at(-1)
  if (r.root !== null) return fail(`You are inside ${r.root}. Go up first (cd ..), so the new project is not placed inside another one.`)
  if (r.folders[name]) return fail(`fatal: destination path '${name}' already exists and is not an empty directory.`)
  r.folders[name] = {}
  openFolder(r, name)
  Object.assign(r, { initialized: true, head: null, remotes: { origin: url } })
  say(`Cloning into '${name}'...`)
  download(r, 'origin')
  const main = known.branches.main ? 'main' : Object.keys(known.branches)[0]
  if (main) {
    const hash = known.branches[main]
    r.head = main
    r.branches = { [main]: hash }
    r.upstream = { [main]: `origin/${main}` }
    r.files = { ...treeOf(r, hash) }
    r.index = { ...r.files }
    r.reflog.unshift({ hash, note: `clone: from ${url}` })
  } else { r.head = 'main'; r.branches = { main: null }; say('warning: You appear to have cloned an empty repository.') }
  say(`Receiving objects: 100% (${Object.keys(known.commits).length}), done.\nNow step inside it: cd ${name}`)
  openFolder(r, null)
}

// ── gh: GitHub from the terminal ──
const state = (x) => x.state.toUpperCase()
const openItems = (list) => list.filter(x => x.state === 'open')

// The repository that issues and pull requests belong to: the original when
// this is a fork, otherwise origin.
function home(r) {
  const url = r.remotes.upstream ?? r.remotes.origin
  if (!url) return null
  const repo = site(r, url)
  return repo.parent && !r.remotes.upstream ? site(r, repo.parent) : repo
}

export function checksOf(repo, pr) {
  if (!repo.ci) return []
  const text = pr.commits[pr.tip]?.tree[repo.ci.file] ?? ''
  return [{ name: repo.ci.name, pass: text.includes(repo.ci.includes) }]
}
// What the pull request's branch holds right now.
export function pullRequest(r, repo, pr) {
  const source = site(r, pr.from)
  const tip = pr.state === 'open' ? source.branches[pr.head] ?? pr.tip : pr.tip
  return { ...pr, tip, commits: { ...source.commits, ...repo.commits } }
}
export const approved = (pr) => {
  const last = {}
  for (const v of pr.reviews) if (v.kind !== 'comment') last[v.by] = v.kind
  return Object.values(last).includes('approve') && !Object.values(last).includes('request-changes')
}

function mergePull(r, repo, pr, how) {
  const live = pullRequest(r, repo, pr)
  const store = { commits: live.commits }
  const base = repo.branches[pr.base]
  const { merged, conflicts } = mergeTrees(store.commits[mergeBase(store, base, live.tip)]?.tree ?? {}, store.commits[base].tree, store.commits[live.tip].tree, pr.head)
  if (conflicts.length) return conflicts
  const add = (fields) => {
    const known = { ...r.commits }
    const c = makeCommit(r, fields)
    r.commits = known
    return repo.commits[c.hash] = c
  }
  const mine = between(store, base, live.tip)
  if (how === 'squash') {
    const body = mine.length > 1 ? `\n\n${mine.map(c => `* ${subject(c)}`).reverse().join('\n')}` : ''
    repo.branches[pr.base] = add({ msg: `${pr.title} (#${pr.n})${body}`, tree: merged, parents: [base], author: pr.author }).hash
  } else if (how === 'rebase') {
    let at = base
    for (const c of mine.reverse()) {
      const parent = store.commits[c.parents[0]]?.tree ?? {}
      const step = mergeTrees(parent, repo.commits[at].tree, c.tree, pr.head)
      at = add({ msg: c.msg, tree: step.merged, parents: [at], author: c.author }).hash
    }
    repo.branches[pr.base] = at
  } else {
    for (const c of mine) repo.commits[c.hash] = c
    repo.branches[pr.base] = add({ msg: `Merge pull request #${pr.n} from ${pr.head}\n\n${pr.title}`, tree: merged, parents: [base, live.tip] }).hash
  }
  Object.assign(pr, { state: 'merged', tip: live.tip })
  for (const c of history(r, live.tip, live.commits)) repo.commits[c.hash] ??= c
  for (const [, n] of `${pr.title} ${pr.body}`.matchAll(/\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\d+)/gi)) {
    const issue = repo.issues.find(i => i.n === Number(n))
    if (issue) issue.state = 'closed'
  }
  return []
}

export function gh(ctx, args) {
  const { r, say, fail } = ctx
  const [group, action, ...more] = args
  const { flags, rest, value } = options(more, ['-t', '--title', '-b', '--body', '-l', '--label', '-a', '--assignee', '-B', '--base', '-H', '--head', '-n', '--notes', '-s', '--state', '-r', '--reviewer', '--comment', '--add-label', '--add-assignee'])
  if (!group || group === 'help' || group === '--help') return say('gh auth login · gh auth status\ngh repo create | clone | fork | view\ngh issue create | list | view | comment | close\ngh pr create | list | view | diff | checks | checkout | review | comment | merge | close\ngh release create | list')
  if (group === 'auth') {
    if (action === 'login') { r.signedIn = true; return say('! In real life a browser window opens here and you approve the sign-in.\n✓ Authentication complete.\n- gh config set -h github.com git_protocol https\n✓ Configured git protocol\n✓ Logged in as you') }
    if (action === 'logout') { r.signedIn = false; return say('✓ Logged out of github.com account you') }
    return r.signedIn ? say('github.com\n  ✓ Logged in to github.com account you (keyring)\n  - Git operations protocol: https') : fail('You are not logged into any GitHub hosts. To log in, run: gh auth login')
  }
  if (!r.signedIn) return fail('To get started with GitHub CLI, please run:  gh auth login')

  if (group === 'repo') {
    if (action === 'clone') return clone(ctx, [rest[0]?.includes(':') ? rest[0] : `https://github.com/${rest[0]?.includes('/') ? rest[0] : `you/${rest[0]}`}.git`, ...rest.slice(1)])
    if (action === 'create') {
      const name = rest[0] ?? r.root
      if (!flags['--public'] && !flags['--private']) return fail('`--public` or `--private` is required when not running interactively')
      const url = `https://github.com/${name.includes('/') ? name : `you/${name}`}.git`
      if (r.server[urlKey(url)]) return fail('GraphQL: Name already exists on this account (createRepository)')
      site(r, url).private = !!flags['--private']
      say(`✓ Created repository ${fullName(url)} on github.com\n  ${url.replace(/\.git$/, '')}`)
      if (flags['--source'] || flags['--remote'] || flags['--push']) {
        if (r.remotes.origin) return fail('X Unable to add remote "origin"')
        r.remotes.origin = url
        say(`✓ Added remote ${url}`)
        if (flags['--push']) remote.push(ctx, ['-u', 'origin', r.head])
      }
      return
    }
    if (action === 'fork') {
      const url = r.remotes.origin
      if (!url) return fail('Clone the project first, then run gh repo fork inside it.')
      const mine = `https://github.com/you/${fullName(url).split('/').at(-1)}.git`
      if (r.server[urlKey(mine)]) return say(`! ${fullName(mine)} already exists`)
      const from = site(r, url)
      r.server[urlKey(mine)] = { ...newServerRepo(), branches: { ...from.branches }, commits: { ...from.commits }, tags: { ...from.tags }, parent: url }
      say(`✓ Created fork ${fullName(mine)}`)
      remote.remote(ctx, ['rename', 'origin', 'upstream'])
      remote.remote(ctx, ['add', 'origin', mine])
      download(r, 'origin')
      return say('✓ Renamed remote origin to upstream\n✓ Added remote origin')
    }
    if (action === 'view') { const url = r.remotes.origin; return url ? say(`${fullName(url)}\n${site(r, url).private ? 'Private' : 'Public'} repository`) : fail('no git remotes found') }
    return fail(`unknown command "${action ?? ''}" for "gh repo"`)
  }

  const repo = home(r)
  if (!repo) return fail('no git remotes found. Connect this project to GitHub first.')
  const nextNumber = () => 1 + Math.max(0, ...repo.issues.map(i => i.n), ...repo.prs.map(p => p.n))
  const title = value('-t', '--title'), body = value('-b', '--body') ?? ''
  const url = (r.remotes.upstream ?? r.remotes.origin).replace(/\.git$/, '')

  if (group === 'issue') {
    if (action === 'create') {
      if (!title) return fail('must provide `--title` and `--body` when not running interactively')
      const n = nextNumber()
      repo.issues.push({ n, title, body, state: 'open', author: 'you', labels: flags['--label'] ?? flags['-l'] ?? [], comments: [] })
      return say(`Creating issue in ${fullName(url)}\n\n${url}/issues/${n}`)
    }
    if (action === 'list') {
      const list = value('-s', '--state') === 'all' ? repo.issues : openItems(repo.issues)
      return say(list.length ? list.map(i => `#${i.n}  ${i.title}${i.labels.length ? `  (${i.labels.join(', ')})` : ''}${i.state === 'closed' ? '  closed' : ''}`).join('\n') : 'no open issues')
    }
    const issue = repo.issues.find(i => i.n === Number(rest[0]?.replace('#', '')))
    if (!issue) return fail(`GraphQL: Could not resolve to an issue or pull request with the number of ${rest[0] ?? '?'}.`)
    if (action === 'view') return say(`${issue.title} #${issue.n}\n${state(issue)} • ${issue.author} opened${issue.labels.length ? ` • ${issue.labels.join(', ')}` : ''}${issue.assignee ? ` • assigned to ${issue.assignee}` : ''}\n\n  ${issue.body || 'No description provided'}${issue.comments.map(c => `\n\n${c.by}: ${c.text}`).join('')}`)
    if (action === 'comment') { issue.comments.push({ by: 'you', text: body }); return say(`${url}/issues/${issue.n}#issuecomment`) }
    if (action === 'close') { issue.state = 'closed'; return say(`✓ Closed issue #${issue.n} (${issue.title})`) }
    if (action === 'edit') { issue.labels = unique([...issue.labels, ...(flags['--add-label'] ?? [])]); if (flags['--add-assignee']) issue.assignee = value('--add-assignee').replace('@me', 'you'); return say(`${url}/issues/${issue.n}`) }
    return fail(`unknown command "${action ?? ''}" for "gh issue"`)
  }

  if (group === 'release') {
    if (action === 'list') return say(repo.releases.length ? repo.releases.map(x => `${x.title}  ${x.tag}`).join('\n') : 'no releases found')
    if (action !== 'create') return fail(`unknown command "${action ?? ''}" for "gh release"`)
    const tag = rest[0]
    if (!tag) return fail('tag name required: gh release create v1.0.0 --title "v1.0.0" --notes "What is new"')
    if (repo.releases.some(x => x.tag === tag)) return fail(`a release with the same tag name already exists: ${tag}`)
    if (!repo.tags[tag] && r.tags[tag]) return fail(`tag ${tag} exists locally but has not been pushed to ${fullName(url)}, please push it before continuing`)
    repo.tags[tag] ??= { hash: repo.branches.main, msg: '', by: 'you' }
    const notes = value('-n', '--notes') ?? (flags['--generate-notes'] ? repo.prs.filter(p => p.state === 'merged').map(p => `* ${p.title} by @${p.author} in #${p.n}`).join('\n') : '')
    repo.releases.push({ tag, title: title ?? tag, notes })
    return say(`${url}/releases/tag/${tag}`)
  }

  if (group !== 'pr') return fail(`unknown command "${group}" for "gh"`)

  if (action === 'create') {
    const head = value('-H', '--head') ?? r.head, base = value('-B', '--base') ?? 'main'
    const from = r.remotes.origin, source = site(r, from)
    if (!source.branches[head]) return fail(`aborted: you must first push the current branch to a remote, or use the --head flag\nPush it with: git push -u origin ${head}`)
    if (head === base && source === repo) return fail(`a pull request needs two different branches, and you are on ${base}`)
    if (repo.prs.some(p => p.head === head && p.from === from && p.state === 'open')) return fail(`a pull request for branch "${head}" into branch "${base}" already exists`)
    const store = { commits: { ...source.commits, ...repo.commits } }
    const mine = between(store, repo.branches[base], source.branches[head])
    if (!mine.length) return fail(`pull request create failed: GraphQL: No commits between ${base} and ${head} (createPullRequest)`)
    if (!title && !flags['--fill'] && !flags['-f']) return fail('must provide `--title` and `--body` (or `--fill` or `fill-first` or `--fillverbose`) when not running interactively')
    const n = nextNumber()
    repo.prs.push({ n, title: title ?? subject(mine.at(-1)), body: body || (title ? '' : mine.at(-1).msg.split('\n').slice(2).join('\n')), head, base, from, tip: source.branches[head], state: 'open', author: 'you', draft: !!flags['--draft'] || !!flags['-d'], reviews: [], comments: [] })
    return say(`Creating pull request for ${head} into ${base} in ${fullName(url)}\n\n${url}/pull/${n}`)
  }
  if (action === 'list') {
    const list = value('-s', '--state') === 'all' ? repo.prs : openItems(repo.prs)
    return say(list.length ? list.map(p => `#${p.n}  ${p.title}  ${p.head}${p.draft ? '  draft' : ''}${p.state === 'open' ? '' : `  ${p.state}`}`).join('\n') : 'no open pull requests')
  }

  const wanted = Number(rest[0]?.replace('#', ''))
  const pr = wanted ? repo.prs.find(p => p.n === wanted) : repo.prs.findLast(p => p.head === (rest[0] ?? r.head) && (action === 'view' || p.state === 'open'))
  if (!pr) return fail(wanted ? `GraphQL: Could not resolve to a PullRequest with the number of ${wanted}.` : `no pull requests found for branch "${rest[0] ?? r.head}"`)
  const live = pullRequest(r, repo, pr)
  const store = { commits: live.commits }
  const base = mergeBase(store, repo.branches[pr.base], live.tip)
  const checks = checksOf(repo, live)
  switch (action) {
    case 'view':
      return say([`${pr.title} #${pr.n}`, `${pr.draft ? 'DRAFT' : state(pr)} • ${pr.author} wants to merge ${plural(between(store, base, live.tip).length, 'commit')} into ${pr.base} from ${pr.head}`,
        ...checks.map(c => `Checks: ${c.pass ? '✓' : '✗'} ${c.name}`), '', `  ${pr.body || 'No description provided'}`,
        ...pr.comments.map(c => `\n${c.by} commented:\n  ${c.text}`), ...pr.reviews.map(v => `\n${v.by} ${{ approve: 'approved', 'request-changes': 'requested changes', comment: 'commented' }[v.kind]}${v.text ? `:\n  ${v.text}` : ''}`)].join('\n'))
    case 'diff': return say(patch(treeOf(store, base), treeOf(store, live.tip)))
    case 'checks': {
      if (!checks.length) return fail(`no checks reported on the '${pr.head}' branch`)
      const text = checks.map(c => `${c.pass ? '✓' : 'X'}  ${c.name}  ${c.pass ? 'pass' : 'fail'}`).join('\n')
      return checks.every(c => c.pass) ? say(`All checks were successful\n\n${text}`) : fail(`Some checks were not successful\n\n${text}`)
    }
    case 'checkout': {
      for (const c of history(r, live.tip, live.commits)) r.commits[c.hash] ??= c
      const name = Object.keys(r.remotes).find(n => urlKey(r.remotes[n]) === urlKey(pr.from))
      if (name) r.tracking[`${name}/${pr.head}`] = live.tip
      if (has(r.branches, pr.head)) return local.switch(ctx, [pr.head])
      return local.switch(ctx, ['-c', pr.head, name ? `${name}/${pr.head}` : live.tip])
    }
    case 'review': {
      const kind = flags['--approve'] || flags['-a'] ? 'approve' : flags['--request-changes'] || flags['-r'] ? 'request-changes' : 'comment'
      if (pr.author === 'you' && kind !== 'comment') return fail(`failed to create review: GraphQL: Review Can not ${kind === 'approve' ? 'approve' : 'request changes on'} your own pull request (addPullRequestReview)`)
      if (kind !== 'approve' && !body) return fail('body cannot be blank for this kind of review: add -b "your comment"')
      pr.reviews.push({ by: 'you', kind, text: body })
      return say(`✓ ${{ approve: 'Approved', 'request-changes': 'Requested changes to', comment: 'Reviewed' }[kind]} pull request #${pr.n}`)
    }
    case 'comment':
      if (!body) return fail('flags required when not running interactively: --body')
      pr.comments.push({ by: 'you', text: body })
      return say(`${url}/pull/${pr.n}#issuecomment`)
    case 'ready': pr.draft = false; return say(`✓ Pull request #${pr.n} is marked as "ready for review"`)
    case 'edit': if (title) pr.title = title; if (value('-b', '--body') !== undefined) pr.body = body; return say(`${url}/pull/${pr.n}`)
    case 'close': pr.state = 'closed'; return say(`✓ Closed pull request #${pr.n} (${pr.title})`)
    case 'merge': {
      if (pr.state !== 'open') return fail(`! Pull request #${pr.n} was already ${pr.state}`)
      if (pr.draft) return fail(`X Pull request #${pr.n} is still a draft. Run gh pr ready first.`)
      if (repo.readOnly) return fail('GraphQL: You do not have permission to merge pull requests here. A maintainer does that.')
      const how = flags['--squash'] || flags['-s'] ? 'squash' : flags['--rebase'] || flags['-r'] ? 'rebase' : flags['--merge'] || flags['-m'] ? 'merge' : null
      if (!how) return fail('--merge, --rebase, or --squash required when not running interactively')
      if (repo.needsReview && !approved(pr)) return fail(`X Pull request #${pr.n} is not mergeable: the base branch policy prohibits the merge.\n(it needs an approving review)`)
      if (repo.ci && checks.some(c => !c.pass)) return fail(`X Pull request #${pr.n} is not mergeable: the base branch policy prohibits the merge.\n(the check "${repo.ci.name}" is failing)`)
      const conflicts = mergePull(r, repo, pr, how)
      if (conflicts.length) return fail(`X Pull request #${pr.n} is not mergeable: the merge commit cannot be cleanly created.\n(${conflicts.join(', ')} conflicts with ${pr.base}: bring ${pr.base} into your branch, fix it and push)`)
      say(`✓ ${{ squash: 'Squashed and merged', rebase: 'Rebased and merged', merge: 'Merged' }[how]} pull request #${pr.n} (${pr.title})`)
      if (flags['--delete-branch'] || flags['-d']) {
        const name = r.remotes.origin && Object.keys(r.remotes).find(n => urlKey(r.remotes[n]) === urlKey(pr.from))
        delete site(r, pr.from).branches[pr.head]
        if (name) delete r.tracking[`${name}/${pr.head}`]
        if (r.branches[pr.head] && isClean(r)) {
          const quiet = { ...ctx, say: () => {}, fail: () => true }
          if (r.head === pr.head) {
            local.switch(quiet, [pr.base])
            if (r.upstream[pr.base]) remote.pull(quiet, ['--ff-only'])
          }
          local.branch(quiet, ['-D', pr.head])
          say(`✓ Deleted local branch ${pr.head} and switched to branch ${r.head}`)
        }
        say(`✓ Deleted remote branch ${pr.head}`)
      }
      return
    }
    default: return fail(`unknown command "${action ?? ''}" for "gh pr"`)
  }
}

