// Git lessons: first steps on your own computer.
import { blankTerminal, headHash } from '../../playground/gitEngine.js'
import { commitOf, fileAt, log, messages, save, scenario, write } from '../../playground/git/scenario.js'

export const whatIsGit = {
  id: 'what-is-git',
  title: 'What is Git, really?',
  minutes: 10,
  blocks: [
    { t: 'p', text: 'Imagine writing an essay and saving files like final.doc, final2.doc, FINAL-REAL.doc. Git solves that problem for code: it is a time machine that records snapshots ("commits") of your project so you can rewind, compare, and collaborate without fear.' },
    { t: 'h', text: 'Git vs GitHub' },
    { t: 'p', text: 'Git is a tool that runs on YOUR computer and tracks history. GitHub is a website that hosts Git repositories online so teams can share them. You can use Git without GitHub, and there are other hosts, such as GitLab and Bitbucket. Everything you learn about Git works with all of them.' },
    { t: 'list', items: [
      'Repository (repo) — a folder whose history Git tracks',
      'Commit — a saved snapshot with a message describing the change',
      'Branch — a parallel timeline for experimenting safely',
      'Remote — a copy of the repo hosted elsewhere (like GitHub)',
    ]},
    { t: 'h', text: 'What it does for you' },
    { t: 'list', items: [
      'You broke something: compare with yesterday, or go back to it',
      'You want to try an idea: do it on a branch, and throw it away if it fails',
      'You wonder why a line exists: ask who wrote it, when, and with which message',
      'Five people work on one project: Git combines their work and points out the few places where they disagree',
    ]},
    { t: 'h', text: 'How this track works' },
    { t: 'p', text: 'Most lessons end with a practice terminal. It behaves like real Git, but it lives in this page, so you cannot break anything. Next to it, an x-ray shows what each command changed. When an exercise feels easy, do it again in a real terminal on your computer. Your fingers need the practice as much as your head.' },
    { t: 'tip', text: 'Install Git now, so that you are ready. On Windows, get Git for Windows from git-scm.com; it includes Git Bash, the terminal to use for this track. On a Mac, run git --version and accept the offer to install the tools. On Linux, use your package manager, for example sudo apt install git.' },
  ],
  exercise: {
    task: 'Try the practice terminal. Check which version of Git it has, start a repository, and ask Git for its status. Then write a file named hello.txt with any text in it.',
    hint: 'git --version, git init, git status. Then echo "some text" > hello.txt.',
    solution: `git --version
git init
git status
echo "hello git" > hello.txt`,
    sim: () => scenario(),
    tests: [
      { id: 'what-is-git-1', label: 'this folder is a Git repository', check: r => r.initialized },
      { id: 'what-is-git-2', label: 'hello.txt has some text in it', check: r => r.files['hello.txt']?.trim().length > 0 },
    ],
  },
}

export const terminalBasics = {
  id: 'terminal-basics',
  title: 'The terminal in ten minutes',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'A terminal is a chat with your computer. You type a command, press Enter, and read the answer. Git has buttons in many apps, but every guide, every error message and every job interview uses the commands. You need only about ten of them to be comfortable.' },
    { t: 'h', text: 'Where am I, and what is here?' },
    { t: 'p', text: 'A terminal always stands in one folder. Commands work on that folder unless you say otherwise. Most beginner problems are simply standing in the wrong one.' },
    { t: 'code', lang: 'bash', code: `pwd                 # where am I?
ls                  # what is in here?
ls -a               # also show hidden files, whose names start with a dot
cd projects         # step into a folder
cd ..               # step back out
cd ~                # go to your home folder`, explain: [
      'pwd — print working directory: shows the full path of the folder you are in',
      'ls -a — -a is a flag, a switch that changes what a command does. Here it means "all"',
      'cd .. — two dots mean the folder above this one; one dot means this folder',
      'cd ~ — the wave means your home folder, for example /Users/ana or C:\\Users\\ana',
    ]},
    { t: 'h', text: 'Making and changing things' },
    { t: 'code', lang: 'bash', code: `mkdir my-site               # make a folder
mkdir -p my-site/css        # make a folder inside a folder
echo "Hello" > notes.txt    # write text into a file, replacing what was there
echo "More" >> notes.txt    # add a line at the end instead
cat notes.txt               # show a file
cp notes.txt copy.txt       # copy
mv copy.txt css/            # move, or rename
rm notes.txt                # delete, with no trash bin!`, explain: [
      '> and >> — one arrow replaces the file, two arrows add to it. Mixing them up is a classic way to lose text',
      'mv old new — moving and renaming are the same command',
      'rm notes.txt — the file is gone at once. rm -r deletes a folder with everything in it, so read the line twice',
    ]},
    { t: 'h', text: 'Work faster' },
    { t: 'list', items: [
      'Press ↑ to bring back the last command, and ↑ again for older ones',
      'Press Tab to complete a file name. This also prevents typing mistakes, but it works only in a real terminal',
      'a && b runs b only if a worked',
      'Ctrl+C stops a command that is still running',
      'If the screen shows a colon or (END), you are in a page viewer. Press the space bar to go on and q to leave',
    ]},
    { t: 'h', text: 'Paths' },
    { t: 'p', text: 'css/main.css is a relative path: it starts from where you stand. ~/my-site/css/main.css is an absolute one: it works from anywhere. If a name has a space in it, put quotes around it: cd "my site". Better still, never use spaces in project names.' },
    { t: 'tip', text: 'Read error messages from the end. "cd: my-stie: No such file or directory" tells you exactly what is wrong: there is no folder with that name here, because it is misspelled.' },
  ],
  exercise: {
    task: 'You start in your home folder. Make a folder named my-site and step into it. Make a css folder inside. Create index.html with any text, and css/main.css with any text. Finish while standing in my-site.',
    hint: 'mkdir, then cd. A file inside a folder is written as css/main.css.',
    solution: `mkdir my-site
cd my-site
mkdir css
echo "<h1>My site</h1>" > index.html
echo "h1 { color: teal; }" > css/main.css
ls`,
    sim: () => blankTerminal(),
    tests: [
      { id: 'terminal-basics-1', label: 'you are in a folder named my-site', check: r => r.root === 'my-site' && r.cwd === '' },
      { id: 'terminal-basics-2', label: 'index.html has text in it', check: r => r.root === 'my-site' && r.files['index.html']?.trim().length > 0 },
      { id: 'terminal-basics-3', label: 'css/main.css has text in it', check: r => r.root === 'my-site' && r.files['css/main.css']?.trim().length > 0 },
    ],
  },
}

export const setupConfig = {
  id: 'setup-config',
  title: 'Set up Git once, properly',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'Git writes your name and email into every commit you make, so it asks for them before the first one. Five minutes of setup now saves a lot of small annoyances later. You do this once per computer.' },
    { t: 'code', lang: 'bash', code: `git config --global user.name "Ana Silva"
git config --global user.email "ana@example.com"
git config --global init.defaultBranch main
git config --global core.editor "code --wait"

git config --list        # check everything
git config user.name     # check one value`, explain: [
      '--global — for every project on this computer. Without it, the setting is only for the repository you are in',
      'user.name and user.email — stamped on each commit. Use the email of your GitHub account, so that GitHub shows your picture next to your work',
      'init.defaultBranch main — new repositories start on a branch named main. Older versions of Git still say master',
      'core.editor — the editor Git opens when it needs text from you. "code --wait" is VS Code; "nano" is a simple one in the terminal',
    ]},
    { t: 'tip', text: 'Stuck in a strange screen after git commit? That is Vim, the editor Git uses if you never chose one. Press Esc, type :q! and press Enter to leave.' },
    { t: 'h', text: 'Keep your email private' },
    { t: 'p', text: 'Anyone can read the email in a public commit. If you mind, open GitHub, then Settings, then Emails, and turn on "Keep my email addresses private". GitHub shows you an address that ends in @users.noreply.github.com. Use that one as your user.email.' },
    { t: 'h', text: 'Good settings to have' },
    { t: 'code', lang: 'bash', code: `git config --global pull.rebase true
git config --global push.autoSetupRemote true
git config --global fetch.prune true
git config --global merge.conflictStyle zdiff3`, explain: [
      'pull.rebase true — when you pull, put your new commits on top instead of making a merge commit. The lesson on fetch and pull explains why',
      'push.autoSetupRemote true — the first git push of a branch just works, without -u',
      'fetch.prune true — forget branches that were deleted on GitHub',
      'merge.conflictStyle zdiff3 — conflicts also show what the text was before either side changed it',
    ]},
    { t: 'h', text: 'Shortcuts' },
    { t: 'p', text: 'An alias is your own name for a longer command. Start with two or three that you use every day.' },
    { t: 'code', lang: 'bash', code: `git config --global alias.st status
git config --global alias.last "log -1 --stat"
git config --global alias.lg "log --oneline --graph --all"

git lg      # now the same as git log --oneline --graph --all` },
    { t: 'h', text: 'Line endings, if you use Windows' },
    { t: 'p', text: 'Windows and other systems end lines of text differently, and that can make a whole file look changed. Git for Windows handles it if you keep the option that it suggests while installing. For a team, add a file named .gitattributes with the single line * text=auto, so that everyone gets the same behaviour.' },
  ],
  exercise: {
    task: 'This computer has never seen Git before: try git commit in it and read the error. Then set your name, your email and the default branch main for all projects, and make an alias lg for log --oneline --graph --all.',
    hint: 'Each one is git config --global key value. Put a value with spaces in quotes. The key of the alias is alias.lg.',
    solution: `git commit -m "First try"
git config --global user.name "Ana Silva"
git config --global user.email "ana@example.com"
git config --global init.defaultBranch main
git config --global alias.lg "log --oneline --graph --all"
git config --list`,
    sim: () => scenario('git init', 'echo "hello" > notes.txt', 'git add .', r => { r.config = {} }),
    tests: [
      { id: 'setup-config-1', label: 'your name is set for all projects', check: r => !!r.config['user.name'] },
      { id: 'setup-config-2', label: 'your email is set for all projects', check: r => /.+@.+/.test(r.config['user.email'] ?? '') },
      { id: 'setup-config-3', label: 'new repositories start on main', check: r => r.config['init.defaultBranch'] === 'main' },
      { id: 'setup-config-4', label: 'git lg shows the whole history as a graph', check: r => ['log', '--oneline', '--graph', '--all'].every(w => r.config['alias.lg']?.includes(w)) },
    ],
  },
}

export const firstRepo = {
  id: 'first-repo',
  title: 'Your first repository',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'Every Git journey starts with git init. It creates a hidden .git folder — that folder IS the time machine. Delete it and the history is gone (the files stay).' },
    { t: 'code', lang: 'bash', code: `mkdir my-first-repo\ncd my-first-repo\ngit init\n# Initialized empty Git repository ...`, explain: [
      'mkdir my-first-repo — make directory: creates a new empty folder',
      'cd my-first-repo — change directory: step inside it (your terminal now "stands" there)',
      'git init — creates the hidden .git folder; from now on Git can track everything in here',
      '# Initialized empty... — lines starting with # are comments/output, not commands you type',
    ]},
    { t: 'h', text: 'The three zones' },
    { t: 'p', text: 'Files move through three zones: the working directory (your actual files), the staging area (changes you have marked to be saved), and the repository (permanent snapshots). "git add" stages, "git commit" snapshots.' },
    { t: 'code', lang: 'bash', code: `echo "# My Project" > README.md\ngit status          # see what changed (red = unstaged)\ngit add README.md   # stage it (turns green)\ngit commit -m "Add README"   # save the snapshot`, explain: [
      'echo "..." > README.md — writes that text into a new file called README.md (the > means "into this file")',
      'git status — asks Git "what changed?" — untracked/modified files show in red',
      'git add README.md — moves the file into the staging area: "include THIS in my next snapshot"',
      'git commit -m "..." — takes the snapshot; -m attaches the message describing what and why',
    ]},
    { t: 'h', text: 'Why is there a middle zone?' },
    { t: 'p', text: 'Think of packing a parcel. Your desk is full of things (the working directory). You put a few of them in the box (staging), check what is inside, and only then close it and write the label (commit). Because of the box, one messy afternoon can become three tidy commits.' },
    { t: 'p', text: 'One detail surprises everyone: git add takes a copy of the file as it is at that moment. If you edit the file again afterwards, the new edits are not in the box. Run git add again to include them.' },
    { t: 'h', text: 'The words that git status uses' },
    { t: 'list', items: [
      'Untracked: a new file that Git has never been told about',
      'Changes not staged for commit: Git knows this file, and you edited it since',
      'Changes to be committed: in the box, ready for the next commit',
      'Nothing to commit, working tree clean: everything is saved',
    ]},
    { t: 'tip', text: 'Run git status constantly. It is the "where am I?" command and it always suggests what to do next.' },
  ],
  exercise: {
    task: 'You are in your home folder. Create a folder called practice-repo, start a repository in it, add a file notes.txt with one line of text, and make your first commit.',
    hint: 'mkdir → cd → init → create file → add → commit. Run git status between the steps and watch the x-ray.',
    solution: `mkdir practice-repo && cd practice-repo
git init
echo "learning git" > notes.txt
git add notes.txt
git commit -m "Add first notes"`,
    sim: () => blankTerminal(),
    tests: [
      { id: 'first-repo-1', label: 'practice-repo is a Git repository, and you are in it', check: r => r.root === 'practice-repo' && r.initialized },
      { id: 'first-repo-2', label: 'notes.txt is saved in a commit', check: r => !!fileAt(r, 'HEAD', 'notes.txt')?.trim() },
      { id: 'first-repo-3', label: 'nothing is left to commit', check: r => !!headHash(r) && r.staged.length === 0 && r.files['notes.txt'] === fileAt(r, 'HEAD', 'notes.txt') },
    ],
  },
}

export const goodCommits = {
  id: 'good-commits',
  title: 'Commits people thank you for',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'A commit is a message to the future: to your team next week, and to you in six months, at night, looking for the change that broke the shop. Two habits make the difference. Each commit does one thing, and its message says why.' },
    { t: 'h', text: 'One commit, one idea' },
    { t: 'p', text: 'If you need the word "and" to describe a commit, it is probably two. Small commits are easier to review, and you can undo one without losing the other. Say you fixed a price bug and also renamed some CSS classes. Stage the files of one job, commit, and then do the same for the other.' },
    { t: 'code', lang: 'bash', code: `git status
git add cart.js
git commit -m "Charge the discount only once"

git add style.css
git commit -m "Rename the button classes to match the design"` },
    { t: 'h', text: 'When both changes are in one file' },
    { t: 'p', text: 'In real Git, git add -p walks through a file piece by piece and asks about each one. Answer y to stage it, n to leave it, s to split it into smaller pieces and q to stop. VS Code does the same: select lines, right-click, and choose Stage Selected Ranges.' },
    { t: 'code', lang: 'bash', code: `git add -p cart.js
# Stage this hunk [y,n,q,a,d,s,e,?]?

git diff --staged     # always check what is in the box before you close it` },
    { t: 'h', text: 'A message with a title and a reason' },
    { t: 'code', lang: 'text', code: `Charge the discount only once

The cart applied the coupon when an item was added and again at
checkout, so customers paid too little. Apply it only at checkout.

Fixes #42`, explain: [
      'Charge the discount only once — the title: under about 50 characters, no full stop, written like an order ("Add", "Fix", "Remove")',
      '(empty line) — separates the title from the rest. Many tools depend on it',
      'The cart applied… — the body: what was wrong and why this is the answer. The code already shows how',
      'Fixes #42 — GitHub closes issue 42 when this reaches the main branch',
    ]},
    { t: 'p', text: 'A handy test: the title should complete the sentence "If you apply this commit, it will…". "Charge the discount only once" works. "Fixed stuff" does not.' },
    { t: 'p', text: 'Write longer messages in an editor: run git commit without -m. In the terminal, a second -m adds a body.' },
    { t: 'h', text: 'Conventional Commits' },
    { t: 'p', text: 'Many teams put a type in front, which lets tools write the list of changes for a release. Follow what the project already does: read its history before your first commit.' },
    { t: 'code', lang: 'text', code: `feat: add dark mode switch
fix: stop the menu closing on scroll
docs: explain how to run the tests
refactor: move price rules to their own file
feat!: remove the old login page      (the ! warns of a breaking change)` },
    { t: 'tip', text: 'Commit when something works, not when the day ends. A good rhythm is several commits an hour, not one huge commit on Friday.' },
  ],
  exercise: {
    task: 'Two jobs are mixed up in this folder: cart.js has a bug fix, and README.md has new instructions. Save them as two separate commits. Give each one a title of 10 to 60 characters that starts with a capital letter or a type such as "fix:", and has no full stop at the end.',
    hint: 'git diff shows what changed in each file. Add one file, commit it, then add the other.',
    solution: `git diff
git add cart.js
git commit -m "Charge the discount only once"
git add README.md
git commit -m "Explain how to start the shop"
git log --stat`,
    sim: () => scenario('git init', save('Start the shop', {
      'cart.js': ['export function total(price, discount) {', '  return price - discount - discount;', '}'],
      'README.md': '# Shop',
    }), write('cart.js', 'export function total(price, discount) {', '  return price - discount;', '}'),
    write('README.md', '# Shop', '', 'Run npm start to open the shop.')),
    tests: [
      { id: 'good-commits-1', label: 'one commit changes only cart.js', check: r => onlyCommit(r, 'cart.js') },
      { id: 'good-commits-2', label: 'one commit changes only README.md', check: r => onlyCommit(r, 'README.md') },
      { id: 'good-commits-3', label: 'both titles follow the rules', check: r => { const mine = messages(r).slice(0, -1).map(m => m.split('\n')[0]); return mine.length === 2 && mine.every(m => m.length >= 10 && m.length <= 60 && /^([A-Z]|[a-z]+(\(.+\))?!?: \w)/.test(m) && !m.endsWith('.')) } },
    ],
  },
}
const filesOf = (r, c) => { const from = r.commits[c.parents[0]]?.tree ?? {}; return [...new Set([...Object.keys(from), ...Object.keys(c.tree)])].filter(f => from[f] !== c.tree[f]) }
const onlyCommit = (r, file) => log(r).some(c => c.parents.length && filesOf(r, c).join() === file) && r.files[file] === fileAt(r, 'HEAD', file)

export const gitignore = {
  id: 'gitignore',
  title: '.gitignore & good habits',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'Some files should never be committed: dependencies (node_modules), build output (dist), secrets (.env). List them in a .gitignore file at the repo root. Git then acts as if they were not there.' },
    { t: 'code', file: '.gitignore', code: `# things npm install or npm run build can make again
node_modules/
dist/

# secrets and local settings
.env
.env.*
!.env.example

# noise
*.log
.DS_Store`, explain: [
      'node_modules/ — the slash at the end means a folder, anywhere in the project',
      '.env.* — the star matches any text, so this covers .env.local and .env.production',
      '!.env.example — an exclamation mark brings something back. This example file holds only the names of the settings, so teammates know what to fill in',
      '*.log — every file that ends in .log',
      '/build — not used here, but a slash at the start means "only at the top of the project"',
    ]},
    { t: 'h', text: 'The trap: it is already tracked' },
    { t: 'p', text: '.gitignore only affects files that Git does not track yet. If you committed a file earlier, adding it to .gitignore changes nothing. Tell Git to stop tracking it, but keep it on your disk:' },
    { t: 'code', lang: 'bash', code: `git rm --cached .env
git commit -m "Stop tracking .env"`, explain: [
      'git rm --cached — removes the file from the next snapshot. Without --cached, it would also delete the file from your folder',
      'the old commits — still contain it! If it held a password, that password is no longer secret. A later lesson shows what to do',
    ]},
    { t: 'h', text: 'Which rule is hiding my file?' },
    { t: 'code', lang: 'bash', code: `git status --ignored
git check-ignore -v debug.log
# .gitignore:11:*.log    debug.log` },
    { t: 'p', text: 'For files that only you have, such as those of your editor or your Mac, use a personal list for all projects: git config --global core.excludesFile ~/.gitignore_global.' },
    { t: 'h', text: 'Habits worth having' },
    { t: 'list', items: [
      'Make .gitignore the first file of every project, before the first git add .',
      'Do not write it from scratch: GitHub offers a ready one for each language when you create a repo, and project tools such as Vite make one for you',
      'Never commit passwords or API keys; use .env + .gitignore',
      'Commit package-lock.json. It looks like noise, but it gives everyone the same versions',
    ]},
  ],
  exercise: {
    task: 'Someone ran git add . too early: .env is already in the history, and debug.log and node_modules are lying around. Write a .gitignore for .env, *.log and node_modules/, stop tracking .env without deleting it, and commit both changes.',
    hint: 'echo ".env" > .gitignore starts the file and >> adds lines. Then git rm --cached .env, git add .gitignore and commit.',
    solution: `echo ".env" > .gitignore
echo "*.log" >> .gitignore
echo "node_modules/" >> .gitignore
git rm --cached .env
git add .gitignore
git commit -m "Ignore secrets, logs and packages"
git status`,
    sim: () => scenario('git init', save('Start the app', { 'app.js': 'console.log("app");', '.env': 'API_KEY=abc123' }),
      write('debug.log', 'started', 'crashed'), write('node_modules/left-pad/index.js', 'module.exports = 1;')),
    tests: [
      { id: 'gitignore-1', label: '.gitignore is committed and covers all three', check: r => ['.env', '*.log', 'node_modules'].every(p => fileAt(r, 'HEAD', '.gitignore')?.includes(p)) },
      { id: 'gitignore-2', label: 'the newest commit no longer has .env', check: r => fileAt(r, 'HEAD', '.env') === null },
      { id: 'gitignore-3', label: '.env is still in your folder', check: r => '.env' in r.files && fileAt(r, 'HEAD', '.env') === null },
      { id: 'gitignore-4', label: 'no log or package was committed along with it', check: r => fileAt(r, 'HEAD', '.gitignore') !== null && !Object.keys(commitOf(r, 'HEAD').tree).some(f => /\.log$|node_modules/.test(f)) },
    ],
  },
}
