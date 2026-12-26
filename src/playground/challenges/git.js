// Short Git tasks for the practice terminal. `repo` builds the starting repository, `cmd` is one
// way to solve the task, and `edits` is what the tests type when a command in `cmd` opens the
// editor. npm test plays every `cmd` and checks that the task is not solved before it starts.
import { isClean, resolve } from '../git/core.js'
import { commitOf, fileAt, hubFile, hubLog, inHead, log, messages, published, save, scenario, teammate } from '../git/scenario.js'

const files = (changes) => (r) => { Object.assign(r.files, changes) }
const clean = (r) => !r.op && isClean(r)
const noMarkers = (text) => !!text && !/^(<<<<<<<|=======|>>>>>>>)/m.test(text)
// the files that a commit changed
const changed = (r, commit) => {
  const before = r.commits[commit.parents[0]]?.tree ?? {}
  return [...new Set([...Object.keys(before), ...Object.keys(commit.tree)])].filter(f => before[f] !== commit.tree[f]).sort().join()
}

export default [
  {
    id: 'ignore', level: 1, title: 'Keep the secret out', lesson: 'git/gitignore',
    blurb: 'Commit a project without its password file and its packages.',
    repo: () => scenario('git init', files({
      'app.js': 'console.log("Hello");\n', 'package.json': '{ "name": "app" }\n', '.env': 'API_KEY=do-not-share\n', 'node_modules/left-pad/index.js': 'module.exports = 1;\n',
    })),
    text: 'This project has no commits yet. Commit app.js and package.json, but make sure that .env and the folder node_modules can never slip in, not even with git add . later on. Your ignore rules belong in the commit too.',
    hint: 'Git reads a file with a special name to learn what it should leave alone. Write one name on each line. You can make it with echo and >, add a second line with >>, or open it with nano. git status shows whether it works, before you add anything.',
    cmd: 'echo ".env" > .gitignore\necho "node_modules/" >> .gitignore\ngit status\ngit add .\ngit commit -m "Start the app"',
    tests: [
      { id: 'in', label: 'app.js, package.json and .gitignore are committed', check: r => ['app.js', 'package.json', '.gitignore'].every(f => inHead(r, f) !== null) },
      { id: 'out', label: 'the history has no .env and no node_modules', check: r => log(r).length > 0 && log(r).every(c => !Object.keys(c.tree).some(f => f === '.env' || f.startsWith('node_modules/'))) },
      { id: 'quiet', label: 'both are still in your folder, and git status is clean', check: r => '.env' in r.files && Object.keys(r.files).some(f => f.startsWith('node_modules/')) && log(r).length > 0 && clean(r) },
    ],
  },
  {
    id: 'two-commits', level: 1, title: 'One change, one commit', lesson: 'git/good-commits',
    blurb: 'Two unrelated changes are waiting. Give each its own commit.',
    repo: () => scenario('git init', save('Start the shop', { 'cart.js': 'const total = 0;', 'header.css': 'h1 { color: black; }' }),
      files({ 'cart.js': 'const total = sum(items);\n', 'header.css': 'h1 { color: teal; }\n' })),
    text: 'You fixed the cart and also changed the color of the header. Commit cart.js first and header.css after it, in two separate commits.',
    hint: 'git add takes the name of a file. A commit only contains what you added, so add and commit once for each file.',
    cmd: 'git status\ngit add cart.js\ngit commit -m "Add up the items in the cart"\ngit add header.css\ngit commit -m "Make the header teal"',
    tests: [
      { id: 'count', label: 'there are two new commits', check: r => log(r).length === 3 },
      { id: 'cart', label: 'the first one changes only cart.js', check: r => log(r).length === 3 && changed(r, log(r)[1]) === 'cart.js' },
      { id: 'header', label: 'the second one changes only header.css', check: r => log(r).length === 3 && changed(r, log(r)[0]) === 'header.css' },
    ],
  },
  {
    id: 'amend', level: 1, title: 'Repair the last commit', lesson: 'git/undo',
    blurb: 'A typo in the message and a forgotten file, one minute after committing.',
    repo: () => scenario('git init', save('Start the page', { 'index.html': '<h1>Hi</h1>' }), save('Add the contcat page', { 'contact.html': '<h1>Contact</h1>' }),
      files({ 'contact.css': 'h1 { color: teal; }\n' })),
    text: 'You just committed "Add the contcat page", with a typo, and you forgot contact.css. Nobody has seen it yet. Repair that commit: the message should be "Add the contact page", and it should contain both files. There must be no third commit.',
    hint: 'Add the forgotten file first. Then commit again, with the option that replaces the last commit instead of making a new one.',
    cmd: 'git add contact.css\ngit commit --amend -m "Add the contact page"',
    tests: [
      { id: 'message', label: 'the last message is "Add the contact page"', check: r => messages(r)[0]?.trim() === 'Add the contact page' },
      { id: 'both', label: 'that commit has contact.html and contact.css', check: r => changed(r, log(r)[0]) === 'contact.css,contact.html' },
      { id: 'two', label: 'there are still two commits, and nothing is left over', check: r => log(r).length === 2 && !('contact.css' in r.files && inHead(r, 'contact.css') === null) },
    ],
  },
  {
    id: 'revert', level: 2, title: 'Take back a published commit', lesson: 'git/undo',
    blurb: 'A bad commit is already on GitHub. Undo it without rewriting history.',
    repo: () => scenario('git init', save('Start the shop', { 'price.txt': '20', 'about.txt': 'We sell tea' }), save('Give everything away', { 'price.txt': '0' }),
      save('Add the opening hours', { 'about.txt': ['We sell tea', 'Open 9 to 5'] }), published()),
    text: 'The commit "Give everything away" set the price to 0, and it is already on GitHub. Your team has pulled it, so the history must stay as it is. Undo only that commit, keep the opening hours, and push.',
    hint: 'Look up the hash with git log --oneline. One command makes a new commit that does the opposite of an old one. If an editor opens for the message, save it as it is.',
    cmd: 'git log --oneline\ngit revert --no-edit <hash of "Give everything away">\ngit push',
    tests: [
      { id: 'price', label: 'the price on GitHub is 20 again', check: r => hubFile(r, 'main', 'price.txt')?.trim() === '20' },
      { id: 'hours', label: 'the opening hours are still there', check: r => !!hubFile(r, 'main', 'about.txt')?.includes('Open 9 to 5') && hubLog(r).length > 3 },
      { id: 'history', label: 'it is one new commit, and the old ones are still there', check: r => hubLog(r).length === 4 && hubLog(r).some(c => c.msg === 'Give everything away') },
    ],
  },
  {
    id: 'wrong-branch', level: 2, title: 'Oops, that was main', lesson: 'git/reset-explained',
    blurb: 'You committed to main by mistake. Move the commit to its own branch.',
    repo: () => scenario('git init', save('Start the site', { 'index.html': '<h1>Site</h1>' }), published(), save('Add the banner', { 'banner.html': '<p>Sale!</p>' })),
    text: 'You wanted to commit "Add the banner" to a branch, but it went to main. You have not pushed it. Put it on a new branch named feature/banner, and set main back to where origin/main is.',
    hint: 'A branch is only a label on a commit. So first put a new label on the commit you have now. Then main can move back one step, together with its files, and nothing is lost.',
    cmd: 'git branch feature/banner\ngit reset --hard origin/main\ngit switch feature/banner',
    tests: [
      { id: 'branch', label: 'feature/banner ends with "Add the banner"', check: r => !!r.branches['feature/banner'] && messages(r, 'feature/banner').join('|') === 'Add the banner|Start the site' },
      { id: 'main', label: 'main is the same as origin/main again', check: r => messages(r, 'main').join('|') === 'Start the site' && resolve(r, 'main') === resolve(r, 'origin/main') },
      { id: 'tidy', label: 'git status is clean', check: r => !!r.branches['feature/banner'] && clean(r) },
    ],
  },
  {
    id: 'stash', level: 2, title: 'An urgent fix in between', lesson: 'git/stash',
    blurb: 'Put half-finished work aside, fix main, and carry on.',
    repo: () => scenario('git init', save('Start the shop', { 'phone.txt': '555-0100', 'search.js': '// search' }), 'git switch -c feature/search', files({ 'search.js': '// search\nfind(\n' })),
    text: 'You are in the middle of search.js on feature/search, and it is too broken to commit. Then a customer reports that the phone number is wrong. Put your work aside, commit the right number, 555-0199, to phone.txt on main, and come back to where you were.',
    hint: 'Git has a shelf for unfinished work. Put your changes there, switch to main and fix the file, for example with echo and >. Back on your branch, take the work from the shelf again.',
    cmd: 'git stash\ngit switch main\necho "555-0199" > phone.txt\ngit commit -am "Correct the phone number"\ngit switch feature/search\ngit stash pop',
    tests: [
      { id: 'fixed', label: 'main has the new number, in one commit', check: r => fileAt(r, 'main', 'phone.txt')?.trim() === '555-0199' && log(r, 'main').length === 2 },
      { id: 'apart', label: 'the unfinished search is not in any commit', check: r => log(r, 'main').length === 2 && Object.values(r.branches).every(h => !r.commits[h].tree['search.js'].includes('find(')) },
      { id: 'back', label: 'you are on feature/search with your unfinished work', check: r => r.head === 'feature/search' && r.files['search.js'].includes('find(') && log(r, 'main').length === 2 },
    ],
  },
  {
    id: 'conflict', level: 2, title: 'Both of you were right', lesson: 'git/merging',
    blurb: 'Merge a branch and solve the conflict so that both changes survive.',
    repo: () => scenario('git init', save('Plan the party', { 'party.txt': ['Party on Friday', 'Bring snacks'] }), 'git switch -c time', save('Add the time', { 'party.txt': ['Party on Friday at 7', 'Bring snacks'] }),
      'git switch main', save('Move it to Saturday', { 'party.txt': ['Party on Saturday', 'Bring snacks'] })),
    text: 'On main, the party moved to Saturday. On the branch time, someone added "at 7". Merge time into main. The first line should become "Party on Saturday at 7".',
    hint: 'The merge stops because both sides changed the same line. Open the file with nano party.txt, write the line you want, and delete the lines with <<<, === and >>>. Then add the file and commit.',
    cmd: 'git merge time\nnano party.txt\n# in the editor: keep one line, "Party on Saturday at 7", and delete the markers\ngit add party.txt\ngit commit -m "Merge the time"',
    edits: [() => 'Party on Saturday at 7\nBring snacks\n'],
    tests: [
      { id: 'line', label: 'main says "Party on Saturday at 7"', check: r => /^Party on Saturday at 7$/m.test(fileAt(r, 'main', 'party.txt') ?? '') },
      { id: 'rest', label: 'no markers are left, and the snacks are still there', check: r => !r.op && log(r, 'main').length > 2 && noMarkers(fileAt(r, 'main', 'party.txt')) && fileAt(r, 'main', 'party.txt').includes('Bring snacks') },
      { id: 'merged', label: 'the merge is finished', check: r => clean(r) && commitOf(r, 'main').parents.length === 2 },
    ],
  },
  {
    id: 'rejected', level: 2, title: 'Push rejected', lesson: 'git/fetch-vs-pull',
    blurb: 'Someone pushed before you. Add your commit on top of theirs.',
    repo: () => scenario('git init', save('Start the list', { 'tea.txt': 'Green tea' }), published(), save('Add coffee', { 'coffee.txt': 'Espresso' }), teammate('main', 'Add juice', { 'juice.txt': 'Apple juice' })),
    text: 'Try to push your commit "Add coffee". GitHub refuses, because Maya pushed something in the meantime. Bring in Maya’s commit, place yours on top of it without a merge commit, and push again. Do not force anything.',
    hint: 'The message tells you that your copy is behind. git pull can put your own commits on top of the new ones instead of merging, if you give it the right option.',
    cmd: 'git push\ngit pull --rebase\ngit log --oneline --graph\ngit push',
    tests: [
      { id: 'both', label: 'GitHub has the coffee and the juice', check: r => !!hubFile(r, 'main', 'coffee.txt') && !!hubFile(r, 'main', 'juice.txt') },
      { id: 'line', label: 'your commit sits on top, with no merge commit', check: r => hubLog(r).map(c => c.msg).join('|') === 'Add coffee|Add juice|Start the list' },
    ],
  },
  {
    id: 'squash', level: 3, title: 'Three commits, one story', lesson: 'git/interactive-rebase',
    blurb: 'Turn "wip" and "fix again" into one commit that you can be proud of.',
    repo: () => scenario('git init', save('Start the site', { 'index.html': '<h1>Site</h1>' }), published(), 'git switch -c feature/form', save('wip', { 'form.html': '<form>' }),
      save('fix', { 'form.html': ['<form>', '<input>'] }), save('fix again', { 'form.html': ['<form>', '<input>', '</form>'] })),
    text: 'Your branch feature/form has three messy commits. Before you open a pull request, turn them into a single commit with the message "Add the sign-up form". The finished form.html must stay exactly as it is.',
    hint: 'There are two good ways. An interactive rebase onto main lets you squash the second and third commit into the first. Or move the branch back to main while keeping your files, and commit once.',
    cmd: 'git reset --soft main\ngit commit -m "Add the sign-up form"',
    tests: [
      { id: 'one', label: 'the branch has one commit on top of main', check: r => log(r, 'feature/form').length === 2 && log(r, 'main').length === 1 },
      { id: 'message', label: 'its message is "Add the sign-up form"', check: r => messages(r, 'feature/form')[0].trim() === 'Add the sign-up form' },
      { id: 'same', label: 'form.html is complete, and nothing is left over', check: r => log(r, 'feature/form').length === 2 && fileAt(r, 'feature/form', 'form.html') === '<form>\n<input>\n</form>\n' && clean(r) },
    ],
  },
  {
    id: 'lost-branch', level: 3, title: 'Bring back a deleted branch', lesson: 'git/reflog',
    blurb: 'The branch is gone, and it was never pushed. Its commits are not.',
    repo: () => scenario('git init', save('Start the game', { 'game.js': 'start();' }), 'git switch -c feature/levels', save('Add level one', { 'levels.js': 'one();' }), save('Add level two', { 'levels.js': ['one();', 'two();'] }),
      'git switch main', 'git branch -D feature/levels'),
    text: 'Someone deleted feature/levels by force, and it was never merged or pushed. Bring the branch back under the same name, with both of its commits.',
    hint: 'Git keeps a diary of every place HEAD has been. Find the last commit of the branch in it, and make a new branch that starts at that hash.',
    cmd: 'git reflog\ngit branch feature/levels <lost "Add level two">',
    tests: [
      { id: 'back', label: 'feature/levels exists again', check: r => !!r.branches['feature/levels'] },
      { id: 'commits', label: 'it has both levels', check: r => !!r.branches['feature/levels'] && messages(r, 'feature/levels').join('|') === 'Add level two|Add level one|Start the game' },
      { id: 'main', label: 'main has not changed', check: r => !!r.branches['feature/levels'] && messages(r, 'main').join('|') === 'Start the game' },
    ],
  },
]
