// Git lessons: signing in, remotes, keeping in step, forks, a good repository.
import { home, hub, hubFile, hubLog, messages, onSite, published, save, scenario, teammate } from '../../playground/git/scenario.js'

export const signingIn = {
  id: 'signing-in',
  title: 'Signing in to GitHub from the terminal',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'GitHub has to know that it is you before it accepts your work. The password of your account does not work in the terminal: GitHub stopped accepting it in 2021. Choose one of the ways below, set it up once, and your computer remembers it.' },
    { t: 'p', text: 'First, make a free account on github.com. Choose a name that you would put on a CV, and turn on two-factor authentication in the settings.' },
    { t: 'h', text: 'The easiest way: GitHub CLI' },
    { t: 'p', text: 'GitHub has its own command, gh. Install it from cli.github.com. It signs you in, and it can also open issues and pull requests, which you will do later in this track.' },
    { t: 'code', lang: 'bash', code: `gh auth login
# ? Where do you use GitHub?              GitHub.com
# ? Preferred protocol?                   HTTPS
# ? Authenticate Git with your GitHub credentials?   Yes
# ? How would you like to authenticate?   Login with a web browser

gh auth status       # am I signed in?`, explain: [
      'gh auth login — asks a few questions and opens your browser, where you approve it with a short code',
      'Authenticate Git with… Yes — now git push and git pull use this sign-in as well',
    ]},
    { t: 'h', text: 'On Windows, it may already work' },
    { t: 'p', text: 'Git for Windows includes the Git Credential Manager. The first time you push, a browser window opens. Sign in, approve it, and you are done.' },
    { t: 'h', text: 'SSH keys' },
    { t: 'p', text: 'SSH uses a pair of keys. The private one stays on your computer, and you give the public one to GitHub. Many companies prefer it, and it is how you sign in to servers too, so it is worth knowing.' },
    { t: 'code', lang: 'bash', code: `ssh-keygen -t ed25519 -C "ana@example.com"   # make the pair
cat ~/.ssh/id_ed25519.pub                     # show the PUBLIC key
# paste it at GitHub → Settings → SSH and GPG keys → New SSH key

ssh -T git@github.com                         # test it
# Hi ana! You've successfully authenticated...`, explain: [
      'ssh-keygen — press Enter to accept the suggested place. Choose a passphrase, so that a stolen laptop is not a stolen account',
      'id_ed25519.pub — the file that ends in .pub is the one to share. Never send or upload the other one',
    ]},
    { t: 'h', text: 'Two kinds of address' },
    { t: 'p', text: 'Every repository has an HTTPS address and an SSH address. Use the one that fits how you sign in. You can change it later without cloning again.' },
    { t: 'code', lang: 'bash', code: `https://github.com/you/practice-repo.git     # HTTPS
git@github.com:you/practice-repo.git         # SSH

git remote -v                                # which one do I use?
git remote set-url origin git@github.com:you/practice-repo.git` },
    { t: 'h', text: 'If it asks for a password' },
    { t: 'p', text: 'Then none of the above is set up. You can paste a personal access token in place of the password. You make one at GitHub, Settings, Developer settings. Give it only the rights it needs and an end date, and treat it like a password. The other ways are more comfortable, though.' },
    { t: 'tip', text: '"Permission denied (publickey)" means that GitHub does not know your SSH key. "Repository not found" often means that you are signed in with the wrong account, or that the address has a typo.' },
  ],
  exercise: {
    task: 'Sign in with gh. Then change the address of this repository: it uses SSH, but this computer has no key, so switch origin to https://github.com/you/practice-repo.git.',
    hint: 'gh auth login signs you in. git remote -v shows the address, and git remote set-url changes it.',
    solution: `gh auth login
gh auth status
git remote -v
git remote set-url origin https://github.com/you/practice-repo.git
git remote -v`,
    sim: () => scenario('git init', save('Add notes', { 'notes.txt': 'learning git' }), 'git remote add origin git@github.com:you/practice-repo.git'),
    tests: [
      { id: 'signing-in-1', label: 'you are signed in to GitHub', check: r => r.signedIn },
      { id: 'signing-in-2', label: 'origin uses the HTTPS address', check: r => /^https:\/\/github\.com\/you\/practice-repo(\.git)?$/.test(r.remotes.origin ?? '') },
    ],
  },
}

export const remotes = {
  id: 'remotes',
  title: 'Push, pull, clone',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'A remote is a bookmarked URL of another copy of your repo — by convention named origin. You push commits up to it and pull others\' commits down from it.' },
    { t: 'code', lang: 'bash', code: `# connect a local repo to a new GitHub repo\ngit remote add origin https://github.com/YOU/practice-repo.git\ngit push -u origin main    # -u remembers the pairing\n\n# get someone else's project\ngit clone https://github.com/user/cool-project.git\n\n# update your copy later\ngit pull`, explain: [
      'git remote add origin <url> — bookmarks the GitHub URL under the nickname "origin"',
      'git push -u origin main — uploads your main branch commits; -u links local main ↔ remote main so future pushes are just "git push"',
      'git clone <url> — downloads a full copy of a repo, history included, into a new folder',
      'git pull — fetches new commits from the remote and merges them into your current branch',
    ]},
    { t: 'h', text: 'Two ways to begin' },
    { t: 'list', items: [
      'The project is already on your computer: make an EMPTY repo on github.com/new, without a README, then remote add and push. If GitHub creates a README, the two histories have nothing in common, and your push is refused',
      'You start from zero: make the repo on GitHub with a README, and clone it. The remote is then set up for you',
    ]},
    { t: 'p', text: 'With the GitHub CLI, both steps are one command: gh repo create practice-repo --public --source=. --push.' },
    { t: 'h', text: 'What is really sent' },
    { t: 'p', text: 'Push sends commits, not files. If you edited something and did not commit it, it does not go to GitHub. And each branch travels on its own: pushing main does not send your other branches.' },
    { t: 'p', text: 'The name origin/main is your memory of where main was on GitHub when you last asked. It moves when you push, pull or fetch, never on its own.' },
    { t: 'h', text: 'In which order?' },
    { t: 'p', text: 'Start your day with git pull. Finish each piece of work with git push. That is your backup too: if your laptop falls into a lake, everything you pushed is safe.' },
    { t: 'tip', text: 'Is the push asking who you are? Go back to the lesson about signing in. It takes a few minutes, once.' },
  ],
  exercise: {
    task: 'Publish this repository: connect it to https://github.com/you/practice-repo.git under the name origin, and push main so that the pairing is remembered. Then go up to your home folder and clone https://github.com/octo-org/cool-project.git. Step into it and look at its history.',
    hint: 'git remote add, then git push -u. After that, cd .. and git clone. A clone makes a new folder, so you need cd cool-project as well.',
    solution: `git remote add origin https://github.com/you/practice-repo.git
git push -u origin main
cd ..
git clone https://github.com/octo-org/cool-project.git
cd cool-project
git log --oneline`,
    sim: () => scenario('git init', save('Add notes', { 'notes.txt': 'learning git' }), save('Add ideas', { 'ideas.txt': 'a game' }),
      teammate('main', 'Start the project', { 'README.md': '# Cool project' }, { url: COOL }), teammate('main', 'Explain how to run it', { 'README.md': ['# Cool project', '', 'Run npm start.'] }, { url: COOL })),
    tests: [
      { id: 'remotes-1', label: 'both commits of practice-repo are on GitHub', check: r => hubLog(r).length === 2 },
      { id: 'remotes-2', label: 'main is paired with origin/main', check: r => (r.folders['practice-repo'] ?? r).upstream.main === 'origin/main' },
      { id: 'remotes-3', label: 'you are inside a clone of cool-project', check: r => r.root === 'cool-project' && messages(r).includes('Explain how to run it') },
    ],
  },
}
const COOL = 'https://github.com/octo-org/cool-project.git'

export const fetchPull = {
  id: 'fetch-vs-pull',
  title: 'Fetch, pull & rejected pushes',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'Sooner or later you see this: "! [rejected] main -> main (fetch first)". A teammate pushed while you were working. Git refuses, because your push would throw away their commits. This lesson makes that message boring.' },
    { t: 'h', text: 'Fetch looks, pull acts' },
    { t: 'list', items: [
      'git fetch downloads the new commits and moves origin/main. Your own branches and files do not change, so it is always safe',
      'git pull does a fetch, and then brings those commits into your branch at once',
    ]},
    { t: 'code', lang: 'bash', code: `git fetch
git status
# Your branch and 'origin/main' have diverged,
# and have 1 and 2 different commits each, respectively.

git log main..origin/main --oneline     # what do they have that I do not?
git diff main...origin/main             # and what did it change?`, explain: [
      'git fetch — ask GitHub for news',
      'have diverged — both sides have commits that the other one lacks',
      'main..origin/main — commits that are in origin/main, but not in main',
    ]},
    { t: 'h', text: 'Three situations' },
    { t: 'list', items: [
      'Only they have new commits: git pull slides your branch forward. Nothing else happens',
      'Only you have new commits: git push, and you are done',
      'Both have new commits: you have diverged, and you have to combine the two',
    ]},
    { t: 'h', text: 'Combining: rebase or merge' },
    { t: 'p', text: 'If you never chose, Git stops with "Need to specify how to reconcile divergent branches". You can choose each time, or once and for all.' },
    { t: 'code', lang: 'bash', code: `git pull --rebase       # put my commits on top of theirs
git pull --no-rebase    # join both with a merge commit

git config --global pull.rebase true     # always rebase` },
    { t: 'p', text: 'For small everyday differences, rebase is the tidier choice. Your commits are not on GitHub yet, so the golden rule is respected, and you avoid a history full of "Merge branch main of github.com". Then push again, and it works.' },
    { t: 'h', text: 'Never answer with --force' },
    { t: 'p', text: 'Search results may tell you to use git push --force. On a shared branch, this deletes the work of your teammates from GitHub. The rejection is there to protect them. Pull first, and then push normally.' },
    { t: 'tip', text: 'Use git fetch before you start something new and before you ask for a review. It costs one second, and you decide with the facts in front of you.' },
  ],
  exercise: {
    task: 'You have a commit that is not on GitHub yet. Try to push it. When it is rejected, look at what Maya changed, put your commit on top of hers without a merge commit, and push again.',
    hint: 'git fetch, then git log main..origin/main. git pull --rebase puts your commit on top.',
    solution: `git push
git fetch
git status
git log main..origin/main --oneline
git pull --rebase
git push
git log --oneline --graph`,
    sim: () => scenario('git init', save('Start the menu', { 'menu.txt': ['Soup', 'Pasta'] }), published(), save('Add the drinks', { 'drinks.txt': ['Tea', 'Coffee'] }),
      teammate('main', 'Add a dessert', { 'menu.txt': ['Soup', 'Pasta', 'Cake'] }), teammate('main', 'Add prices', { 'prices.txt': 'Soup 5' })),
    tests: [
      { id: 'fetch-vs-pull-1', label: 'GitHub has your commit and both of hers', check: r => ['Add the drinks', 'Add a dessert', 'Add prices'].every(m => hubLog(r).some(c => c.msg === m)) },
      { id: 'fetch-vs-pull-2', label: 'the history is a straight line', check: r => hubLog(r).length === 4 && hubLog(r).every(c => c.parents.length < 2) },
      { id: 'fetch-vs-pull-3', label: 'your main and GitHub are the same', check: r => hubLog(r).length === 4 && r.branches.main === hub(r).branches.main },
    ],
  },
}

export const remoteBranches = {
  id: 'remote-branches',
  title: 'Working with branches on GitHub',
  minutes: 13,
  blocks: [
    { t: 'p', text: 'In a team, most branches live in two places: on your computer and on GitHub. This lesson is about keeping the two in step, looking at a branch of a teammate, and cleaning up afterwards.' },
    { t: 'h', text: 'Share your branch' },
    { t: 'code', lang: 'bash', code: `git switch -c feature/menu
# ... commits ...
git push -u origin feature/menu     # the first time
git push                            # from then on` },
    { t: 'h', text: 'Open the branch of someone else' },
    { t: 'code', lang: 'bash', code: `git fetch
git branch -r                # branches on GitHub
git switch feature/search    # makes your own copy, already paired`, explain: [
      'git branch -r — r for remote. -a shows both kinds, and -vv shows which branch is paired with which',
      'git switch feature/search — you have no such branch, but origin does, so Git creates it from there',
    ]},
    { t: 'h', text: 'After a rebase or an amend' },
    { t: 'p', text: 'You changed commits that were already pushed, so your branch and the one on GitHub no longer match, and a normal push is rejected. This is the one case where forcing is right, because it is your own branch. Use the careful version:' },
    { t: 'code', lang: 'bash', code: `git push --force-with-lease`, explain: [
      '--force-with-lease — overwrite the branch, but only if it is still where I last saw it. If a teammate pushed in the meantime, it stops. Plain --force would delete their commits without a word',
    ]},
    { t: 'h', text: 'Clean up' },
    { t: 'code', lang: 'bash', code: `git push origin --delete feature/menu    # delete it on GitHub
git branch -d feature/menu               # delete it here
git fetch --prune                        # forget what is gone on GitHub
git branch -vv                           # ": gone" marks leftovers`, explain: [
      'git push origin --delete — GitHub also has a button for this after a merge, and a setting that does it automatically',
      'git fetch --prune — without it, origin/old-branch stays in your list for ever',
    ]},
    { t: 'p', text: 'If the pull request was squashed, git branch -d says "not fully merged", because the squashed commit is a new one. Check that the pull request really is merged, and then use a capital -D.' },
    { t: 'tip', text: 'In the settings of your GitHub repository, turn on "Automatically delete head branches". Your list stays short, and nobody has to remember it.' },
  ],
  exercise: {
    task: 'Do three things. Open the branch feature/search that Maya pushed, add a file with any name to it, commit and push. On your own branch feature/menu, change the message of the last commit to "Add the menu" and update GitHub without a plain --force. Last, delete the finished branch old-banner, here and on GitHub.',
    hint: 'git fetch first, then git switch feature/search. For the second part: git commit --amend -m "Add the menu", then git push --force-with-lease.',
    solution: `git fetch
git switch feature/search
echo "clear button" > clear.html
git add clear.html
git commit -m "Add a clear button"
git push
git switch feature/menu
git commit --amend -m "Add the menu"
git push --force-with-lease
git branch -d old-banner
git push origin --delete old-banner`,
    sim: () => scenario('git init', save('Start the site', { 'index.html': '<h1>Home</h1>' }), save('Add a banner', { 'banner.html': '<b>Sale</b>' }), published(), 'git branch old-banner', 'git push -u origin old-banner',
      'git switch -c feature/menu', save('Ad teh menu', { 'menu.html': '<nav></nav>' }), 'git push -u origin feature/menu', teammate('feature/search', 'Add the search box', { 'search.html': '<input type="search">' })),
    tests: [
      { id: 'remote-branches-1', label: 'feature/search on GitHub has your commit on top of hers', check: r => hubLog(r, 'feature/search').length === 4 && hubLog(r, 'feature/search')[1].author === 'Maya' },
      { id: 'remote-branches-2', label: 'feature/menu on GitHub ends with "Add the menu"', check: r => hubLog(r, 'feature/menu')[0]?.msg === 'Add the menu' && hubLog(r, 'feature/menu').length === 3 },
      { id: 'remote-branches-3', label: 'old-banner is gone in both places', check: r => !r.branches['old-banner'] && !hub(r).branches['old-banner'] },
    ],
  },
}

const DOCS = 'https://github.com/octo-org/handbook.git'
export const forksUpstream = {
  id: 'forks-upstream',
  title: 'Forks: work on projects you do not own',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'You found a mistake in the guide of a project that you like. You cannot push to it, because it is not yours. So you make your own copy on GitHub, called a fork, change that, and ask the owners to take your change over. All of open source works like this.' },
    { t: 'code', lang: 'bash', code: `# 1. press Fork on GitHub, then clone YOUR copy
git clone https://github.com/you/handbook.git
cd handbook

# 2. remember where the original is
git remote add upstream https://github.com/octo-org/handbook.git
git remote -v`, explain: [
      'git clone …/you/handbook.git — origin is now your fork, where you are allowed to push',
      'upstream — the usual name for the original project. You only read from it',
    ]},
    { t: 'p', text: 'gh repo fork octo-org/handbook --clone does all of this in one go.' },
    { t: 'h', text: 'Three places, two directions' },
    { t: 'list', items: [
      'Get news from upstream: the original project',
      'Push to origin: your fork',
      'Open the pull request from a branch in your fork to main of the original',
    ]},
    { t: 'h', text: 'Keep your fork fresh' },
    { t: 'p', text: 'The original moves on, but your fork stays as it was on the day you made it. Bring it up to date before you start anything new.' },
    { t: 'code', lang: 'bash', code: `git switch main
git fetch upstream
git merge --ff-only upstream/main     # my main = their main
git push origin main                  # update my fork too

git switch -c docs/fix-typo           # and only now begin`, explain: [
      '--ff-only — only slide forward. If this fails, you have commits of your own on main, which should not happen in a fork',
      'git switch -c — always work on a branch. Your main stays a clean copy of theirs, and you can have several pull requests open at once',
    ]},
    { t: 'p', text: 'On GitHub, the "Sync fork" button does the first half of this for you. Then git pull.' },
    { t: 'h', text: 'Fork or branch?' },
    { t: 'p', text: 'If you have write access, as in most jobs, you do not need a fork. You push a branch to the shared repository. A fork is for projects where you are a guest.' },
    { t: 'tip', text: 'Before you spend a weekend on a change for someone else’s project, open an issue and ask whether they want it. Small fixes, such as a typo, are nearly always welcome without asking.' },
  ],
  exercise: {
    task: 'You are inside a clone of your fork of handbook. The original has moved on. Add it as upstream, bring your main up to date with it, and push main to your fork. Then make a branch docs/fix-typo, fix the word "teh" in guide.txt, and push the branch to your fork.',
    hint: 'The original is https://github.com/octo-org/handbook.git. After git fetch upstream, use git merge upstream/main while you are on main.',
    solution: `git remote add upstream https://github.com/octo-org/handbook.git
git fetch upstream
git merge --ff-only upstream/main
git push origin main
git switch -c docs/fix-typo
echo "Read the guide first." > guide.txt
git commit -am "Fix a typo in the guide"
git push -u origin docs/fix-typo`,
    sim: () => scenario(teammate('main', 'Start the handbook', { 'README.md': '# Handbook', 'guide.txt': 'Read teh guide first.' }, { url: DOCS, author: 'Olga' }),
      r => { r.server['https://github.com/you/handbook.git'] = { ...structuredClone(r.server[DOCS]), parent: DOCS } }, onSite(s => { s.readOnly = true }, DOCS), home(), 'git clone https://github.com/you/handbook.git', 'cd handbook',
      teammate('main', 'Add a page about holidays', { 'holidays.txt': '30 days' }, { url: DOCS, author: 'Olga' }), teammate('main', 'Add office hours', { 'hours.txt': '9 to 5' }, { url: DOCS, author: 'Ken' })),
    tests: [
      { id: 'forks-upstream-1', label: 'upstream points at the original', check: r => /octo-org\/handbook/.test(r.remotes.upstream ?? '') },
      { id: 'forks-upstream-2', label: 'main of your fork has the news from the original', check: r => hubLog(r, 'main', MINE).length === 3 && hub(r, MINE).branches.main === hub(r, DOCS).branches.main },
      { id: 'forks-upstream-3', label: 'docs/fix-typo in your fork has the fix, and starts from the fresh main', check: r => hubFile(r, 'docs/fix-typo', 'guide.txt', MINE)?.includes('the guide') && hubFile(r, 'docs/fix-typo', 'hours.txt', MINE) !== null },
      { id: 'forks-upstream-4', label: 'main itself has no commits of yours', check: r => hubLog(r, 'docs/fix-typo', MINE).length > 0 && r.branches.main === r.tracking['upstream/main'] },
    ],
  },
}
const MINE = 'https://github.com/you/handbook.git'

export const repoReadme = {
  id: 'repo-readme',
  title: 'A repository people want to open',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'When you apply for a job, someone will open your GitHub for about a minute. They do not start with your code. They read the README, look at the screenshot, click the live link, and look at your commits. An hour of work here often does more than another project.' },
    { t: 'h', text: 'What goes in a README' },
    { t: 'code', file: 'README.md', code: `# Job tracker

Keeps track of the jobs you applied for, so that you never miss a reply.

**[Try it live](https://you.github.io/job-tracker/)**

![The list of applications, filtered by interviews](docs/screenshot.png)

## Features

- Search, filter and sort your applications
- Works with the keyboard and on phones
- Remembers everything in your browser

## Run it yourself

\`\`\`bash
git clone https://github.com/you/job-tracker.git
cd job-tracker
npm install
npm run dev
\`\`\`

## What I learned

Keeping the filters in the address bar was harder than I expected...`, explain: [
      '# Job tracker — one line for the name, and one sentence for what it does and for whom',
      '[Try it live](…) — a link. Put it at the top, because most visitors will never run your code',
      '![…](docs/screenshot.png) — a picture. The text in the brackets describes it for people who cannot see it',
      '```bash — a code block. Test these commands in a fresh folder, exactly as written',
      'What I learned — rare, and interviewers love it: it gives them a question to ask you',
    ]},
    { t: 'h', text: 'Markdown in one minute' },
    { t: 'list', items: [
      '# to ###### make headings',
      '**bold**, *italic*, and `code` between backticks',
      '- makes a list, and - [ ] makes a checkbox',
      '[text](address) is a link. For files in the repo, use a relative path, such as docs/setup.md',
    ]},
    { t: 'h', text: 'The other files' },
    { t: 'list', items: [
      'LICENSE says what others may do with your code. Without one, they may read it, but not use it. MIT is short and allows nearly everything. GitHub adds it for you if you create a file named LICENSE',
      'CONTRIBUTING.md tells helpers how to set up the project and what you expect',
      '.env.example lists the settings that the app needs, without the real values',
    ]},
    { t: 'h', text: 'The page around it' },
    { t: 'p', text: 'Press the gear next to About, on the right of your repository. Add one sentence, the live link and a few topics, such as javascript or accessibility. On your profile, pin your best four to six repositories. For a text on the profile page itself, create a public repository with the same name as your account and write its README.' },
    { t: 'h', text: 'Be honest and tidy' },
    { t: 'p', text: 'Three finished projects are better than twenty beginnings. Make unfinished experiments private. If you followed a tutorial, say so, and say what you added. Reviewers notice, and honesty makes a better impression than silence.' },
    { t: 'tip', text: 'Ask a friend to open your repository and tell you after thirty seconds what the project does. If they cannot, the first two lines need work.' },
  ],
  exercise: {
    task: 'Give this project a front page. Write a README.md with a heading, a sentence of at least 30 characters that says what it does, a link to the live site, and a "## Run it" section with a code block. Add a LICENSE file too. Commit both and push.',
    hint: 'nano README.md opens the editor. A link is [text](https://…). A code block starts and ends with a line of three backticks. The LICENSE can simply say: MIT License, with your name.',
    solution: `nano README.md
# in the editor, for example:
#   # Tea timer
#
#   A small timer that tells you when your tea is ready.
#
#   [Try it live](https://you.github.io/tea-timer/)
#
#   ## Run it
#
#   (three backticks)bash
#   npm start
#   (three backticks)
echo "MIT License. Copyright 2026 Ana Silva" > LICENSE
git add README.md LICENSE
git commit -m "Add a README and a license"
git push`,
    edits: [() => '# Tea timer\n\nA small timer that tells you when your tea is ready.\n\n[Try it live](https://you.github.io/tea-timer/)\n\n## Run it\n\n```bash\nnpm install\nnpm start\n```\n'],
    sim: () => scenario('git init', save('Build the tea timer', { 'index.html': '<h1>Tea timer</h1>', 'timer.js': 'const MINUTES = 3;' }), published()),
    tests: [
      { id: 'repo-readme-1', label: 'README.md on GitHub starts with a heading and explains the project', check: r => { const t = hubFile(r, 'main', 'README.md') ?? ''; return /^# \S/.test(t.trim()) && t.split('\n').some(l => l.length >= 30 && !/^[#[`-]/.test(l)) } },
      { id: 'repo-readme-2', label: 'it has a link', check: r => /\[[^\]]+\]\(https?:\/\/[^)]+\)/.test(hubFile(r, 'main', 'README.md') ?? '') },
      { id: 'repo-readme-3', label: 'it says how to run it, with a code block', check: r => /^## .*run/im.test(hubFile(r, 'main', 'README.md') ?? '') && (hubFile(r, 'main', 'README.md').match(/^```/gm) ?? []).length >= 2 },
      { id: 'repo-readme-4', label: 'there is a LICENSE', check: r => !!hubFile(r, 'main', 'LICENSE')?.trim() },
    ],
  },
}
