import { gitBook, githubDocs } from './sites.js'

export default {
  cheats: [
    {
      title: 'Start a project',
      rows: [
        ['git config --global user.name "Ada"', 'Set the name on your commits. Do the same with user.email.'],
        ['git init', 'Start tracking the folder you are in'],
        ['git clone <url>', 'Copy a project from GitHub, with its whole history'],
        ['git status', 'See what changed and what is ready to commit. Run it often.'],
      ],
    },
    {
      title: 'Save your work',
      rows: [
        ['git add <file>', 'Get one file ready to commit'],
        ['git add .', 'Get every change in this folder ready'],
        ['git add -p', 'Choose which parts of a file to commit'],
        ['git commit -m "Add login form"', 'Save a snapshot with a message'],
        ['git commit --amend', 'Redo the last commit. Only before you push it.'],
      ],
    },
    {
      title: 'Look around',
      rows: [
        ['git log --oneline --graph --all', 'See the history of every branch, one line each'],
        ['git diff', 'See changes you have not added yet'],
        ['git diff --staged', 'See changes that are ready to commit'],
        ['git show <commit>', 'See what one commit changed'],
        ['git blame <file>', 'See who last changed each line, and in which commit'],
      ],
    },
    {
      title: 'Branches',
      rows: [
        ['git switch -c login', 'Make a branch called login and move to it'],
        ['git switch main', 'Move to an existing branch'],
        ['git branch', 'List your branches'],
        ['git merge login', 'Bring the login branch into the branch you are on'],
        ['git merge --abort', 'Cancel a merge that went wrong'],
        ['git branch -d login', 'Delete a branch that is already merged'],
      ],
    },
    {
      title: 'Undo',
      rows: [
        ['git restore <file>', 'Throw away changes you have not added. This cannot be undone.'],
        ['git restore --staged <file>', 'Take a file out of the next commit and keep your changes'],
        ['git revert <commit>', 'Undo a commit by adding a new one. Safe after a push.'],
        ['git reset --soft HEAD~1', 'Remove the last commit and keep its changes ready to commit'],
        ['git stash', 'Put unfinished work aside. git stash pop brings it back.'],
        ['git reflog', 'List everywhere you have been, to find a lost commit'],
      ],
    },
    {
      title: 'Work with GitHub',
      rows: [
        ['git remote -v', 'See which address this project pushes to'],
        ['git push -u origin login', 'Upload a new branch for the first time'],
        ['git push', 'Upload new commits after that'],
        ['git fetch', 'Download new commits without changing your files'],
        ['git pull', 'Download new commits and merge them into your branch'],
      ],
    },
  ],
  fixes: [
    {
      see: 'fatal: not a git repository (or any of the parent directories): .git',
      why: 'You are in the wrong folder, or this project has no repository yet.',
      fix: 'Run `pwd` to see where you are and `cd` into your project. If it is a new project, run `git init`.',
    },
    {
      see: 'Author identity unknown. Please tell me who you are.',
      why: 'Git puts a name and an email on every commit, and you have not set yours.',
      fix: 'Run `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`, then commit again.',
    },
    {
      see: 'fatal: The current branch login has no upstream branch.',
      why: 'The branch is only on your computer, so Git does not know where to push it.',
      fix: 'Run `git push -u origin login` once. After that, `git push` is enough.',
    },
    {
      see: '! [rejected] main -> main (fetch first)',
      why: 'GitHub has commits that you do not have. Pushing would lose them.',
      fix: 'Run `git pull`, fix any conflicts, then push again. Do not use `--force` on a branch other people share.',
    },
    {
      see: 'CONFLICT (content): Merge conflict in index.html',
      why: 'Both branches changed the same lines, so Git needs you to choose.',
      fix: 'Open the file and find `<<<<<<<`. Keep the lines you want, delete the three marker lines, then run `git add` and `git commit`.',
    },
    {
      see: 'error: Your local changes to the following files would be overwritten by merge',
      why: 'You have unsaved work in a file that Git is about to change.',
      fix: 'Commit your work, or run `git stash`, pull, and then `git stash pop`.',
    },
    {
      see: "You are in 'detached HEAD' state.",
      why: 'You are looking at an old commit, not at a branch. New commits made here are easy to lose.',
      fix: 'Run `git switch -` to go back. To keep work you did here, run `git switch -c new-branch-name` first.',
    },
    {
      see: 'remote: Invalid username or token. Password authentication is not supported for Git operations.',
      why: 'GitHub does not accept your account password in the terminal.',
      fix: 'Use a personal access token in place of the password, or set up an SSH key. Both guides are in the links below.',
    },
    {
      see: 'git@github.com: Permission denied (publickey).',
      why: 'The project uses an SSH address, but GitHub does not know your SSH key.',
      fix: 'Add your key to GitHub, or switch to the web address with `git remote set-url origin https://github.com/you/project.git`.',
    },
    {
      see: 'fatal: refusing to merge unrelated histories',
      why: 'You ran `git init` on your computer and also let GitHub create a README, so there are two separate histories.',
      fix: 'Run `git pull origin main --allow-unrelated-histories` once. Next time, create the GitHub repository empty.',
    },
  ],
  links: [
    { kind: 'Look it up', title: 'Pro Git', url: gitBook('Getting-Started-About-Version-Control'), note: 'The official Git book, free to read. Chapters 1 to 3 cover daily work.' },
    { kind: 'Look it up', title: 'GitHub: create a pull request', url: githubDocs('pull-requests/how-tos/create-pull-requests/creating-a-pull-request'), note: 'The exact steps, kept up to date by GitHub.' },
    { kind: 'Look it up', title: 'GitHub: personal access tokens', url: githubDocs('authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens'), note: 'What to use in the terminal in place of your password.' },
    { kind: 'Look it up', title: 'GitHub: set up an SSH key', url: githubDocs('authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent'), note: 'Sign in once per computer and never type a token again.' },
    { kind: 'Practise', title: 'Learn Git Branching', url: 'https://learngitbranching.js.org/', note: 'Puzzles that draw your branches as you type. The best way to understand merging and rebasing.' },
    { kind: 'Tools', title: 'Ready-made .gitignore files', url: 'https://github.com/github/gitignore', note: 'Find your language or tool and copy the file. For this site’s tracks, start with Node.' },
    { kind: 'Tools', title: 'Conventional Commits', url: 'https://www.conventionalcommits.org/en/v1.0.0/', note: 'A popular pattern for commit messages, such as feat: and fix:.' },
    { kind: 'Go further', title: 'Dangit, Git!?!', url: 'https://dangitgit.com/en', note: 'Short recipes for common accidents. Bookmark it before you need it.' },
    { kind: 'Go further', title: 'Reset demystified', url: gitBook('Git-Tools-Reset-Demystified'), note: 'Explains the difference between soft, mixed and hard reset with pictures.' },
  ],
  projects: [
    {
      title: 'A learning journal', level: 'Starter',
      brief: 'Keep a public repository of notes on what you learn, one short file per topic.',
      must: ['At least ten commits, each about one thing', 'A README that lists and links to every note', 'A .gitignore that keeps system files out', 'Every commit message starts with a verb, such as Add or Fix'],
      stretch: 'Write each new note on its own branch and merge it with a pull request.',
    },
    {
      title: 'Break it, then rescue it', level: 'Next step',
      brief: 'Make a practice repository, cause five common accidents on purpose, and write down how you got out of each one.',
      must: ['A merge conflict, solved by hand', 'A commit made on the wrong branch, then moved', 'A pushed commit undone with git revert', 'A commit lost with git reset --hard, then found with git reflog', 'A RESCUE.md that explains each fix in your own words'],
      stretch: 'Swap repositories with a friend and use only their RESCUE.md to fix the same accidents.',
    },
    {
      title: 'Your first open source contribution', level: 'Portfolio',
      brief: 'Improve a real project that you use, even if it is only a clearer sentence in its documentation.',
      must: ['Read its CONTRIBUTING file before you start', 'Work on a branch in your own fork', 'Open a small pull request that explains why the change helps', 'Reply politely to every review comment'],
      stretch: 'Fix an issue labelled "good first issue".',
    },
  ],
  lessons: {
    'what-is-git': [['Pro Git: what is Git?', gitBook('Getting-Started-What-is-Git%3F')]],
    'first-repo': [['Pro Git: recording changes', gitBook('Git-Basics-Recording-Changes-to-the-Repository')], ['Pro Git: first-time setup', gitBook('Getting-Started-First-Time-Git-Setup')]],
    'reading-history': [['Pro Git: viewing the commit history', gitBook('Git-Basics-Viewing-the-Commit-History')]],
    branches: [['Pro Git: branches in a nutshell', gitBook('Git-Branching-Branches-in-a-Nutshell')], ['Practise: Learn Git Branching', 'https://learngitbranching.js.org/']],
    merging: [['Pro Git: basic branching and merging', gitBook('Git-Branching-Basic-Branching-and-Merging')], ['GitHub: resolve a conflict in the terminal', githubDocs('pull-requests/how-tos/merge-and-close-pull-requests/resolving-a-merge-conflict-using-the-command-line')]],
    undo: [['Pro Git: undoing things', gitBook('Git-Basics-Undoing-Things')], ['Dangit, Git!?! recipes', 'https://dangitgit.com/en']],
    remotes: [['Pro Git: working with remotes', gitBook('Git-Basics-Working-with-Remotes')], ['GitHub: personal access tokens', githubDocs('authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens')]],
    'pull-requests': [['GitHub: about pull requests', githubDocs('pull-requests/get-started/about-pull-requests')], ['GitHub: review proposed changes', githubDocs('pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request')]],
    gitignore: [['Ready-made .gitignore files', 'https://github.com/github/gitignore'], ['Conventional Commits', 'https://www.conventionalcommits.org/en/v1.0.0/']],
  },
}
