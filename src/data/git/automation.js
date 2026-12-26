// Git lessons: checks, publishing, releases, hooks, big repositories, editors.
import { hub, hubFile, hubLog, hubPull, onSite, published, pull, save, scenario } from '../../playground/git/scenario.js'

const signedIn = 'gh auth login'

export const actionsCi = {
  id: 'actions-ci',
  title: 'GitHub Actions: checks that run by themselves',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'You can promise to run the tests before every pull request, and one day you will forget. GitHub Actions does not forget. It starts a fresh computer for every push, runs your commands there, and shows a green tick or a red cross next to the commit. This is called continuous integration, or CI.' },
    { t: 'p', text: 'You describe the work in a YAML file inside .github/workflows. It is a normal file in your repository, so it has a history and goes through review like everything else.' },
    { t: 'code', file: '.github/workflows/test.yml', code: `name: Test

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test`, explain: [
      'on — when it runs: for every pull request, and for every push to main',
      'permissions — what the job may do in your repository. Reading is enough for tests, so give it no more',
      'runs-on: ubuntu-latest — a new Linux computer that is thrown away afterwards',
      'uses: actions/checkout@v7 — a ready-made step that someone published. This one downloads your code',
      'cache: npm — keeps the downloads for next time, so that the run is faster',
      'run: npm ci — like npm install, but it installs exactly what the lock file says, and fails if the two do not match',
    ]},
    { t: 'h', text: 'YAML is picky' },
    { t: 'p', text: 'Indentation has a meaning, and it must be spaces, never tabs. A minus starts a list item. If your workflow does not appear in the Actions tab at all, the file is in the wrong folder. If it fails after zero seconds, the indentation is probably wrong.' },
    { t: 'h', text: 'Make it count' },
    { t: 'p', text: 'A red cross alone does not stop anybody. In your ruleset for main, turn on "Require status checks to pass" and choose the job named test. GitHub offers a check there only after it has run once, so push the workflow first.' },
    { t: 'h', text: 'What it costs' },
    { t: 'p', text: 'For public repositories, the normal runners are free. Private ones have a number of free minutes each month.' },
    { t: 'h', text: 'Secrets' },
    { t: 'p', text: 'If a job needs a key, store it at Settings, Secrets and variables, Actions, and use it as ${{ secrets.MY_KEY }}. It never belongs in the YAML file. Workflows that are started from a fork do not get your secrets, so that a stranger cannot steal them with a pull request.' },
    { t: 'tip', text: 'Ready-made steps are code by other people that runs with your permissions. Use the official ones from actions/, and check who made any other. Careful teams write the full commit hash instead of @v7, because a tag can be moved.' },
  ],
  exercise: {
    task: 'Add a workflow to this project on a branch named ci/tests. The file is .github/workflows/test.yml. It should run on pull requests, check out the code, set up Node, and run npm ci and npm test. Push the branch and open a pull request.',
    hint: 'mkdir -p .github/workflows, and then nano .github/workflows/test.yml. You can paste into the editor.',
    solution: `git switch -c ci/tests
mkdir -p .github/workflows
nano .github/workflows/test.yml
# in the editor: the file from this lesson, without the lines for cache and lint
git add .github
git commit -m "Run the tests for every pull request"
git push -u origin ci/tests
gh pr create --title "Run the tests for every pull request" --body "Nobody has to remember it any more."`,
    edits: [() => `name: Test

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
`],
    sim: () => scenario('git init', save('Start the shop', { 'package.json': ['{', '  "name": "shop",', '  "scripts": { "test": "node --test" }', '}'], 'cart.js': 'export const total = 0;' }), published(), signedIn),
    tests: [
      { id: 'actions-ci-1', label: 'the workflow is on GitHub, in the right folder', check: r => !!flow(r) },
      { id: 'actions-ci-2', label: 'it runs on pull requests', check: r => /^on:[^]*?pull_request/m.test(flow(r) ?? '') },
      { id: 'actions-ci-3', label: 'it checks out the code and sets up Node', check: r => /^ +- uses: actions\/checkout@/m.test(flow(r) ?? '') && /actions\/setup-node@/.test(flow(r)) },
      { id: 'actions-ci-4', label: 'it runs npm ci, and npm test after it', check: r => /run: npm ci[^]*run: npm (test|run test)/.test(flow(r) ?? '') },
      { id: 'actions-ci-5', label: 'the indentation has no tabs, and jobs has a job with runs-on', check: r => !(flow(r) ?? '\t').includes('\t') && /^jobs:\n {2,}[\w-]+:\n(?:.*\n)*? {4,}runs-on: \S/m.test(flow(r)) },
      { id: 'actions-ci-6', label: 'a pull request is open', check: r => hub(r).prs.some(p => p.head === 'ci/tests' && p.state === 'open') },
    ],
  },
}
const flow = (r) => hubFile(r, 'ci/tests', '.github/workflows/test.yml')

export const redChecks = {
  id: 'red-checks',
  title: 'When the check is red',
  minutes: 11,
  blocks: [
    { t: 'p', text: '"Some checks were not successful." Everybody sees this every week, and beginners often freeze. It is good news: the project found your mistake before a customer did. There is a calm way through it.' },
    { t: 'list', items: [
      '1. Open the failing check, with "Details" on the pull request, or gh run view --log-failed',
      '2. Find the FIRST error. What comes after it is often only a consequence',
      '3. Run the same command on your computer, such as npm test, until you see the same error',
      '4. Fix it, commit, and push to the same branch. The checks start again by themselves',
    ]},
    { t: 'code', lang: 'bash', code: `gh pr checks              # which one is red?
gh run list --limit 5     # the last runs
gh run view --log-failed  # only the output of the failed steps
gh run watch              # follow a run live` },
    { t: 'h', text: 'It works on my computer' },
    { t: 'p', text: 'Then something differs between the two. These are the usual reasons:' },
    { t: 'list', items: [
      'You forgot to commit a file. git status shows it, and the other computer does not have it',
      'Capital letters: import "./Button.js" finds button.js on Windows and Mac, but not on Linux. Rename with git mv',
      'package-lock.json is not up to date. Run npm install and commit the lock file',
      'Another Node version. Compare node -v with the workflow',
      'The code reads a .env file or a time zone that only you have',
    ]},
    { t: 'h', text: 'What not to do' },
    { t: 'p', text: 'Do not delete the test, and do not press "Re-run" ten times. If a test fails only sometimes, it is called flaky, and it is a bug of its own: often it does not wait for something. Tell the team and open an issue for it.' },
    { t: 'tip', text: 'Do you need help? Send the link to the failed run, the first error, and what you tried already. You will get an answer much faster than with "CI is broken".' },
  ],
  exercise: {
    task: 'Your pull request 4 cannot be merged, because its check is red. Find out which test fails, repeat it on your computer, fix price.js, and push. When the check is green, squash and merge.',
    hint: 'gh pr checks, then npm test. The price with tax should be price * 1.2. Fix it with nano price.js.',
    solution: `gh pr checks
gh pr merge --squash
npm test
cat price.js
nano price.js
# in the editor: price * 0.2 becomes price * 1.2
npm test
git commit -am "Add the tax instead of only the tax amount"
git push
gh pr checks
gh pr merge --squash`,
    edits: [(text) => text.replace('price * 0.2', 'price * 1.2')],
    sim: () => scenario('git init', save('Start the shop', { 'price.js': 'export const withTax = (price) => price;' }), published(), signedIn, 'git switch -c feature/tax',
      save('Show prices with tax', { 'price.js': 'export const withTax = (price) => price * 0.2;' }), 'git push -u origin feature/tax', pull(4, 'Show prices with tax', 'feature/tax', { author: 'you' }),
      onSite(s => { s.ci = { name: 'test', file: 'price.js', includes: 'price * 1.2' } }), r => { r.scripts = { test: { file: 'price.js', includes: 'price * 1.2', name: '100 with 20% tax is 120' } } }),
    tests: [
      { id: 'red-checks-1', label: 'price.js on the branch adds 20% to the price', check: r => hubPull(r, 4).commits[hubPull(r, 4).tip].tree['price.js'].includes('price * 1.2') },
      { id: 'red-checks-2', label: 'pull request 4 is merged', check: r => hubPull(r, 4).state === 'merged' },
      { id: 'red-checks-3', label: 'main has the right price', check: r => hubFile(r, 'main', 'price.js')?.includes('price * 1.2') && hubLog(r).length === 2 },
    ],
  },
}

export const actionsDeploy = {
  id: 'actions-deploy',
  title: 'Publish your site with every merge',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'If a merge to main puts the new version online by itself, publishing stops being an event. It is called continuous deployment. GitHub Pages does it for free for public repositories with static files: HTML, CSS and JavaScript, or the dist folder that Vite builds.' },
    { t: 'h', text: 'The quick way' },
    { t: 'p', text: 'For plain files without a build step: open Settings, Pages, choose "Deploy from a branch", then main and the folder / (root). After a minute your site is at https://YOU.github.io/REPO/. For many small projects, this is enough.' },
    { t: 'h', text: 'With a build step' },
    { t: 'p', text: 'For a project with Vite, choose "GitHub Actions" as the source on the same page, and add this workflow:' },
    { t: 'code', file: '.github/workflows/deploy.yml', code: `name: Publish

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages

jobs:
  publish:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
      - run: npm run build
      - uses: actions/configure-pages@v6
      - uses: actions/upload-pages-artifact@v5
        with:
          path: dist
      - uses: actions/deploy-pages@v5
        id: deployment`, explain: [
      'on: push: branches: [main] — only what is merged goes online, never a pull request',
      'pages: write, id-token: write — the job needs these two to publish. Nothing else may write',
      'concurrency — two quick merges do not publish at the same time',
      'npm test — comes before the build. If a test fails, the job stops, and the old version stays online',
      'path: dist — the folder to publish. For a site without a build step, this could be a folder such as site',
    ]},
    { t: 'h', text: 'White page?' },
    { t: 'p', text: 'Your site lives in a subfolder, /REPO/, but a Vite build looks for its files at /. Tell it the name in vite.config.js: base: "/REPO/". Then open the Network tab: files with status 404 show you what is still wrong.' },
    { t: 'h', text: 'Preview every pull request' },
    { t: 'p', text: 'Services such as Vercel, Netlify and Cloudflare Pages connect to your repository. They publish main, and they also give every pull request its own address, so a reviewer can try the change without downloading it.' },
    { t: 'h', text: 'When a bad version is online' },
    { t: 'p', text: 'Go back first, and look for the reason afterwards. git revert on the bad commit, through a pull request, publishes the old state again. Many services also have a "Rollback" button that takes seconds.' },
    { t: 'tip', text: 'Everything in the published folder can be read by everybody, including keys that are built into the JavaScript. A real secret needs a server.' },
  ],
  exercise: {
    task: 'The last merge put a broken menu online. The live site is what is on main, and main is protected. Undo the commit "Use the new menu" on a branch named revert/menu, push it, open a pull request and squash and merge it, so that the site is published with the old menu again.',
    hint: 'git log --oneline shows the hash. git switch -c revert/menu, then git revert --no-edit <hash>.',
    solution: `git log --oneline
git switch -c revert/menu
git revert --no-edit <hash of "Use the new menu">
git push -u origin revert/menu
gh pr create --title "Go back to the old menu" --body "The new one hides the links on phones."
gh pr merge --squash --delete-branch
cat menu.html`,
    sim: () => scenario('git init', save('Start the site', { 'menu.html': '<nav>Home · Shop · Contact</nav>' }), save('Use the new menu', { 'menu.html': '<nav hidden>☰</nav>' }), save('Add the opening hours', { 'hours.html': '<p>9 to 5</p>' }), published(), signedIn, onSite(s => { s.protected = ['main'] })),
    tests: [
      { id: 'actions-deploy-1', label: 'main on GitHub has the old menu', check: r => hubFile(r, 'main', 'menu.html')?.includes('Home · Shop · Contact') },
      { id: 'actions-deploy-2', label: 'the opening hours are still there', check: r => hubFile(r, 'main', 'hours.html') !== null && hubLog(r).length === 4 },
      { id: 'actions-deploy-3', label: 'it went through a merged pull request', check: r => hub(r).prs.some(p => p.state === 'merged' && p.head === 'revert/menu') },
    ],
  },
}

export const tagsReleases = {
  id: 'tags-releases',
  title: 'Tags, versions & releases',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'A branch moves with every commit. A tag stays where it is. It is a name for one commit that matters: "this is exactly what we shipped as version 1.2.0". When a customer reports a bug in 1.2.0, you can look at that code in seconds.' },
    { t: 'code', lang: 'bash', code: `git tag -a v1.0.0 -m "First public version"
git tag                      # list them
git show v1.0.0              # what is in it?

git push origin v1.0.0       # tags are NOT pushed by themselves
git push --tags              # or all of them

git switch --detach v1.0.0   # look at the old version
git diff v1.0.0 v1.1.0       # what changed between two versions?`, explain: [
      'git tag -a … -m — an annotated tag, with an author, a date and a message. Use it for versions',
      'git push origin v1.0.0 — a normal git push leaves tags at home, and many people wonder why GitHub does not show them',
    ]},
    { t: 'h', text: 'What the three numbers mean' },
    { t: 'p', text: 'Most projects follow semantic versioning: MAJOR.MINOR.PATCH.' },
    { t: 'list', items: [
      'PATCH, 1.4.2 to 1.4.3: a bug is fixed, and nothing else changes for the users',
      'MINOR, 1.4.3 to 1.5.0: something new, and everything old still works',
      'MAJOR, 1.5.0 to 2.0.0: something old works differently now, so users have to change their code',
      '0.x.y: still in development, anything can change',
    ]},
    { t: 'p', text: 'This is why package.json says "^1.4.2". The ^ allows new minor and patch versions, but not 2.0.0. A lower number goes back to zero whenever a higher one goes up.' },
    { t: 'h', text: 'Releases on GitHub' },
    { t: 'p', text: 'A release is a page around a tag: a title, notes about what is new, and files to download if there are any. Write the notes for the people who use your project, not for those who built it.' },
    { t: 'code', lang: 'bash', code: `gh release create v1.1.0 --title "v1.1.0: dark mode" --notes "- Dark mode follows your system
- Fixed: the total was wrong for empty carts"

gh release create v1.1.0 --generate-notes    # a list of the merged pull requests`, explain: [
      '--generate-notes — a good first draft, if your pull requests have clear titles. Edit it before you publish',
    ]},
    { t: 'h', text: 'Do not move a tag' },
    { t: 'p', text: 'Once a version is public, it is fixed. If 1.0.0 has a bug, publish 1.0.1. People and tools may already have the old one, and two different things with the same name are a nightmare.' },
    { t: 'tip', text: 'Websites that are published with every merge often have no version numbers at all. Tags are still useful there, for milestones or before a risky change.' },
  ],
  exercise: {
    task: 'Version v1.0.0 exists. Since then, a bug was fixed and a new feature was added, and everything old still works. Decide what the next version is called, tag the newest commit with a message, push the tag, and create a release with a title and notes of at least 20 characters.',
    hint: 'git log v1.0.0..HEAD --oneline shows what is new. A new feature without breaking anything raises the middle number, and the last one goes back to zero.',
    solution: `git tag
git log v1.0.0..HEAD --oneline
git tag -a v1.1.0 -m "Dark mode"
git push origin v1.1.0
gh release create v1.1.0 --title "v1.1.0: dark mode" --notes "Dark mode follows your system. Fixed: the total of an empty cart."`,
    sim: () => scenario('git init', save('Start the shop', { 'cart.js': 'export const total = 0;' }), 'git tag -a v1.0.0 -m "First version"', save('Fix the total of an empty cart', { 'cart.js': 'export const total = (items) => items.length;' }), save('Add dark mode', { 'dark.css': ':root { color-scheme: light dark; }' }), published(), 'git push --tags', signedIn),
    tests: [
      { id: 'tags-releases-1', label: 'the right version is tagged on the newest commit', check: r => r.tags['v1.1.0']?.hash === r.branches.main },
      { id: 'tags-releases-2', label: 'the tag has a message, and is on GitHub', check: r => !!hub(r).tags['v1.1.0']?.msg },
      { id: 'tags-releases-3', label: 'there is a release with notes', check: r => hub(r).releases.some(x => x.tag === 'v1.1.0' && x.notes.length >= 20) },
      { id: 'tags-releases-4', label: 'v1.0.0 did not move', check: r => !!hub(r).tags['v1.1.0'] && r.commits[r.tags['v1.0.0']?.hash]?.msg === 'Start the shop' },
    ],
  },
}

export const hooks = {
  id: 'hooks',
  title: 'Hooks: checks before you commit',
  minutes: 11,
  blocks: [
    { t: 'p', text: 'A hook is a small script that Git runs at a certain moment: before a commit, after a merge, before a push. If a "before" hook fails, Git stops. You get the feedback in two seconds instead of five minutes later from GitHub.' },
    { t: 'code', file: '.githooks/pre-commit', code: `#!/bin/sh
# stop if a staged file contains a conflict marker or a debugger line
if git diff --cached -U0 -- . ':!.githooks' | grep -nE '^\\+(<{7}|>{7}|.*\\bdebugger\\b)'; then
  echo "✗ Remove this before you commit."
  exit 1
fi`, explain: [
      '#!/bin/sh — this is a shell script. It also works on Windows, because Git brings its own shell',
      'git diff --cached -U0 — only the lines that are about to be committed. \':!.githooks\' leaves out the hook itself, because it contains the word too',
      'exit 1 — any number except 0 means "stop". Git does not make the commit',
    ]},
    { t: 'code', lang: 'bash', code: `chmod +x .githooks/pre-commit          # allow it to run (Mac and Linux)
git config core.hooksPath .githooks    # look for hooks in this folder

echo "debugger" >> app.js
git commit -am "Test the hook"         # ✗ refused` },
    { t: 'p', text: 'By default, hooks live in .git/hooks, which is never shared. With core.hooksPath you keep them in a normal folder that everybody gets. Each person still has to run the git config line once, because Git does not run scripts from a project you just downloaded. That is good for your safety.' },
    { t: 'h', text: 'In JavaScript projects: Husky and lint-staged' },
    { t: 'p', text: 'Husky sets up the hooks during npm install, so nobody has to think about it. lint-staged runs your tools only on the files you are about to commit, so it stays fast in big projects.' },
    { t: 'code', lang: 'bash', code: `npm install --save-dev husky lint-staged
npx husky init
echo "npx lint-staged" > .husky/pre-commit` },
    { t: 'code', file: 'package.json', code: `"lint-staged": {
  "*.{js,jsx,ts,tsx}": "eslint --fix",
  "*.{css,md,json}": "prettier --write"
}` },
    { t: 'h', text: 'Other useful moments' },
    { t: 'list', items: [
      'commit-msg: check the message, such as a rule for its beginning',
      'pre-push: run the tests before anything leaves your computer',
      'post-merge: remind people to run npm install when the lock file changed',
    ]},
    { t: 'h', text: 'Hooks help, CI decides' },
    { t: 'p', text: 'Everybody can skip a hook with git commit --no-verify. That is fine in an emergency, and it is the reason why the same checks must also run on GitHub. And keep hooks fast: if a commit takes thirty seconds, people will switch them off.' },
    { t: 'tip', text: 'A useful hook looks for secrets. Tools such as gitleaks stop a key before it becomes part of the history, which is much easier than getting it out again.' },
  ],
  exercise: {
    task: 'On your own computer: add the pre-commit hook from this lesson to your practice-repo. Prove that it works: try to commit a line with the word debugger, then remove the line and commit again. Does it also stop you when you write debugger in a comment? Decide whether you want that.',
    hint: 'Nothing happens at all? Check git config core.hooksPath, and on a Mac or Linux, whether the file is allowed to run: ls -l .githooks.',
    solution: `mkdir .githooks
# save the script as .githooks/pre-commit
chmod +x .githooks/pre-commit
git config core.hooksPath .githooks
git add .githooks && git commit -m "Add a hook that stops debugger lines"

echo "debugger" >> app.js
git add app.js
git commit -m "Try it"      # ✗ Remove this before you commit.

# take the line out again, and the commit works.
# A comment is stopped too: the hook reads text and does not understand code.
# For a rule that knows the difference, use ESLint with no-debugger.`,
  },
}

export const bigRepos = {
  id: 'big-repos',
  title: 'Worktrees, large files & big repositories',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'You will not need this lesson every day. But when you join a company with a repository of 300,000 commits, or have to fix something urgent in the middle of a feature, you will be glad that you know these exist.' },
    { t: 'h', text: 'Worktrees: two branches open at once' },
    { t: 'code', lang: 'bash', code: `git worktree add ../shop-hotfix -b fix/checkout main
cd ../shop-hotfix        # a second folder, on its own branch
npm install              # node_modules is not shared
# fix, commit, push
cd ../shop
git worktree remove ../shop-hotfix
git worktree list`, explain: [
      'git worktree add <folder> -b <branch> main — a new folder next to yours, with a new branch that starts at main. Both folders share one history',
      'git worktree remove — deletes the folder. The branch and its commits stay',
    ]},
    { t: 'p', text: 'You leave your half-finished work exactly as it is: no stash, no restart of the server. It is also handy for comparing two versions side by side, or when an AI agent works on one branch while you work on another.' },
    { t: 'h', text: 'Large files' },
    { t: 'p', text: 'Git keeps every version of every file for ever. For text this is small. For a video of 80 MB that changes ten times, everybody downloads 800 MB. GitHub refuses files over 100 MB.' },
    { t: 'code', lang: 'bash', code: `git lfs install
git lfs track "*.psd" "*.mp4"      # writes .gitattributes
git add .gitattributes`, explain: [
      'git lfs track — Git LFS keeps the big file on a separate server and stores only a small pointer in the history',
      '.gitattributes — commit this file, so that the rule applies to everybody. Do it BEFORE you add the first big file',
    ]},
    { t: 'p', text: 'Often there is a simpler answer: do not commit it. Build results and downloads belong in .gitignore, and videos belong on a file server.' },
    { t: 'h', text: 'A huge repository' },
    { t: 'code', lang: 'bash', code: `git clone --depth 1 URL               # only the newest state
git clone --filter=blob:none URL      # all commits, files when needed

git sparse-checkout set apps/shop     # only this folder on my disk`, explain: [
      '--depth 1 — a shallow clone. Quick for a look or for CI, but git log and git blame have nothing to show',
      '--filter=blob:none — a partial clone. The history is complete, and old files are downloaded when you ask for them. Better for work',
      'git sparse-checkout — useful in a monorepo, where many projects share one repository',
    ]},
    { t: 'h', text: 'A repository inside a repository' },
    { t: 'p', text: 'A submodule is a link to one exact commit of another repository. If a folder is empty after a clone, look for a file named .gitmodules and run:' },
    { t: 'code', lang: 'bash', code: `git submodule update --init --recursive
git clone --recurse-submodules URL     # or right from the start` },
    { t: 'p', text: 'Submodules are easy to get wrong. For JavaScript code, a package from npm or a monorepo with workspaces is usually the better choice.' },
    { t: 'tip', text: 'git count-objects -vH shows how big your history is, in the line size-pack.' },
  ],
  exercise: {
    task: 'On your own computer: pretend that you are in the middle of a feature in practice-repo, with changes that are not committed. A bug must be fixed on main right now. Do it in a worktree, without touching your changes. Then look at the result: which branches do you have, and are your changes still there?',
    hint: 'git worktree add ../practice-hotfix -b fix/urgent main. At the end, go back and remove the worktree.',
    solution: `git switch -c feature/big-thing
echo "half an idea" >> notes.txt          # not committed

git worktree add ../practice-hotfix -b fix/urgent main
cd ../practice-hotfix
echo "fixed" > fix.txt
git add fix.txt && git commit -m "Fix the urgent bug"

cd ../practice-repo
git status                                # notes.txt is still changed
git worktree remove ../practice-hotfix
git switch main                           # git refuses if notes.txt would be lost
git log --oneline --all --graph           # fix/urgent is there, ready to merge`,
  },
}

export const gitInEditor = {
  id: 'git-in-editor',
  title: 'Git in VS Code',
  minutes: 10,
  blocks: [
    { t: 'p', text: 'You know the commands now, so you understand what the buttons do. Many professionals use both: the terminal for most things, and the editor where seeing the change helps, such as reviewing a diff, staging parts of a file and solving conflicts.' },
    { t: 'h', text: 'The Source Control panel' },
    { t: 'p', text: 'Press Ctrl+Shift+G, on a Mac too. You see the list of changed files. Click one to compare the old and the new version side by side.' },
    { t: 'list', items: [
      'The + next to a file is git add. The − next to a staged file is git restore --staged',
      'The curved arrow is "Discard Changes", so git restore. It asks first, but there is no way back',
      'The text box and Commit are git commit -m',
      'Sync Changes is a pull followed by a push. If you want to look first, use the ··· menu and choose Fetch',
      'The branch name in the bottom left corner is git switch',
    ]},
    { t: 'h', text: 'Stage only some lines' },
    { t: 'p', text: 'This is where the editor is better than the terminal. Open the diff, select the lines, right-click and choose "Stage Selected Ranges". The coloured bars next to your code do the same for one block. So two topics in one file can become two clean commits.' },
    { t: 'h', text: 'Conflicts' },
    { t: 'p', text: 'Above each conflict are links: Accept Current Change, Accept Incoming Change, Accept Both. "Resolve in Merge Editor" shows three panes: theirs, yours, and the result below. "Both" puts one after the other and is often not what you want, so always read the result and run the tests.' },
    { t: 'p', text: 'During a rebase the names are the wrong way round: "Current" is the branch you rebase onto, and "Incoming" is your own commit.' },
    { t: 'h', text: 'Two settings' },
    { t: 'code', lang: 'bash', code: `git config --global core.editor "code --wait"    # messages and rebase lists open in VS Code

git config --global diff.tool vscode
git config --global difftool.vscode.cmd 'code --wait --diff $LOCAL $REMOTE'` },
    { t: 'h', text: 'Useful extensions' },
    { t: 'list', items: [
      'GitHub Pull Requests: review and comment without leaving the editor',
      'GitLens: shows who changed the current line, when, and in which commit',
      'VS Code itself has a graph of the commits in the Source Control panel, and a Timeline at the bottom of the Explorer with the history of one file',
    ]},
    { t: 'h', text: 'AI tools and Git' },
    { t: 'p', text: 'An AI assistant can change twenty files in a minute. Git is your safety net. Commit before you start, let it work on a branch, and read the whole diff as if a colleague had written it. If you do not like the result, git restore . brings you back. And never commit code that you cannot explain.' },
    { t: 'tip', text: 'If something looks strange in the panel, open the terminal and type git status. It always tells the whole truth, and it usually says what to do next.' },
  ],
  exercise: {
    task: 'On your own computer: open practice-repo in VS Code and change two unrelated lines in the same file. Make two commits out of them, using only the editor. Then check your work in the terminal with git log -p -2.',
    hint: 'Open the diff from the Source Control panel, put the cursor in the first change, and choose "Stage Selected Ranges" from the right-click menu. Commit, then stage the rest.',
    solution: `# 1. Change the first and the last line of notes.txt and save
# 2. Ctrl+Shift+G, click notes.txt to open the diff
# 3. Select the first changed line, right-click, "Stage Selected Ranges"
# 4. Write "Correct the title", press Commit
#    (if VS Code asks to stage everything, say no: you did not stage yet)
# 5. Press + for the rest, write "Add a new idea", press Commit

git log -p -2      # two commits, each with one change

# the same in the terminal: git add -p notes.txt`,
  },
}
