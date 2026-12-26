// Git missions for the practice terminal. Same shape as the terminal mission in missions.js:
// `repo` builds the starting repository, a step's `event` is something that happens in it when
// the step opens, and `edits` is what the tests type when a command in `cmd` opens the editor.
import { between, isClean, resolve } from './git/core.js'
import { approved, commitOf, fileAt, hub, hubFile, hubLog, hubPull, inHead, issue, log, messages, onSite, published, pull, save, scenario, teammate } from './git/scenario.js'

const after = (...parts) => (repo) => { const r = structuredClone(repo); for (const part of parts.flat()) part(r); return r }
const noMarkers = (text) => !!text && !/^(<<<<<<<|=======|>>>>>>>)/m.test(text)
const merged = (r, tip, into) => { const hash = resolve(r, tip); return !!hash && log(r, into).some(c => c.hash === hash) }
const clean = (r) => !r.op && isClean(r)

const conflicts = {
  id: 'git-conflicts',
  track: 'git',
  title: '27 · Conflicts',
  type: 'terminal',
  heading: 'Mission 27 · Two cooks, one menu',
  blurb: 'Two people changed the same menu. Join their work by hand, first with a merge and then with a rebase, until a conflict is just another step.',
  files: {},
  repo: () => scenario('git init', save('Start the menu', { 'menu.txt': ['Soup 5', 'Pasta 9', 'Tea 2'], 'hours.txt': ['Open 12 to 20'] }),
    'git switch -c feature/hours', save('Open until midnight', { 'hours.txt': ['Open 12 to 24'] }), 'git switch main',
    'git switch -c feature/pasta', save('Say that the pasta is fresh', { 'menu.txt': ['Soup 5', 'Fresh pasta 9', 'Tea 2'] }), 'git switch main', save('Raise the price of pasta', { 'menu.txt': ['Soup 5', 'Pasta 11', 'Tea 2'] }),
    'git switch -c feature/dessert', save('Add a cake', { 'menu.txt': ['Soup 5', 'Pasta 11', 'Tea 2', 'Cake 4'] }), 'git switch main', 'git switch -c feature/coffee', save('Add coffee', { 'menu.txt': ['Soup 5', 'Pasta 11', 'Tea 2', 'Coffee 3'] }), 'git switch main'),
  steps: [
    {
      title: 'An easy one first',
      text: 'Look at the branches with git log --oneline --graph --all. Then merge feature/hours into main. It changed another file than main did, so Git can do it alone.',
      hint: 'You have to be on main, because the branch that you are on receives the work. If an editor opens for the message, save it as it is.',
      cmd: 'git log --oneline --graph --all\ngit merge feature/hours -m "Merge the new hours"',
      tests: [{ id: 'hours', label: 'main has the new opening hours', check: r => fileAt(r, 'main', 'hours.txt')?.includes('24') && merged(r, 'feature/hours', 'main') }],
    },
    {
      title: 'Now it gets stuck',
      text: 'Merge feature/pasta. Both sides changed the same line. Do not repair it yet: run git status, look at the file with cat, and then go back to the state before the merge.',
      hint: 'Every unfinished merge has a way out. git status names it in the lines below "You have unmerged paths".',
      cmd: 'git merge feature/pasta\ngit status\ncat menu.txt\ngit merge --abort',
      tests: [
        { id: 'aborted', label: 'you tried the merge and stopped it', check: r => !r.op && /^git merge .*pasta/m.test(r.typed?.join('\n') ?? '') },
        { id: 'aborted-clean', label: 'menu.txt is as it was', check: r => clean(r) && r.head === 'main' && fileAt(r, 'main', 'menu.txt') !== null },
      ],
    },
    {
      title: 'Put it together',
      text: 'Merge feature/pasta again. This time, solve it: the line should have the new name AND the new price, "Fresh pasta 11". Finish the merge.',
      hint: 'Open the file with nano menu.txt. Write the line that you want, and delete the three lines with <<<, === and >>>. After that, Git needs an add and a commit.',
      cmd: 'git merge feature/pasta\nnano menu.txt\n# in the editor: keep one line, "Fresh pasta 11", and delete the markers\ngit add menu.txt\ngit commit -m "Merge feature/pasta, with the new price"',
      edits: [() => 'Soup 5\nFresh pasta 11\nTea 2\n'],
      tests: [
        { id: 'pasta', label: 'main says "Fresh pasta 11", without markers', check: r => /^Fresh pasta 11$/m.test(fileAt(r, 'main', 'menu.txt') ?? '') && noMarkers(fileAt(r, 'main', 'menu.txt')) },
        { id: 'pasta-merged', label: 'the merge is finished', check: r => !r.op && merged(r, 'feature/pasta', 'main') },
      ],
    },
    {
      title: 'The same with a rebase',
      text: 'Merge feature/dessert into main. Then go to feature/coffee and rebase it onto main. Both added a line at the end: keep both, Cake first and then Coffee.',
      hint: 'In a rebase, you finish a solved conflict with git add and git rebase --continue, not with a commit.',
      cmd: 'git merge feature/dessert -m "Merge the dessert"\ngit switch feature/coffee\ngit rebase main\nnano menu.txt\n# in the editor: keep "Cake 4" and "Coffee 3", and delete the markers\ngit add menu.txt\ngit rebase --continue',
      edits: [() => 'Soup 5\nFresh pasta 11\nTea 2\nCake 4\nCoffee 3\n'],
      tests: [
        { id: 'coffee', label: 'feature/coffee has the cake and then the coffee', check: r => /Cake 4\nCoffee 3\n?$/.test(fileAt(r, 'feature/coffee', 'menu.txt') ?? '') },
        { id: 'coffee-top', label: 'its one commit sits on top of main', check: r => !r.op && merged(r, 'main', 'feature/coffee') && between(r, resolve(r, 'main'), resolve(r, 'feature/coffee')).length === 1 },
      ],
    },
    {
      title: 'Boss check: bring it home',
      text: 'Bring the coffee into main without a merge commit, and delete all four feature branches.',
      hint: 'Main is an ancestor of your branch now, so a merge can simply slide forward. git branch -d takes several names at once.',
      cmd: 'git switch main\ngit merge --ff-only feature/coffee\ngit branch -d feature/hours feature/pasta feature/dessert feature/coffee\ngit log --oneline --graph',
      tests: [
        { id: 'home', label: 'main ends with "Add coffee"', check: r => messages(r, 'main')[0] === 'Add coffee' && fileAt(r, 'main', 'menu.txt').includes('Cake 4') },
        { id: 'home-branches', label: 'only main is left', check: r => Object.keys(r.branches).join() === 'main' },
      ],
    },
  ],
}

const cleanup = {
  id: 'git-cleanup',
  track: 'git',
  title: '28 · Clean branch',
  type: 'terminal',
  heading: 'Mission 28 · Before anyone sees it',
  blurb: 'Your branch works, but its history is a diary of an exhausting day. Turn it into something that a reviewer enjoys.',
  files: {},
  repo: () => scenario('git init', save('Start the shop', { 'index.html': ['<h1>Shop</h1>'], 'style.css': ['h1 { color: teal; }'] }), published(), 'git switch -c feature/search',
    save('Add the serach box', { 'index.html': ['<h1>Shop</h1>', '<input type="search">'] }), save('wip', { 'search.js': ['const box = 1;'] }), save('fix', { 'search.js': ['const box = 1;', 'find(box);'] }),
    (r) => { r.files['search.js'] = 'const box = 1;\nfind(box);\nconsole.log("HERE");\n'; r.files['style.css'] = 'h1 { color: teal; }\ninput { width: 100%; }\n' }),
  steps: [
    {
      title: 'Throw away and keep',
      text: 'Two files have changes that are not committed. The console.log in search.js was only for you: undo it. The change in style.css is good: commit it with the message "Give the box the full width".',
      hint: 'git diff shows both. git restore puts one file back to the last commit.',
      cmd: 'git status\ngit diff\ngit restore search.js\ngit commit -am "Give the box the full width"',
      tests: [
        { id: 'restored', label: 'console.log is gone, and find(box) is still there', check: r => !r.files['search.js'].includes('console') && r.files['search.js'].includes('find(box)') },
        { id: 'width', label: 'the style is committed', check: r => messages(r, 'feature/search').includes('Give the box the full width') || (messages(r, 'feature/search').length === 3 && inHead(r, 'style.css').includes('100%')) },
      ],
    },
    {
      title: 'Four commits become two',
      text: 'Clean the branch with git rebase -i main. Result: "Add the search box" (spelled correctly) with everything about the search in it, and "Give the box the full width".',
      hint: 'The list has the oldest commit first. "reword" lets you change a message, and "fixup" joins a commit with the one above it. A second window opens for the new message.',
      cmd: 'git rebase -i main\n# in the list: reword the first commit, fixup "wip" and "fix", pick the last one\n# in the second window: Add the search box\ngit log --oneline',
      edits: [
        (text) => text.replace(/^pick (\w+.*serach)/m, 'reword $1').replace(/^pick (\w+.*\bwip)$/m, 'fixup $1').replace(/^pick (\w+.*\bfix)$/m, 'fixup $1'),
        () => 'Add the search box\n',
      ],
      tests: [
        { id: 'two', label: 'the branch has these two commits on top of main', check: r => !r.op && between(r, resolve(r, 'origin/main'), resolve(r, 'feature/search')).map(c => c.msg.trim()).join('|') === 'Give the box the full width|Add the search box' },
        { id: 'two-same', label: 'no code was lost', check: r => !r.op && messages(r, 'feature/search').length === 3 && fileAt(r, 'feature/search', 'search.js')?.includes('find(box)') && fileAt(r, 'feature/search', 'style.css').includes('100%') },
      ],
    },
    {
      title: 'Main has moved',
      text: 'A teammate pushed something to main while you were cleaning. Fetch it, and put your two commits on top of origin/main.',
      hint: 'First ask GitHub for news. Then rebase onto the name that remembers where main is on GitHub.',
      event: after(teammate('main', 'Add a footer', { 'footer.html': ['<footer>Shop</footer>'] })),
      cmd: 'git fetch\ngit log --oneline --graph --all\ngit rebase origin/main',
      tests: [{ id: 'fresh', label: 'your two commits are on top of "Add a footer"', check: r => !r.op && messages(r, 'feature/search').length === 4 && messages(r, 'feature/search')[2] === 'Add a footer' }],
    },
    {
      title: 'Boss check: one more thing',
      text: 'Push your branch. Then you notice that the search box has no label. Add the line <label>Search</label> to index.html, make it part of your LAST commit without changing its message, and update the branch on GitHub safely.',
      hint: 'git commit --amend --no-edit joins staged changes with the last commit. After that, your branch and the one on GitHub are different, so a normal push is rejected.',
      cmd: 'git push -u origin feature/search\necho "<label>Search</label>" >> index.html\ngit add index.html\ngit commit --amend --no-edit\ngit push --force-with-lease',
      tests: [
        { id: 'label', label: 'the branch on GitHub has the label', check: r => /<label>/.test(hubFile(r, 'feature/search', 'index.html') ?? '') },
        { id: 'label-two', label: 'it still has just your two commits on top of main', check: r => hubLog(r, 'feature/search').length === 4 && r.branches['feature/search'] === hub(r).branches['feature/search'] },
      ],
    },
  ],
}

const rescue = {
  id: 'git-rescue',
  track: 'git',
  title: '29 · Rescue',
  type: 'terminal',
  heading: 'Mission 29 · The worst morning',
  blurb: 'Five accidents before lunch. Everything can be saved, if you stay calm and choose the right command.',
  files: {},
  repo: () => scenario('git init', save('Start the blog', { 'index.html': ['<h1>Blog</h1>'], 'posts.txt': ['First post'] }), save('Write the second post', { 'posts.txt': ['First post', 'Second post'] }), published(),
    (r) => { delete r.files['posts.txt'] }),
  steps: [
    {
      title: '9:00 · The missing file',
      text: 'You deleted posts.txt by accident. It is in the last commit. Bring it back.',
      hint: 'git status shows the deleted file, and the line in brackets below tells you which command helps.',
      cmd: 'git status\ngit restore posts.txt\ncat posts.txt',
      tests: [{ id: 'back', label: 'posts.txt is back with both posts', check: r => r.files['posts.txt']?.includes('Second post') }],
    },
    {
      title: '9:30 · Too much in the commit',
      text: 'You committed a draft together with a finished post, and nothing is pushed yet. Undo the last commit but keep the changes. Then commit only posts.txt with the message "Write the third post". The file draft.txt stays in the folder, uncommitted.',
      hint: 'A reset without --hard keeps your files. Look at git status afterwards to see what is staged.',
      event: after(save('Write the third post and stuff', { 'posts.txt': ['First post', 'Second post', 'Third post'], 'draft.txt': ['An idea, not ready'] })),
      cmd: 'git reset HEAD~1\ngit status\ngit add posts.txt\ngit commit -m "Write the third post"',
      tests: [
        { id: 'third', label: 'the last commit is "Write the third post"', check: r => messages(r)[0] === 'Write the third post' && inHead(r, 'posts.txt').includes('Third post') && messages(r).length === 3 },
        { id: 'third-draft', label: 'draft.txt is in the folder but not in the commit', check: r => 'draft.txt' in r.files && inHead(r, 'draft.txt') === null },
      ],
    },
    {
      title: '10:15 · The wrong branch',
      text: 'You just committed "Try a dark theme" on main. It should be on a new branch named feature/dark. Move it there, so that main ends with "Write the third post". You should be on main at the end.',
      hint: 'A branch is only a name for a commit. Give the commit a new name first, then move main back by one. Your draft is untracked, so a hard reset does not touch it.',
      event: after(save('Try a dark theme', { 'dark.css': ['body { background: black; }'] }), (r) => { const tree = r.commits[r.branches[r.head]].tree; if ('draft.txt' in tree) { delete tree['draft.txt']; delete r.index['draft.txt'] } }),
      cmd: 'git branch feature/dark\ngit reset --hard HEAD~1\ngit log --oneline --all --graph',
      tests: [
        { id: 'dark', label: 'feature/dark has the commit', check: r => messages(r, 'feature/dark')[0] === 'Try a dark theme' },
        { id: 'dark-main', label: 'you are on main, and it ends with the third post', check: r => r.head === 'main' && messages(r, 'main')[0] === 'Write the third post' && !!r.branches['feature/dark'] },
      ],
    },
    {
      title: '11:00 · The deleted branch',
      text: 'While tidying up, you ran git branch -D feature/dark. That was the wrong one. Find its commit and bring the branch back.',
      hint: 'git reflog lists where you have been. The commit is called "Try a dark theme". You need its hash and git branch.',
      event: (repo) => { const r = structuredClone(repo); delete r.branches['feature/dark']; return r },
      cmd: 'git reflog\ngit branch feature/dark <lost "Try a dark theme">',
      tests: [{ id: 'found', label: 'feature/dark is back', check: r => messages(r, 'feature/dark')[0] === 'Try a dark theme' }],
    },
    {
      title: 'Boss check · 11:45 · Wrong and public',
      text: 'A teammate pushed "Delete old posts", and now the first post is missing on the live site. Pull it, undo that commit without changing the public history, and push.',
      hint: 'Your own commit and theirs have to come together first: git pull --rebase. For the undo, think about which command adds a commit instead of removing one.',
      event: after(teammate('main', 'Delete old posts', { 'index.html': ['<h1>Blog</h1>', '<p>No old posts here</p>'], 'archive.txt': ['empty'] })),
      cmd: 'git pull --rebase\ngit log --oneline\ngit revert --no-edit <hash of "Delete old posts">\ngit push',
      tests: [
        { id: 'public', label: 'on GitHub, index.html is as it was, and archive.txt is gone', check: r => hubLog(r).length > 3 && !hubFile(r, 'main', 'index.html').includes('No old posts') && hubFile(r, 'main', 'archive.txt') === null },
        { id: 'public-history', label: 'the wrong commit is still in the history', check: r => hubLog(r).length > 3 && hubLog(r).some(c => c.msg === 'Delete old posts') },
        { id: 'public-third', label: 'your third post is online too', check: r => hubFile(r, 'main', 'posts.txt')?.includes('Third post') },
      ],
    },
  ],
}

const teamwork = {
  id: 'git-teamwork',
  track: 'git',
  title: '30 · Team day',
  type: 'terminal',
  heading: 'Mission 30 · Your first day in the team',
  blurb: 'An issue, a branch, a pull request, a review and a conflict: a normal working day, with teammates who really push things while you work.',
  files: {},
  repo: () => scenario('git init', save('Start the shop', { 'index.html': ['<h1>Shop</h1>'], 'cart.js': ['export const total = (items) => {', '  return 0;', '};'] }), published(), 'gh auth login',
    issue(7, 'The cart always shows 0', 'Add up the prices of the items. An empty cart should show 0.', { labels: ['bug'] }), onSite(s => { s.protected = ['main']; s.needsReview = true })),
  steps: [
    {
      title: 'Take an issue',
      text: 'Look at the open issues and read number 7. Assign it to yourself, and make a branch named fix/cart-total.',
      hint: 'gh issue list, gh issue view and gh issue edit with --add-assignee @me. The branch is normal Git.',
      cmd: 'gh issue list\ngh issue view 7\ngh issue edit 7 --add-assignee @me\ngit switch -c fix/cart-total',
      tests: [
        { id: 'taken', label: 'issue 7 is yours', check: r => hub(r).issues.find(i => i.n === 7).assignee === 'you' },
        { id: 'taken-branch', label: 'you are on fix/cart-total', check: r => r.head === 'fix/cart-total' },
      ],
    },
    {
      title: 'Open the pull request',
      text: 'In cart.js, replace "return 0;" with a line that adds up the prices, such as: return items.reduce((sum, item) => sum + item.price, 0); Commit, push, and open a pull request that closes the issue.',
      hint: 'nano cart.js opens the file. In the --body of gh pr create, write "Closes #7".',
      cmd: 'nano cart.js\n# in the editor: return items.reduce((sum, item) => sum + item.price, 0);\ngit commit -am "Add up the prices in the cart"\ngit push -u origin fix/cart-total\ngh pr create --title "Add up the prices in the cart" --body "Closes #7"',
      edits: [(text) => text.replace('return 0;', 'return items.reduce((sum, item) => sum + item.price, 0);')],
      tests: [
        { id: 'opened', label: 'your pull request is open', check: r => mine(r)?.state === 'open' },
        { id: 'opened-code', label: 'it adds up item.price', check: r => /item\w*\.price|price/.test(hubFile(r, 'fix/cart-total', 'cart.js') ?? '') },
        { id: 'opened-closes', label: 'it will close issue 7', check: r => /(close[sd]?|fix(es|ed)?|resolve[sd]?) #7\b/i.test(`${mine(r)?.title} ${mine(r)?.body}`) },
      ],
    },
    {
      title: 'Maya has a request',
      text: 'Maya has reviewed your pull request. Read it with gh pr view, do what they ask for, and push it as a new commit to the same branch.',
      hint: 'A second pull request is not needed. New commits on the branch appear in the open one. nano cart.test.js makes a new file.',
      event: after(onSite(s => { s.prs.find(p => p.author === 'you').reviews.push({ by: 'maya', kind: 'request-changes', text: 'This works, thank you! Please add a file cart.test.js with a check for the empty cart, so that it stays that way.' }) })),
      cmd: 'gh pr view\nnano cart.test.js\n# in the editor: assert.equal(total([]), 0);\ngit add cart.test.js\ngit commit -m "Test the empty cart"\ngit push',
      edits: [() => 'import assert from "node:assert";\nimport { total } from "./cart.js";\n\nassert.equal(total([]), 0);\n'],
      tests: [
        { id: 'answered', label: 'cart.test.js on GitHub checks total([])', check: r => /total\(\[\]\)/.test(hubFile(r, 'fix/cart-total', 'cart.test.js') ?? '') },
        { id: 'answered-commit', label: 'it is a new commit in the same pull request', check: r => hubLog(r, 'fix/cart-total').length === 3 && hub(r).prs.length === 1 },
      ],
    },
    {
      title: 'Main got in the way',
      text: 'Maya approved it. But in the meantime, Tom changed the same line in cart.js on main. Bring origin/main into your branch, solve the conflict so that the prices are added up AND rounded with Math.round, and push.',
      hint: 'git fetch, then git merge origin/main. Tom rounds the result, and you add up the prices: put your sum inside Math.round( ).',
      event: after(onSite(s => { s.prs.find(p => p.author === 'you').reviews.push({ by: 'maya', kind: 'approve', text: 'Great!' }) }), teammate('main', 'Round the total', { 'cart.js': ['export const total = (items) => {', '  return Math.round(0);', '};'] }, { author: 'Tom' })),
      cmd: 'git fetch\ngit merge origin/main\nnano cart.js\n# in the editor: return Math.round(items.reduce((sum, item) => sum + item.price, 0));\ngit add cart.js\ngit commit -m "Merge main, keep the rounding"\ngit push',
      edits: [() => 'export const total = (items) => {\n  return Math.round(items.reduce((sum, item) => sum + item.price, 0));\n};\n'],
      tests: [
        { id: 'both', label: 'the branch on GitHub adds up and rounds, without markers', check: r => { const t = hubFile(r, 'fix/cart-total', 'cart.js'); return /Math\.round\([^]*price/.test(t ?? '') && noMarkers(t) } },
        { id: 'both-main', label: 'it contains the newest main', check: r => hubLog(r, 'fix/cart-total').some(c => c.msg === 'Round the total') },
      ],
    },
    {
      title: 'Boss check: done, and the next one',
      text: 'Squash and merge your pull request, and delete the branch. Then return the favor: approve Maya’s pull request, which fixes the title.',
      hint: 'gh pr merge has options for both. gh pr list shows the number of the other one. Look at its diff before you approve.',
      event: after(teammate('fix/title', 'Use the full name of the shop', { 'index.html': ['<h1>Corner Shop</h1>'] }), pull(20, 'Use the full name of the shop', 'fix/title')),
      cmd: 'gh pr merge --squash --delete-branch\ngit log --oneline\ngh pr list\ngh pr diff 20\ngh pr review 20 --approve',
      tests: [
        { id: 'shipped', label: 'your pull request is merged, and issue 7 is closed', check: r => mine(r)?.state === 'merged' && hub(r).issues.find(i => i.n === 7).state === 'closed' },
        { id: 'shipped-clean', label: 'the branch is gone, and you are on an up-to-date main', check: r => r.head === 'main' && !r.branches['fix/cart-total'] && !hub(r).branches['fix/cart-total'] && r.branches.main === hub(r).branches.main },
        { id: 'shipped-review', label: 'you approved Maya’s pull request', check: r => { const p = hubPull(r, 20); return !!p && approved(p) } },
      ],
    },
  ],
}
const mine = (r) => hub(r).prs.find(p => p.author === 'you')

const detective = {
  id: 'git-detective',
  track: 'git',
  title: '31 · Detective',
  type: 'terminal',
  heading: 'Mission 31 · Who changed the discount?',
  blurb: 'A customer paid too little. The history knows when, who and why. Find the commit, repair main, and bring the fix to the version that customers use.',
  files: {},
  repo: () => scenario('git init', save('Start the shop', { 'price.js': ['export const DISCOUNT = 10;', 'export const TAX = 20;'], 'pages.txt': ['home'] }, 'Priya'), 'git tag v1.0.0', 'git branch release/1.0',
    save('Add the about page', { 'pages.txt': ['home', 'about'] }, 'Tom'), save('Prepare the spring sale', { 'price.js': ['export const DISCOUNT = 10;', 'export const TAX = 20;', 'export const SALE = true;'] }, 'Priya'),
    save('Tidy up', { 'price.js': ['export const DISCOUNT = 100;', 'export const TAX = 20;', 'export const SALE = true;'] }, 'Tom'), save('Add the contact page', { 'pages.txt': ['home', 'about', 'contact'] }, 'Maya'),
    save('Add the blog', { 'pages.txt': ['home', 'about', 'contact', 'blog'] }, 'Priya'), (r) => { r.scripts = { test: { file: 'price.js', includes: 'DISCOUNT = 10;', name: 'the discount is 10' } } }),
  steps: [
    {
      title: 'Is it really broken?',
      text: 'Run npm test and look at price.js. Then check that version v1.0.0 was right: show the file as it was there, without switching to it. Mark today’s state with the tag investigate, so that you can find it again.',
      hint: 'git show can print one file of an old version. Write the version, a colon and the name of the file.',
      cmd: 'npm test\ncat price.js\ngit show v1.0.0:price.js\ngit tag investigate',
      tests: [{ id: 'marked', label: 'the tag investigate is on the newest commit', check: r => !!r.tags.investigate && commitOf(r, 'investigate').msg === 'Add the blog' }],
    },
    {
      title: 'Find the line',
      text: 'Which commit changed the discount to 100? Use git blame, or search the history for the text. Give the guilty commit the tag guilty.',
      hint: 'git blame price.js shows a hash next to each line. git log -S "100" --oneline finds the commit as well. git tag takes a hash after the name.',
      cmd: 'git blame price.js\ngit log -S "DISCOUNT = 100" --oneline\ngit show <hash of "Tidy up">\ngit tag guilty <hash of "Tidy up">',
      tests: [{ id: 'guilty', label: 'the tag guilty is on the right commit', check: r => !!r.tags.guilty && commitOf(r, 'guilty').msg === 'Tidy up' }],
    },
    {
      title: 'Prove it with bisect',
      text: 'Imagine that you did not know the line. Find the commit again, now with git bisect: today is bad, v1.0.0 is good. Run npm test at each stop. End the search, and you should be on main again.',
      hint: 'git bisect start, then bad and good with v1.0.0. At each stop: npm test, then git bisect good or git bisect bad. git bisect reset ends it.',
      cmd: 'git bisect start\ngit bisect bad\ngit bisect good v1.0.0\nnpm test\ngit bisect bad\nnpm test\ngit bisect good\nnpm test\ngit bisect good\ngit bisect reset',
      tests: [
        { id: 'bisected', label: 'you searched with git bisect', check: r => (r.typed ?? []).filter(l => /^git bisect (good|bad)/.test(l)).length >= 3 },
        { id: 'bisected-end', label: 'the search has ended, and you are on main', check: r => !r.bisect && r.head === 'main' && (r.typed ?? []).some(l => /^git bisect reset/.test(l)) },
      ],
    },
    {
      title: 'Repair main',
      text: 'Undo the guilty commit with a new commit. The sale from Priya and all pages must stay.',
      hint: 'You have a tag on the commit now, and a tag works everywhere a hash does.',
      cmd: 'git revert --no-edit guilty\nnpm test',
      tests: [
        { id: 'repaired', label: 'the discount on main is 10, and the sale is still there', check: r => /DISCOUNT = 10;/.test(fileAt(r, 'main', 'price.js') ?? '') && fileAt(r, 'main', 'price.js').includes('SALE') },
        { id: 'repaired-history', label: 'it is a new commit, and nothing was removed', check: r => messages(r, 'main').length === 7 && messages(r, 'main').includes('Tidy up') },
      ],
    },
    {
      title: 'Boss check: help the old version',
      text: 'Customers on version 1.0 need one thing from main: the contact page. The branch release/1.0 must get ONLY the commit "Add the contact page", with the about page left out. There will be a conflict in pages.txt: the result should be home and contact. Tag it as v1.0.1.',
      hint: 'Switch to release/1.0 and use git cherry-pick. After you repaired pages.txt: git add, then git cherry-pick --continue.',
      cmd: 'git switch release/1.0\ngit cherry-pick <hash of "Add the contact page">\nnano pages.txt\n# in the editor: keep only home and contact\ngit add pages.txt\ngit cherry-pick --continue\ngit tag -a v1.0.1 -m "Add the contact page"',
      edits: [() => 'home\ncontact\n'],
      tests: [
        { id: 'patched', label: 'release/1.0 has home and contact, and nothing else', check: r => fileAt(r, 'release/1.0', 'pages.txt')?.trim() === 'home\ncontact' },
        { id: 'patched-one', label: 'it is one commit after v1.0.0', check: r => !r.op && messages(r, 'release/1.0').join('|') === 'Add the contact page|Start the shop' },
        { id: 'patched-tag', label: 'v1.0.1 marks it', check: r => !!r.tags['v1.0.1'] && r.tags['v1.0.1'].hash === r.branches['release/1.0'] },
      ],
    },
  ],
}

export const gitMissions = [conflicts, cleanup, rescue, teamwork, detective]
