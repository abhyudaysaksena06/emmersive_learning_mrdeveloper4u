export default {
  id: 'git',
  name: 'Git & GitHub',
  color: 'git',
  emoji: '🌱',
  tagline: 'Version control — the first superpower every developer earns.',
  level: 'Beginner → Intermediate',
  modules: [
    {
      title: 'Why version control exists',
      lessons: [
        {
          id: 'what-is-git',
          title: 'What is Git, really?',
          minutes: 8,
          blocks: [
            { t: 'p', text: 'Imagine writing an essay and saving files like final.doc, final2.doc, FINAL-REAL.doc. Git solves that problem for code: it is a time machine that records snapshots ("commits") of your project so you can rewind, compare, and collaborate without fear.' },
            { t: 'h', text: 'Git vs GitHub' },
            { t: 'p', text: 'Git is a tool that runs on YOUR computer and tracks history. GitHub is a website that hosts Git repositories online so teams can share them. You can use Git without GitHub — but together they power almost all modern software.' },
            { t: 'list', items: [
              'Repository (repo) — a folder whose history Git tracks',
              'Commit — a saved snapshot with a message describing the change',
              'Branch — a parallel timeline for experimenting safely',
              'Remote — a copy of the repo hosted elsewhere (like GitHub)',
            ]},
            { t: 'tip', text: 'Install Git from git-scm.com, then run "git --version" in a terminal to confirm it works.' },
          ],
          exercise: {
            task: 'Install Git, then open a terminal and run the commands to set your identity (Git stamps every commit with it).',
            hint: 'Use git config --global for user.name and user.email.',
            solution: `git config --global user.name "Your Name"\ngit config --global user.email "you@example.com"\ngit config --list   # verify`,
          },
        },
        {
          id: 'first-repo',
          title: 'Your first repository',
          minutes: 12,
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
            { t: 'code', lang: 'bash', code: `echo "# My Project" > README.md\ngit status          # see what changed (red = unstaged)\ngit add README.md   # stage it (turns green)\ngit commit -m "Add README"   # snapshot it forever`, explain: [
              'echo "..." > README.md — writes that text into a new file called README.md (the > means "into this file")',
              'git status — asks Git "what changed?" — untracked/modified files show in red',
              'git add README.md — moves the file into the staging area: "include THIS in my next snapshot"',
              'git commit -m "..." — takes the snapshot; -m attaches the message describing what and why',
            ]},
            { t: 'tip', text: 'Run git status constantly. It is the "where am I?" command and it always suggests what to do next.' },
          ],
          exercise: {
            task: 'Create a repo called practice-repo, add a file notes.txt with one line of text, and make your first commit.',
            hint: 'init → create file → add → commit.',
            solution: `mkdir practice-repo && cd practice-repo\ngit init\necho "learning git" > notes.txt\ngit add notes.txt\ngit commit -m "Add first notes"`,
          },
        },
        {
          id: 'reading-history',
          title: 'Reading history: log & diff',
          minutes: 10,
          blocks: [
            { t: 'p', text: 'A time machine is useless if you cannot see the timeline. git log lists commits newest-first; git diff shows exactly which lines changed.' },
            { t: 'code', lang: 'bash', code: `git log --oneline          # compact history\ngit log --oneline --graph  # visualize branches\ngit diff                   # unstaged changes\ngit diff --staged          # staged changes\ngit show HEAD              # what the last commit changed`, explain: [
              'git log --oneline — one commit per line: short hash + message, newest first',
              '--graph — adds ASCII lines showing how branches split and merge',
              'git diff — shows the exact lines you changed but have NOT staged yet',
              'git diff --staged — same, but for what IS staged (what the next commit will contain)',
              'git show HEAD — HEAD = "where I am now"; shows the full change of the latest commit',
            ]},
            { t: 'p', text: 'Every commit has a hash like a1b2c3d — its unique ID. HEAD is a pointer meaning "where you are right now", usually the latest commit of your current branch.' },
          ],
          exercise: {
            task: 'Edit notes.txt, view the diff before staging, then commit and confirm two commits exist in the log.',
            hint: 'git diff before git add, then git log --oneline.',
            solution: `echo "second line" >> notes.txt\ngit diff\ngit add notes.txt\ngit commit -m "Add second line"\ngit log --oneline   # should show 2 commits`,
          },
        },
      ],
    },
    {
      title: 'Branching & merging',
      lessons: [
        {
          id: 'branches',
          title: 'Branches: parallel universes',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'A branch is a movable label pointing at a commit. Creating one is instant and free. The convention: main holds working code; you build features on side branches, then merge them in.' },
            { t: 'h', text: 'Two ways to create a branch' },
            { t: 'p', text: 'Important distinction: "git branch <name>" only CREATES the branch — you stay where you are. "git switch -c <name>" creates it AND moves you onto it in one step. Use the first when you\'re preparing branches for later; use the second when you\'re about to start working on it right now.' },
            { t: 'code', lang: 'bash', code: `git branch                 # list branches (* marks where you are)\n\ngit branch feature/nav     # create ONLY — you are still on main!\ngit branch                 # proof:\n#   feature/nav\n# * main                   ← still here\n\ngit switch feature/nav     # now move onto it (separate step)\n\n# or do both at once:\ngit switch -c feature/footer   # create + switch in one command`, explain: [
              'git branch — with no name: lists all branches; the * shows your current one',
              'git branch feature/nav — creates the branch as a bookmark at the current commit, WITHOUT moving you',
              'git switch feature/nav — moves you onto an existing branch (your files update to match it)',
              'git switch -c name — shorthand: -c means "create", so this creates AND switches in one go',
            ]},
            { t: 'p', text: 'When you switch branches, Git rewrites your working directory to match that branch. This feels like magic the first time: your edits from the feature branch vanish from view on main, and reappear when you switch back.' },
            { t: 'tip', text: 'Name branches by purpose: feature/login, fix/navbar-overlap, docs/readme.' },
          ],
          exercise: {
            task: 'In practice-repo, create branch feature/ideas, add ideas.txt with 3 project ideas, commit, and switch back to main. Confirm ideas.txt disappears on main.',
            hint: 'git switch -c creates and moves in one step.',
            solution: `git switch -c feature/ideas\nprintf "app\\nsite\\ngame\\n" > ideas.txt\ngit add ideas.txt && git commit -m "Add ideas"\ngit switch main\nls   # no ideas.txt here — it lives on the branch`,
          },
        },
        {
          id: 'merging',
          title: 'Merging & resolving conflicts',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'Merging brings a branch\'s commits into another. If the branches touched different lines, Git merges automatically. If they edited the SAME lines, Git stops and asks you to decide — a merge conflict. Conflicts are normal, not scary.' },
            { t: 'code', lang: 'bash', code: `git switch main\ngit merge feature/ideas    # bring ideas into main` },
            { t: 'h', text: 'Anatomy of a conflict' },
            { t: 'code', lang: 'text', code: `<<<<<<< HEAD\nversion of the line on main\n=======\nversion of the line on your branch\n>>>>>>> feature/ideas` },
            { t: 'p', text: 'To resolve: open the file, delete the markers, keep the text you want (or a combination), then git add the file and git commit. Done.' },
          ],
          exercise: {
            task: 'Deliberately create a conflict: edit line 1 of notes.txt differently on main and on a new branch, merge, and resolve it.',
            hint: 'Commit a change to the same line on both branches before merging.',
            solution: `git switch -c fix/title\n# edit line 1, commit\ngit switch main\n# edit line 1 differently, commit\ngit merge fix/title        # CONFLICT!\n# open notes.txt, fix markers, then:\ngit add notes.txt\ngit commit -m "Merge fix/title, resolve conflict"`,
          },
        },
        {
          id: 'undo',
          title: 'Undoing things safely',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'Git rarely loses data — most "disasters" are recoverable. Learn the right undo for each situation.' },
            { t: 'list', items: [
              'git restore file.txt — discard unstaged edits to a file',
              'git restore --staged file.txt — unstage (keep the edits)',
              'git commit --amend — fix the last commit message or add a forgotten file',
              'git revert <hash> — undo a commit by creating an opposite commit (safe for shared history)',
              'git reset --hard <hash> — move the branch back in time (destructive: local only!)',
            ]},
            { t: 'tip', text: 'Rule of thumb: on shared branches use revert; reset --hard only on work nobody else has pulled.' },
          ],
          exercise: {
            task: 'Make a bad commit (add a file called mistake.txt), then undo it with git revert.',
            hint: 'Find its hash with git log --oneline first.',
            solution: `echo oops > mistake.txt\ngit add . && git commit -m "Bad commit"\ngit log --oneline          # copy the hash\ngit revert <hash>          # creates an undo commit`,
          },
        },
      ],
    },
    {
      title: 'GitHub & collaboration',
      lessons: [
        {
          id: 'remotes',
          title: 'Push, pull, clone',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'A remote is a bookmarked URL of another copy of your repo — by convention named origin. You push commits up to it and pull others\' commits down from it.' },
            { t: 'code', lang: 'bash', code: `# connect a local repo to a new GitHub repo\ngit remote add origin https://github.com/YOU/practice-repo.git\ngit push -u origin main    # -u remembers the pairing\n\n# get someone else's project\ngit clone https://github.com/user/cool-project.git\n\n# update your copy later\ngit pull`, explain: [
              'git remote add origin <url> — bookmarks the GitHub URL under the nickname "origin"',
              'git push -u origin main — uploads your main branch commits; -u links local main ↔ remote main so future pushes are just "git push"',
              'git clone <url> — downloads a full copy of a repo, history included, into a new folder',
              'git pull — fetches new commits from the remote and merges them into your current branch',
            ]},
            { t: 'h', text: 'Signing in the first time you push' },
            { t: 'p', text: 'GitHub has to know it is you before it accepts a push, and it does not take your account password in the terminal. Set up one of these once, and your computer remembers it.' },
            { t: 'list', items: [
              'Windows: Git for Windows includes Git Credential Manager. Your first push opens a browser window; sign in and approve it',
              'Any system: install the GitHub CLI from cli.github.com, run "gh auth login", choose HTTPS, and follow the browser steps',
              'Asked for a password anyway? Paste a personal access token instead (GitHub → Settings → Developer settings). Treat it like a password and never commit it',
            ]},
            { t: 'p', text: 'clone = download repo + full history. pull = fetch new commits and merge them into your branch. push = upload your commits.' },
          ],
          exercise: {
            task: 'Create an empty repo on GitHub, connect your practice-repo to it, and push. Refresh the GitHub page to see your files.',
            hint: 'GitHub shows you the exact remote add + push commands after you create the repo. If the push asks who you are, see "Signing in" above.',
            solution: `git remote add origin https://github.com/YOU/practice-repo.git\ngit branch -M main\ngit push -u origin main`,
          },
        },
        {
          id: 'pull-requests',
          title: 'Pull requests & team workflow',
          minutes: 14,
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
            { t: 'h', text: 'Writing good commit messages' },
            { t: 'code', lang: 'text', code: `# good — says what & why\nAdd debounce to search input to cut API spam\n\n# bad — says nothing\nfix stuff` },
            { t: 'tip', text: 'Fork + PR is how you contribute to open source: fork the repo to your account, clone your fork, branch, push, then open a PR against the original.' },
          ],
          exercise: {
            task: 'Push a branch with a small change to your GitHub repo and open your first pull request, then merge it yourself.',
            hint: 'GitHub shows a "Compare & pull request" button right after you push a branch.',
            solution: `git switch -c docs/readme\n# improve README.md, commit\ngit push -u origin docs/readme\n# then on GitHub: open PR → review → Merge → delete branch\ngit switch main && git pull`,
          },
        },
        {
          id: 'gitignore',
          title: '.gitignore & good habits',
          minutes: 8,
          blocks: [
            { t: 'p', text: 'Some files should never be committed: dependencies (node_modules), build output (dist), secrets (.env). List them in a .gitignore file at the repo root.' },
            { t: 'code', file: '.gitignore', code: `node_modules/\ndist/\n.env\n*.log\n.DS_Store` },
            { t: 'list', items: [
              'Commit early, commit often — small commits are easy to review and revert',
              'Never commit passwords or API keys; use .env + .gitignore',
              'Pull before you push to avoid surprise conflicts',
              'One branch = one purpose',
            ]},
          ],
          exercise: {
            task: 'Add a .gitignore to practice-repo that ignores *.log files. Create test.log and confirm git status does not list it.',
            hint: 'The pattern *.log matches any log file.',
            solution: `echo "*.log" > .gitignore\necho hello > test.log\ngit status   # test.log is invisible; .gitignore is listed\ngit add .gitignore && git commit -m "Add gitignore"`,
          },
        },
      ],
    },
  ],
}
