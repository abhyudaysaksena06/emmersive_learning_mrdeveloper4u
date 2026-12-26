// Git lessons: issues, pull requests, reviews, merge styles, rules, open source.
import { approved, home, hub, hubFile, hubLog, hubPull, issue, log, onSite, published, pull, save, scenario, teammate } from '../../playground/git/scenario.js'

const signedIn = 'gh auth login'
const noMarkers = (text) => !!text && !/^(<<<<<<<|=======|>>>>>>>)/m.test(text)

export const issues = {
  id: 'issues',
  title: 'Issues: plan the work before the code',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'An issue is a note about work to be done: a bug, an idea, a question. It has a number, a discussion and a state, open or closed. In most teams, all work starts with one, so that everybody knows who does what, and why.' },
    { t: 'h', text: 'A bug report that gets fixed' },
    { t: 'p', text: '"The cart is broken" cannot be fixed. The person who reads your issue was not there when it happened, so give them what they need to see it with their own eyes.' },
    { t: 'code', lang: 'markdown', code: `### Discount is applied twice

**Steps**
1. Add any product to the cart
2. Enter the code SPRING
3. Go to the checkout

**Expected:** 10% off
**What happens:** 20% off

Chrome 143, Android. It does not happen in Firefox.`, explain: [
      '### Discount is applied twice — a title that says what is wrong, not "Bug" or "Help"',
      'Steps — numbered, starting from an empty page. If you can repeat it, so can they',
      'Expected / What happens — the difference between the two is the bug',
      'Chrome 143, Android — where you saw it, and where you did not',
    ]},
    { t: 'h', text: 'Split big work' },
    { t: 'p', text: '"Build the shop" is not an issue, it is a year. A good issue can be finished in a day or two and has a clear end. Write that end as a checklist: "The list shows the price", "It works at 360 pixels". Then everybody agrees on what done means.' },
    { t: 'h', text: 'Labels, people and boards' },
    { t: 'list', items: [
      'Labels group issues: bug, documentation, good first issue',
      'Assign an issue to yourself before you start, so that two people do not do the same work',
      'A milestone collects the issues of one release',
      'GitHub Projects shows issues as cards on a board: to do, in progress, done',
    ]},
    { t: 'h', text: 'Link it to the code' },
    { t: 'p', text: 'Write #12 in any commit, issue or pull request, and GitHub turns it into a link. In the description of a pull request, "Closes #12" closes the issue at the moment the pull request is merged into the main branch. Months later, anyone can get from a line of code to the commit, to the pull request, and to the reason.' },
    { t: 'code', lang: 'bash', code: `gh issue list
gh issue view 12
gh issue create --title "Discount is applied twice" --label bug --body "..."
gh issue edit 12 --add-assignee @me` },
    { t: 'tip', text: 'Before you open an issue, search the closed ones too. Your question may have an answer already.' },
  ],
  exercise: {
    task: 'Look at the open issues of this project. Give yourself the one that is labelled "good first issue". Then report a new bug: the page has no title in the browser tab. Use the label bug, a title of at least 15 characters, and a body that contains the words Steps and Expected.',
    hint: 'gh issue list shows the numbers. gh issue edit <number> --add-assignee @me. For the new one: gh issue create --title "…" --label bug --body "…".',
    solution: `gh issue list
gh issue view 3
gh issue edit 3 --add-assignee @me
gh issue create --title "Browser tab shows no page title" --label bug --body "Steps: open the home page and look at the tab. Expected: the name of the shop. What happens: it shows the address."
gh issue list`,
    sim: () => scenario('git init', save('Start the shop', { 'index.html': '<h1>Shop</h1>' }), published(), signedIn, issue(2, 'Rewrite everything in a new framework', 'One day, maybe.', { labels: ['idea'] }), issue(3, 'Add a phone number to the footer', 'Customers ask for it. The number is 555 0100.', { labels: ['good first issue'] })),
    tests: [
      { id: 'issues-1', label: 'issue 3 is assigned to you', check: r => hub(r).issues.find(i => i.n === 3)?.assignee === 'you' },
      { id: 'issues-2', label: 'your bug report has a clear title and the label bug', check: r => mine(r).some(i => i.title.length >= 15 && i.labels.includes('bug')) },
      { id: 'issues-3', label: 'it gives the steps and what you expected', check: r => mine(r).some(i => /steps/i.test(i.body) && /expected/i.test(i.body)) },
    ],
  },
}
const mine = (r) => hub(r).issues.filter(i => i.author === 'you')

export const pullRequests = {
  id: 'pull-requests',
  title: 'Pull requests & team workflow',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'A pull request (PR) says "here is my branch — please review it and merge it into main". It is where code review, discussion, and automated tests happen. This is THE core workflow of professional teams.' },
    { t: 'list', items: [
      '1. Branch: git switch -c feature/thing',
      '2. Commit your work in small, described steps',
      '3. Push the branch: git push -u origin feature/thing',
      '4. Open a PR on GitHub, describe WHAT and WHY',
      '5. Address review comments with new commits',
      '6. Merge, delete the branch, pull main locally',
    ]},
    { t: 'h', text: 'Open it' },
    { t: 'p', text: 'After a push, GitHub shows a "Compare & pull request" button. From the terminal, it is one command:' },
    { t: 'code', lang: 'bash', code: `gh pr create --title "Show the phone number in the footer" --body "Customers could not find it. Closes #3"
gh pr view --web      # open it in the browser` },
    { t: 'h', text: 'A description that helps' },
    { t: 'code', lang: 'markdown', code: `Customers kept asking for our phone number, so the footer now shows it.

- The number is a link, so phones can call it
- I moved the opening hours below it, because they belong together

**How to check:** open any page and scroll to the bottom.

Closes #3

(screenshot before and after)` },
    { t: 'p', text: 'Say why, point at the parts where you are not sure, and add a picture for anything that is visible. Then read your own diff in the "Files changed" tab before you ask anybody. You will find something nearly every time.' },
    { t: 'h', text: 'Keep it small' },
    { t: 'p', text: 'A change of 100 lines gets a careful review today. A change of 2,000 lines gets "looks good to me" next week. If yours is growing, merge a first useful part. If it is not finished but you want early advice, open it as a draft.' },
    { t: 'h', text: 'A PR is a branch, not a snapshot' },
    { t: 'p', text: 'New commits that you push to the branch appear in the open pull request by themselves. You never need a second one to answer a review.' },
    { t: 'tip', text: 'Fork + PR is how you contribute to open source: fork the repo to your account, clone your fork, branch, push, then open a PR against the original.' },
  ],
  exercise: {
    task: 'Solve issue 3: add the phone number 555 0100 to footer.html on a branch, push it, and open a pull request that will close the issue. Look at it with gh pr view, then squash and merge it and delete the branch. At the end you should be on an up-to-date main.',
    hint: 'Put "Closes #3" in the --body. gh pr merge --squash --delete-branch does the last part, and brings your main up to date too.',
    solution: `gh issue view 3
git switch -c feature/footer-phone
echo "<p>Call us: 555 0100</p>" >> footer.html
git commit -am "Show the phone number in the footer"
git push -u origin feature/footer-phone
gh pr create --title "Show the phone number in the footer" --body "Customers ask for it. Closes #3"
gh pr view
gh pr merge --squash --delete-branch
git log --oneline`,
    sim: () => scenario('git init', save('Start the shop', { 'index.html': '<h1>Shop</h1>', 'footer.html': '<p>Open 9 to 5</p>' }), published(), signedIn, issue(3, 'Add a phone number to the footer', 'Customers ask for it. The number is 555 0100.')),
    tests: [
      { id: 'pull-requests-1', label: 'a pull request of yours is merged', check: r => hub(r).prs.some(p => p.author === 'you' && p.state === 'merged') },
      { id: 'pull-requests-2', label: 'main on GitHub shows the phone number, and still the opening hours', check: r => /555 0100/.test(hubFile(r, 'main', 'footer.html') ?? '') && hubFile(r, 'main', 'footer.html').includes('9 to 5') },
      { id: 'pull-requests-3', label: 'merging it closed issue 3', check: r => hub(r).issues.find(i => i.n === 3)?.state === 'closed' && hub(r).prs.some(p => p.state === 'merged') },
      { id: 'pull-requests-4', label: 'the branch is deleted, and your main is up to date', check: r => Object.keys(hub(r).branches).join() === 'main' && r.head === 'main' && r.branches.main === hub(r).branches.main && hubLog(r).length === 2 },
    ],
  },
}

export const codeReview = {
  id: 'code-review',
  title: 'Reviewing code, and being reviewed',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'In a job you will read more code than you write. A review finds bugs, but it does more than that: it spreads knowledge, so that no part of the project is understood by only one person. As a beginner you can and should review too. "I do not understand this line" is a useful comment.' },
    { t: 'h', text: 'How to review' },
    { t: 'list', items: [
      '1. Read the description and the issue. What should this change do?',
      '2. Run it. gh pr checkout 7 puts the branch on your computer',
      '3. Read the diff, big things first: does it solve the problem, and is it in the right place?',
      '4. Then the details: edge cases, names, errors, tests, accessibility',
      '5. Finish with a decision: approve, comment, or request changes',
    ]},
    { t: 'code', lang: 'bash', code: `gh pr list
gh pr view 7
gh pr diff 7
gh pr checkout 7

gh pr review 7 --approve
gh pr review 7 --request-changes --body "The total is wrong for an empty cart."` },
    { t: 'h', text: 'Comments that help' },
    { t: 'p', text: 'Talk about the code, not the person. Say what the problem is and suggest a way out. Mark small wishes as "nit", which means that the author may ignore them.' },
    { t: 'code', lang: 'text', code: `✗ This is wrong.
✓ With an empty cart, items[0] is undefined, so this line throws.
  Could we return 0 early?

✗ Why did you do it like this??
✓ I expected this in cart.js, next to the other price rules.
  Is there a reason to keep it here?

✓ nit: "isOpen" would read a little better than "open".
✓ Nice, I did not know that toSorted exists!` },
    { t: 'p', text: 'On GitHub, a comment on a line can contain a suggestion. The author accepts it with one click, and it becomes a commit.' },
    { t: 'h', text: 'When you are the author' },
    { t: 'list', items: [
      'The comments are about the code. Everybody gets them, also people with twenty years of experience',
      'Answer every comment: "Done", or a reason why you see it differently. Then it is a conversation',
      'Push the fixes as new commits, so that the reviewer sees what is new. You can squash at the end',
      'Do you not understand a comment? Ask. A short call often solves what ten messages do not',
    ]},
    { t: 'tip', text: 'Review within a day. A pull request that waits for a week collects conflicts, and its author has long forgotten why they wrote it.' },
  ],
  exercise: {
    task: 'Two pull requests are waiting for you. Number 7 has a bug: check it out and look closely at total in cart.js. Request changes, and mention the word "empty" in your comment. Number 8 is fine: approve it.',
    hint: 'gh pr diff 7 shows the change. What does items[0].price do when there are no items? You need --request-changes with --body for one, and --approve for the other.',
    solution: `gh pr list
gh pr diff 7
gh pr checkout 7
cat cart.js
gh pr review 7 --request-changes --body "With an empty cart, items[0] is undefined and this throws. Could we return 0 first?"
gh pr diff 8
gh pr review 8 --approve`,
    sim: () => scenario('git init', save('Start the shop', { 'cart.js': ['export function total(items) {', '  return 0;', '}'], 'README.md': '# Shp' }), published(), signedIn,
      teammate('feature/total', 'Add up the cart', { 'cart.js': ['export function total(items) {', '  let sum = items[0].price;', '  for (const item of items.slice(1)) sum += item.price;', '  return sum;', '}'] }, { author: 'Tom' }),
      teammate('docs/name', 'Fix the name in the README', { 'README.md': '# Shop' }), pull(7, 'Add up the cart', 'feature/total', { author: 'tom', body: 'The cart now shows a real total.' }), pull(8, 'Fix the name in the README', 'docs/name', { body: 'Just a typo.' })),
    tests: [
      { id: 'code-review-1', label: 'you requested changes on 7 and explained the empty cart', check: r => hubPull(r, 7).reviews.some(v => v.kind === 'request-changes' && /empty|no items/i.test(v.text)) },
      { id: 'code-review-2', label: 'you did not approve 7', check: r => hubPull(r, 7).reviews.length > 0 && !approved(hubPull(r, 7)) },
      { id: 'code-review-3', label: 'you approved 8', check: r => approved(hubPull(r, 8)) },
    ],
  },
}

export const mergeStrategies = {
  id: 'merge-strategies',
  title: 'Merge, squash or rebase?',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'The green button on a pull request has a small arrow with three choices. The code on main is the same with all of them. The history is not, and the history is what you search when something breaks.' },
    { t: 'code', lang: 'text', code: `Create a merge commit      Squash and merge       Rebase and merge

*   Merge #12              * Add search (#12)     * Fix the empty state
|\\                         * Start the site       * Add the search box
| * Fix the empty state                           * Start the site
| * Add the search box
|/
* Start the site`, explain: [
      'Create a merge commit — keeps every commit and shows where the branch began and ended. Honest, but busy',
      'Squash and merge — the whole pull request becomes one commit on main. Your messy steps do not matter, and main reads like a list of finished things',
      'Rebase and merge — every commit is put on top of main, in a straight line. Good if each one is clean and works on its own',
    ]},
    { t: 'h', text: 'What teams choose' },
    { t: 'p', text: 'Squash is a common choice for web projects, because one pull request becomes one commit, which is easy to read and easy to revert. The price is that the small steps are gone from main, so keep your pull requests small. Teams that write every commit with care often prefer one of the other two.' },
    { t: 'h', text: 'What it means for your branch' },
    { t: 'list', items: [
      'After a squash or a rebase, main has new commits that your branch does not know. Delete the branch and start the next one from a fresh main',
      'Never go on working on a squashed branch. Its old commits will conflict with their own squashed copy',
      'git branch -d will complain that it is not merged. Check on GitHub that it is, and then use -D',
    ]},
    { t: 'h', text: 'When the button is grey' },
    { t: 'p', text: '"This branch has conflicts that must be resolved" means that main changed the same lines. Solve it on your computer: bring main into your branch, fix the conflict, and push. The pull request updates itself.' },
    { t: 'code', lang: 'bash', code: `git fetch
git merge origin/main          # or: git rebase origin/main
# fix the files, git add, git commit
git push` },
    { t: 'tip', text: 'In the settings of your repository, you can switch off the styles you do not want. One allowed style means one less discussion.' },
  ],
  exercise: {
    task: 'Your pull request 5 cannot be merged, because main changed the same line in the meantime. Try it, then bring main into your branch and keep both parts of the title: "Corner Shop | Fresh every day". Push, and then squash and merge the pull request.',
    hint: 'You are on feature/slogan. git fetch, then git merge origin/main. Fix index.html with nano, git add, git commit, git push, and gh pr merge --squash.',
    solution: `gh pr merge --squash
git fetch
git merge origin/main
nano index.html
# in the editor: one line, <h1>Corner Shop | Fresh every day</h1>, and no markers
git add index.html
git commit -m "Merge main into feature/slogan"
git push
gh pr merge --squash`,
    edits: [() => '<h1>Corner Shop | Fresh every day</h1>\n'],
    sim: () => scenario('git init', save('Start the shop', { 'index.html': '<h1>Shop</h1>' }), published(), signedIn, 'git switch -c feature/slogan', save('Add a slogan', { 'index.html': '<h1>Shop | Fresh</h1>' }), save('Make the slogan longer', { 'index.html': '<h1>Shop | Fresh every day</h1>' }),
      'git push -u origin feature/slogan', pull(5, 'Add a slogan', 'feature/slogan', { author: 'you' }), teammate('main', 'Use the full name of the shop', { 'index.html': '<h1>Corner Shop</h1>' })),
    tests: [
      { id: 'merge-strategies-1', label: 'the title on main has both parts', check: r => hubFile(r, 'main', 'index.html')?.includes('Corner Shop | Fresh every day') && noMarkers(hubFile(r, 'main', 'index.html')) },
      { id: 'merge-strategies-2', label: 'pull request 5 is merged', check: r => hubPull(r, 5).state === 'merged' },
      { id: 'merge-strategies-3', label: 'it is one single commit on main', check: r => hubPull(r, 5).state === 'merged' && hubLog(r).length === 3 && hubLog(r).every(c => c.parents.length < 2) },
    ],
  },
}

export const protectedMain = {
  id: 'protected-main',
  title: 'Team rules: protected main & workflows',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'In a good team, nobody can break main by accident, not even the boss. The rules are not a sign of distrust. They mean that you can work without fear, because the project catches your mistakes before the customers do.' },
    { t: 'h', text: 'Protect main' },
    { t: 'p', text: 'On GitHub, open Settings, then Rules, then Rulesets, and make a new branch ruleset for the default branch. For public repositories, this is free. Useful rules:' },
    { t: 'list', items: [
      'Require a pull request before merging, so that nobody pushes to main directly',
      'Require approvals: one other person has to agree. If you work alone, leave this at 0, because you cannot approve your own pull request',
      'Require status checks to pass: the tests must be green',
      'Block force pushes and restrict deletions',
    ]},
    { t: 'p', text: 'A direct push then ends with "Changes must be made through a pull request". That is not an error in your setup. Move your commit to a branch and open a pull request.' },
    { t: 'code', lang: 'bash', code: `git switch -c fix/header            # take my commit along
git push -u origin fix/header
gh pr create --fill

git switch main
git reset --hard origin/main        # put my main back` },
    { t: 'h', text: 'Who must look at it?' },
    { t: 'code', file: '.github/CODEOWNERS', code: `# the last matching line wins
*               @octo-org/web
/src/payments/  @maya @tom
*.css           @octo-org/design`, explain: [
      '* — everything, unless a later line says otherwise',
      '/src/payments/ — changes here ask Maya and Tom for a review automatically',
    ]},
    { t: 'h', text: 'Which workflow?' },
    { t: 'list', items: [
      'GitHub Flow: main can always be published. Every change is a short branch and a pull request. Most web teams work like this, and this track teaches it',
      'Trunk-based: like GitHub Flow, but branches live for hours, not days. Unfinished features are merged too, hidden behind a switch in the code, called a feature flag',
      'Git Flow: long-lived branches named develop and release. You meet it where several versions are supported at once, such as in desktop or phone apps. For a website it is usually too much',
    ]},
    { t: 'h', text: 'Templates' },
    { t: 'p', text: 'A file at .github/pull_request_template.md fills every new pull request with your questions: what changed, why, how to check it. The folder .github/ISSUE_TEMPLATE does the same for issues.' },
    { t: 'tip', text: 'In an interview, ask: "How does a change get to production here?" The answer tells you a lot about the team, and the question tells them that you know how teams work.' },
  ],
  exercise: {
    task: 'You committed a fix on main by mistake, and main is protected. Try to push and read the message. Then move your commit to a branch named fix/header, push it, open a pull request, and put your own main back to where origin/main is.',
    hint: 'git switch -c fix/header takes the commit along. Later: git switch main, then git reset --hard origin/main.',
    solution: `git push
git switch -c fix/header
git push -u origin fix/header
gh pr create --title "Fix the header on phones" --body "It was cut off at 360 pixels."
git switch main
git reset --hard origin/main
git status`,
    sim: () => scenario('git init', save('Start the site', { 'header.css': 'header { width: 900px; }' }), published(), signedIn, onSite(s => { s.protected = ['main'] }), save('Fix the header on phones', { 'header.css': 'header { max-width: 100%; }' })),
    tests: [
      { id: 'protected-main-1', label: 'fix/header is on GitHub with your commit', check: r => hubFile(r, 'fix/header', 'header.css')?.includes('max-width') },
      { id: 'protected-main-2', label: 'there is an open pull request for it', check: r => hub(r).prs.some(p => p.head === 'fix/header' && p.base === 'main' && p.state === 'open') },
      { id: 'protected-main-3', label: 'your main is back at origin/main', check: r => r.branches['fix/header'] && r.branches.main === r.tracking['origin/main'] && log(r, 'main').length === 1 },
    ],
  },
}

const LIB = 'https://github.com/octo-org/date-tools.git'
const FORK = 'https://github.com/you/date-tools.git'
export const openSource = {
  id: 'open-source',
  title: 'Your first open source contribution',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'The tools you use every day are made by people who share their work, and they are glad about help. For you, it is real experience: reading unfamiliar code, following the rules of a project, and a public review by people who know their craft. You can link to it in every application.' },
    { t: 'h', text: 'Find something small' },
    { t: 'list', items: [
      'Start with a tool you already use. You know what is confusing about it',
      'Documentation counts: a typo, a broken link or a missing example is a perfect first pull request',
      'Look for the labels "good first issue" and "help wanted". The page github.com/OWNER/REPO/contribute lists them for a project',
      'Check that the project is alive: were pull requests merged in the last weeks?',
    ]},
    { t: 'h', text: 'Before you write code' },
    { t: 'list', items: [
      'Read README.md and CONTRIBUTING.md. They tell you how to run the tests and how to name your commits',
      'Look at two or three merged pull requests. How long are the descriptions? What did the reviewers ask for?',
      'Comment on the issue: "I would like to work on this. My plan is …". Wait for an answer if the change is large',
    ]},
    { t: 'h', text: 'The path' },
    { t: 'code', lang: 'bash', code: `gh repo clone octo-org/date-tools
cd date-tools
gh repo fork --remote                # my copy becomes origin
git switch -c fix/leap-year

# change it, add a test, run all tests
git commit -am "Handle 29 February in addYears"
git push -u origin fix/leap-year
gh pr create --title "Handle 29 February in addYears" --body "Fixes #12. ..."`, explain: [
      'gh repo fork --remote — creates your fork, names it origin, and renames the original to upstream',
      'gh pr create — sees that this is a fork and opens the pull request in the original project',
    ]},
    { t: 'h', text: 'Then be patient and kind' },
    { t: 'p', text: 'Many maintainers do this in their free time. If you hear nothing for two weeks, a friendly question is fine. If they say no, it is about the project, not about you. Thank them, and keep the fork if you like your version.' },
    { t: 'h', text: 'Do not send noise' },
    { t: 'p', text: 'Pull requests that only move spaces, or that an AI wrote and you do not understand, cost people time and give you a bad name. Use whatever tools you like, but only send what you have tested and can explain.' },
    { t: 'tip', text: 'Did you find a security problem? Do not open a public issue. Look for a file named SECURITY.md, or use "Report a vulnerability" in the Security tab.' },
  ],
  exercise: {
    task: 'You are in a clone of octo-org/date-tools, and you may not push to it. Issue 12 asks for a fix in the README: "Febuary" should be "February". Fork the project, fix it on a branch, push the branch to your fork, and open a pull request in the original that fixes issue 12.',
    hint: 'gh repo fork --remote sets up both remotes. In --body, write "Fixes #12".',
    solution: `gh issue view 12
gh repo fork --remote
git remote -v
git switch -c docs/february
echo "Works with every date, also 29 February." > README.md
git commit -am "Fix the spelling of February"
git push -u origin docs/february
gh pr create --title "Fix the spelling of February" --body "Fixes #12"`,
    sim: () => scenario(teammate('main', 'Start date-tools', { 'README.md': 'Works with every date, also 29 Febuary.' }, { url: LIB, author: 'Olga' }), teammate('main', 'Add addDays', { 'add.js': 'export const addDays = (d, n) => new Date(+d + n * 864e5);' }, { url: LIB, author: 'Ken' }),
      onSite(s => { s.readOnly = true; s.issues.push({ n: 12, title: 'Typo in the README', body: 'It says "Febuary". It should be "February".', state: 'open', author: 'olga', labels: ['good first issue'], comments: [] }) }, LIB),
      signedIn, home(), 'gh repo clone octo-org/date-tools', 'cd date-tools'),
    tests: [
      { id: 'open-source-1', label: 'origin is your fork, and upstream is the original', check: r => /you\/date-tools/.test(r.remotes.origin ?? '') && /octo-org\/date-tools/.test(r.remotes.upstream ?? '') },
      { id: 'open-source-2', label: 'a branch in your fork has the corrected README', check: r => Object.keys(hub(r, FORK).branches).some(b => b !== 'main' && /29 February/.test(hubFile(r, b, 'README.md', FORK) ?? '')) },
      { id: 'open-source-3', label: 'the original has a pull request from you that fixes #12', check: r => hub(r, LIB).prs.some(p => p.author === 'you' && /fix(es|ed)?\s+#12|close[sd]?\s+#12|resolve[sd]?\s+#12/i.test(`${p.title} ${p.body}`)) },
    ],
  },
}
