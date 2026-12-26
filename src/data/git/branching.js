// Git lessons: branches, merges, conflicts, stash, rebase and cherry-pick.
import { contains, isClean } from '../../playground/git/core.js'
import { commitOf, fileAt, log, messages, save, scenario, write } from '../../playground/git/scenario.js'

const tip = (r, name) => r.branches[name]
const noMarkers = (text) => !!text && !/^(<<<<<<<|=======|>>>>>>>)/m.test(text)

export const branches = {
  id: 'branches',
  title: 'Branches: parallel universes',
  minutes: 14,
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
    { t: 'h', text: 'When Git refuses to switch' },
    { t: 'p', text: 'If you have edits that are not committed, and the other branch has a different version of the same file, Git stops: "Your local changes would be overwritten". It is protecting your work. Commit it, or put it aside with git stash, which has its own lesson soon.' },
    { t: 'h', text: 'Good to know' },
    { t: 'list', items: [
      'git switch - jumps back to the branch you were on before',
      'git branch -d name deletes a branch that is merged. With a capital -D it deletes it even if it is not, so take care',
      'git branch -m new-name renames the branch you are on',
      'Older guides use git checkout for all of this. git checkout -b name does the same as git switch -c name',
    ]},
    { t: 'tip', text: 'Name branches by purpose: feature/login, fix/navbar-overlap, docs/readme.' },
  ],
  exercise: {
    task: 'In practice-repo, create a branch feature/ideas, add ideas.txt with three project ideas, commit it, and switch back to main. Check that ideas.txt is gone from the folder. Then prepare a second branch, feature/links, without moving onto it.',
    hint: 'git switch -c creates and moves in one step. git branch only creates.',
    solution: `git switch -c feature/ideas
printf "app\\nsite\\ngame\\n" > ideas.txt
git add ideas.txt && git commit -m "Add ideas"
git switch main
ls
git branch feature/links`,
    sim: () => scenario('git init', save('Add first notes', { 'notes.txt': 'learning git' })),
    tests: [
      { id: 'branches-1', label: 'feature/ideas has ideas.txt with three lines', check: r => fileAt(r, 'feature/ideas', 'ideas.txt')?.trim().split('\n').length >= 3 },
      { id: 'branches-2', label: 'main does not have it', check: r => !!tip(r, 'feature/ideas') && fileAt(r, 'main', 'ideas.txt') === null },
      { id: 'branches-3', label: 'feature/links exists, and you are on main', check: r => !!tip(r, 'feature/links') && r.head === 'main' },
    ],
  },
}

export const merging = {
  id: 'merging',
  title: 'Merging & resolving conflicts',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Merging brings a branch\'s commits into another. If the branches touched different lines, Git merges automatically. If they edited the SAME lines, Git stops and asks you to decide — a merge conflict. Conflicts are normal, not scary.' },
    { t: 'code', lang: 'bash', code: `git switch main\ngit merge feature/ideas    # bring ideas into main\ngit branch -d feature/ideas   # tidy up`, explain: [
      'git switch main — merging changes the branch you are standing on, so go to the one that should receive the work',
      'git merge feature/ideas — brings in every commit that main does not have yet',
      'git branch -d — the label is no longer needed; the commits are part of main now',
    ]},
    { t: 'h', text: 'Two kinds of merge' },
    { t: 'list', items: [
      'Fast-forward: main has not moved since you branched off. Git only slides the label forward, and the history stays a straight line',
      'Merge commit: both branches have new commits. Git joins them with a commit that has two parents',
    ]},
    { t: 'p', text: 'To get a merge commit in every case, so that you can still see later that these commits belonged together, use git merge --no-ff.' },
    { t: 'h', text: 'Anatomy of a conflict' },
    { t: 'code', lang: 'text', code: `<<<<<<< HEAD\nversion of the line on main\n=======\nversion of the line on your branch\n>>>>>>> feature/ideas`, explain: [
      '<<<<<<< HEAD — from here to the line of equal signs is the version of the branch you are on',
      '======= — the border between the two',
      '>>>>>>> feature/ideas — above this line is the version that you are merging in',
    ]},
    { t: 'h', text: 'Resolve it in five steps' },
    { t: 'list', items: [
      '1. git status lists the files with conflicts, under "Unmerged paths"',
      '2. Open each one and find the markers. Decide what the text should be: yours, theirs, or a mix of both',
      '3. Delete all three marker lines. Then run the project, because text that fits together can still be wrong',
      '4. git add the file. This tells Git that you have dealt with it',
      '5. git commit finishes the merge. Git has already written a message for you',
    ]},
    { t: 'p', text: 'Not sure what is going on? git merge --abort takes you back to the moment before the merge. Nothing is lost, and you can try again.' },
    { t: 'tip', text: 'Most conflicts come from branches that live too long. Merge small branches often, and you will rarely meet one.' },
  ],
  exercise: {
    task: 'The branch fix/title changed the first line of notes.txt, and main changed it as well. Merge fix/title into main. Resolve the conflict so that the first line says "Git notes for beginners", and finish the merge.',
    hint: 'After the conflict, click notes.txt in the x-ray or type nano notes.txt. Remove the markers, write the new first line, and save. Then git add and git commit.',
    solution: `git merge fix/title
git status
nano notes.txt
# in the editor: the first line is "Git notes for beginners", and the markers are gone
git add notes.txt
git commit -m "Merge fix/title, combine both titles"
git log --oneline --graph`,
    edits: [() => 'Git notes for beginners\nadd, then commit\n'],
    sim: () => scenario('git init', save('Add notes', { 'notes.txt': ['Notes', 'add, then commit'] }),
      'git switch -c fix/title', save('Say that the notes are about Git', { 'notes.txt': ['Git notes', 'add, then commit'] }),
      'git switch main', save('Say who the notes are for', { 'notes.txt': ['Notes for beginners', 'add, then commit'] })),
    tests: [
      { id: 'merging-1', label: 'the merge is finished, with a merge commit on main', check: r => !r.op && r.head === 'main' && commitOf(r, 'main').parents.length === 2 },
      { id: 'merging-2', label: 'the first line is "Git notes for beginners"', check: r => fileAt(r, 'main', 'notes.txt')?.split('\n')[0].trim() === 'Git notes for beginners' },
      { id: 'merging-3', label: 'no markers are left, and the second line is still there', check: r => commitOf(r, 'main').parents.length === 2 && noMarkers(fileAt(r, 'main', 'notes.txt')) && fileAt(r, 'main', 'notes.txt').includes('add, then commit') },
    ],
  },
}

export const harderConflicts = {
  id: 'harder-conflicts',
  title: 'Conflicts in real projects',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'In a real project a conflict rarely comes alone. Five files need attention, one of them is generated, and you wrote only half of the code. A calm method helps more than talent.' },
    { t: 'h', text: 'Find out what each side wanted' },
    { t: 'p', text: 'Do not guess from the text alone. Ask Git why both sides changed it.' },
    { t: 'code', lang: 'bash', code: `git log --merge -p -- cart.js      # only the commits that collide in this file
git diff --name-only --diff-filter=U   # which files are still in conflict`, explain: [
      'git log --merge — works only during a merge, and shows the commits from both sides that touch the conflict',
      '--diff-filter=U — U stands for unmerged',
    ]},
    { t: 'p', text: 'The setting merge.conflictStyle zdiff3 adds a third part to every conflict: the text as it was before anyone touched it. With it, you can see who changed what.' },
    { t: 'code', lang: 'text', code: `<<<<<<< HEAD
const FEE = 5;
||||||| 8f2a1b0
const FEE = 4;
=======
const FEE = 4 * people;
>>>>>>> feature/groups` },
    { t: 'p', text: 'Now it is clear. One side raised the price, and the other one made it depend on the number of people. The right answer is neither of the two: it is 5 * people.' },
    { t: 'h', text: 'Take one side completely' },
    { t: 'code', lang: 'bash', code: `git checkout --ours logo.svg      # keep the file of the branch you are on
git checkout --theirs logo.svg    # take the file of the branch coming in
git add logo.svg` },
    { t: 'p', text: 'This suits images, which cannot be mixed, and files where one side is simply right. Careful: during a rebase the two words swap meaning, because Git is then standing on the other branch.' },
    { t: 'h', text: 'Generated files: make them again' },
    { t: 'p', text: 'Never fix package-lock.json by hand. Resolve package.json first, then let the tool rebuild the other file.' },
    { t: 'code', lang: 'bash', code: `git checkout --theirs package-lock.json
npm install
git add package.json package-lock.json` },
    { t: 'h', text: 'One side deleted the file' },
    { t: 'p', text: 'Git calls this modify/delete: you edited a file that the other branch removed. Find out why it was removed. Often the code moved somewhere else, and your change has to go there. git rm agrees with the deletion, and git add keeps the file.' },
    { t: 'h', text: 'Before you commit the merge' },
    { t: 'list', items: [
      'Search the project for <<<<<<< in case a marker is left: git diff --check finds them too',
      'Run the tests. Git merges text, and it cannot know that one side renamed a function that the other side still calls',
      'If someone else wrote the other half, ask. Two minutes of talking beat a silent mistake',
    ]},
    { t: 'tip', text: 'Do you solve the same conflict again and again? git config --global rerere.enabled true makes Git remember your answer and use it next time.' },
  ],
  exercise: {
    task: 'Merge feature/groups into main. In price.js, combine both ideas: the fee is now 5, and it is multiplied by people. For logo.svg, take the version from feature/groups as it is. guide.txt was deleted on main because it was out of date, so it should stay deleted.',
    hint: 'git status lists all three. Edit price.js with nano. Use git checkout --theirs logo.svg and then git add it. For guide.txt, use git rm.',
    solution: `git merge feature/groups
git status
nano price.js
# in the editor: export const fee = (people) => 5 * people;
git add price.js
git checkout --theirs logo.svg
git add logo.svg
git rm guide.txt
git commit -m "Merge feature/groups"`,
    edits: [() => 'export const fee = (people) => 5 * people;\n'],
    sim: () => scenario('git init', save('Start the tour site', { 'price.js': 'export const fee = (people) => 4;', 'logo.svg': '<svg>old</svg>', 'guide.txt': ['Meet at 9', 'Bring water'] }),
      'git switch -c feature/groups', save('Charge per person', { 'price.js': 'export const fee = (people) => 4 * people;', 'logo.svg': '<svg>group</svg>', 'guide.txt': ['Meet at 9', 'Bring water and a hat'] }, 'Tom'),
      'git switch main', save('Raise the fee, drop the old guide', { 'price.js': 'export const fee = (people) => 5;', 'logo.svg': '<svg>summer</svg>', 'guide.txt': null })),
    tests: [
      { id: 'harder-conflicts-1', label: 'price.js charges 5 per person', check: r => /5\s*\*\s*people|people\s*\*\s*5/.test(fileAt(r, 'main', 'price.js') ?? '') && noMarkers(fileAt(r, 'main', 'price.js')) },
      { id: 'harder-conflicts-2', label: 'logo.svg is the one from feature/groups', check: r => fileAt(r, 'main', 'logo.svg') === '<svg>group</svg>\n' },
      { id: 'harder-conflicts-3', label: 'guide.txt is gone', check: r => fileAt(r, 'main', 'guide.txt') === null && contains(r, tip(r, 'main'), tip(r, 'feature/groups')) },
      { id: 'harder-conflicts-4', label: 'the merge is finished', check: r => !r.op && commitOf(r, 'main').parents.length === 2 },
    ],
  },
}

export const stash = {
  id: 'stash',
  title: 'Stash: put your work aside',
  minutes: 10,
  blocks: [
    { t: 'p', text: 'You are halfway through a feature, nothing works yet, and someone writes: "The checkout is broken, can you look now?" You cannot commit this mess, and you cannot switch branches with it. git stash puts your changes in a drawer and gives you a clean folder.' },
    { t: 'code', lang: 'bash', code: `git stash push -m "half of the menu"   # put the changes away
git switch main                        # the folder is clean, so this works
# ... fix the bug, commit it ...
git switch feature/menu
git stash pop                          # take the changes out again`, explain: [
      'git stash push -m — saves your edits and removes them from the folder. The message is optional, but you will be glad you wrote it',
      'git stash pop — puts the newest stash back and deletes it from the drawer',
    ]},
    { t: 'h', text: 'New files stay behind' },
    { t: 'p', text: 'By default, stash takes only files that Git already tracks. Add -u to include new ones: git stash push -u -m "menu with icons". Forgetting this is the most common surprise.' },
    { t: 'h', text: 'More than one' },
    { t: 'code', lang: 'bash', code: `git stash list               # stash@{0} is the newest
git stash show -p stash@{1}  # what is in the second one?
git stash apply stash@{1}    # put it back, but keep it in the drawer too
git stash drop stash@{1}     # throw it away` },
    { t: 'p', text: 'If the code changed in the meantime, pop can cause a conflict. Resolve it like any other: fix the file and git add it. Git keeps the stash in that case, so delete it yourself with git stash drop when you are happy.' },
    { t: 'h', text: 'Wrong branch!' },
    { t: 'p', text: 'You worked for an hour and then noticed that you are on main. Nothing is committed yet, so this is easy: git switch -c feature/menu takes your edits along to the new branch. If the branch already exists and Git refuses to switch, stash, switch, and pop.' },
    { t: 'tip', text: 'A stash is a drawer, not a cupboard. It is only on your computer, and old ones are hard to understand. For anything longer than a few hours, make a commit named "WIP" (work in progress) on your branch, and clean it up later.' },
  ],
  exercise: {
    task: 'You are on feature/menu with unfinished work in menu.js and a new file, icons.js. Put both aside. On main, fix the typo in checkout.js ("Pya now" should be "Pay now") and commit it. Then return to feature/menu and take your work out again.',
    hint: 'icons.js is untracked, so git stash needs -u. git stash list shows whether something is in the drawer.',
    solution: `git stash push -u -m "half of the menu"
git switch main
echo "button.textContent = 'Pay now';" > checkout.js
git commit -am "Fix the typo on the pay button"
git switch feature/menu
git stash pop
git status`,
    sim: () => scenario('git init', save('Start the shop', { 'checkout.js': "button.textContent = 'Pya now';", 'menu.js': 'const items = [];' }),
      'git switch -c feature/menu', save('Add the first menu item', { 'menu.js': 'const items = ["Home"];' }),
      write('menu.js', 'const items = ["Home", "Shop"];', '// TODO: open and close'), write('icons.js', 'export const menuIcon = "=";')),
    tests: [
      { id: 'stash-1', label: 'main has the fix in one new commit', check: r => fileAt(r, 'main', 'checkout.js')?.includes('Pay now') && log(r, 'main').length === 2 },
      { id: 'stash-2', label: 'that commit has nothing of your unfinished menu', check: r => fileAt(r, 'main', 'icons.js') === null && fileAt(r, 'main', 'menu.js') === 'const items = [];\n' && log(r, 'main').length === 2 },
      { id: 'stash-3', label: 'on feature/menu, both files are back, still uncommitted', check: r => log(r, 'main').length === 2 && r.head === 'feature/menu' && r.files['menu.js']?.includes('TODO') && 'icons.js' in r.files && !isClean(r) },
      { id: 'stash-4', label: 'the drawer is empty again', check: r => log(r, 'main').length === 2 && r.stash.length === 0 },
    ],
  },
}

export const rebase = {
  id: 'rebase',
  title: 'Rebase: move your work on top',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'You started a branch on Monday. By Thursday, main has ten new commits. You want your branch to include them. A merge does that with an extra merge commit. A rebase does it differently: it lifts your commits off, moves to the newest main, and puts them back one by one, as if you had started today.' },
    { t: 'code', lang: 'text', code: `before             after git rebase main

A──B──C  main      A──B──C  main
 \\                        \\
  D──E  feature            D'──E'  feature` },
    { t: 'code', lang: 'bash', code: `git switch feature/search
git rebase main

git switch main
git merge feature/search     # now a simple fast-forward`, explain: [
      'git switch feature/search — stand on the branch that should move. This is the opposite of a merge',
      'git rebase main — replay my commits on top of main',
      'git merge — main only has to slide forward, so the history is a straight line',
    ]},
    { t: 'h', text: 'They are new commits' },
    { t: 'p', text: "D' has the same change and message as D, but another parent, and therefore another hash. The old D is still there for a while, but no branch leads to it. Watch it in the x-ray: after a rebase, tick \"show commits no branch points to\"." },
    { t: 'h', text: 'The golden rule' },
    { t: 'p', text: 'Do not rebase commits that other people have built on. If you do, their history and yours no longer match, and every commit appears twice after the next pull. Your own branch, which only you use, is fine to rebase, even if it is already on GitHub.' },
    { t: 'h', text: 'Conflicts, one commit at a time' },
    { t: 'p', text: 'Because Git replays each commit separately, it can stop more than once. The steps are the same every time.' },
    { t: 'code', lang: 'bash', code: `# CONFLICT in search.js: open it and fix it
git add search.js
git rebase --continue      # not git commit!

git rebase --abort         # or: forget it, put everything back`, explain: [
      'git rebase --continue — saves the fixed commit with its old message and goes on with the next one',
      'git rebase --abort — your branch is exactly as it was before you started',
    ]},
    { t: 'h', text: 'Merge or rebase?' },
    { t: 'list', items: [
      'Rebase your own branch to bring it up to date before a review. The reviewer then sees only your commits',
      'Merge finished work into main',
      'If your team has a rule, follow it. Both ways are good, but mixing them without a plan is not',
    ]},
    { t: 'tip', text: 'If you already pushed the branch, Git refuses a normal push after a rebase, because the commits are different now. Use git push --force-with-lease. It overwrites your branch on GitHub, but stops if someone else has pushed to it in the meantime.' },
  ],
  exercise: {
    task: 'Bring feature/search up to date with main by rebasing it. One commit will conflict in config.js: keep both settings, first THEME and then SEARCH. Then bring the branch into main with a fast-forward, so that the history is a straight line.',
    hint: 'You start on feature/search. After fixing config.js: git add config.js, then git rebase --continue. Then switch to main and merge.',
    solution: `git rebase main
nano config.js
# in the editor: keep the lines with THEME and SEARCH, and delete the markers
git add config.js
git rebase --continue
git switch main
git merge feature/search
git log --oneline --graph`,
    edits: [() => 'export const NAME = "Docs";\nexport const THEME = "dark";\nexport const SEARCH = true;\n'],
    sim: () => scenario('git init', save('Start the docs', { 'config.js': 'export const NAME = "Docs";' }), 'git switch -c feature/search',
      save('Add the search box', { 'search.js': 'export const box = "<input type=search>";' }),
      save('Switch search on', { 'config.js': ['export const NAME = "Docs";', 'export const SEARCH = true;'] }),
      'git switch main', save('Add a dark theme', { 'config.js': ['export const NAME = "Docs";', 'export const THEME = "dark";'] }, 'Maya'), 'git switch feature/search'),
    tests: [
      { id: 'rebase-1', label: 'config.js has THEME, then SEARCH, and no markers', check: r => { const c = fileAt(r, 'feature/search', 'config.js') ?? ''; return noMarkers(c) && c.includes('THEME') && c.indexOf('THEME') < c.indexOf('SEARCH') } },
      { id: 'rebase-2', label: 'the history is a straight line of four commits', check: r => !r.op && log(r, 'main').length === 4 && log(r, 'main').every(c => c.parents.length < 2) },
      { id: 'rebase-3', label: 'main and feature/search are at the same commit', check: r => !r.op && tip(r, 'main') === tip(r, 'feature/search') },
    ],
  },
}

export const interactiveRebase = {
  id: 'interactive-rebase',
  title: 'Clean up your commits before a review',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'While you work, your commits are honest: "try something", "fix typo", "works now". That is fine for you, but it is hard work for a reviewer. An interactive rebase lets you edit your own history before anyone else has to read it.' },
    { t: 'code', lang: 'bash', code: `git log --oneline
# e91c2aa works now
# 7b03d1f fix typo
# 51aa9e0 Add the contact form
# 0c4f7b2 Start the site

git rebase -i HEAD~3      # -i for interactive: edit the last three` },
    { t: 'p', text: 'Git opens an editor with a to-do list. Unlike git log, it runs from the oldest commit to the newest.' },
    { t: 'code', lang: 'text', code: `pick 51aa9e0 Add the contact form
fixup 7b03d1f fix typo
fixup e91c2aa works now`, explain: [
      'pick — keep this commit as it is',
      'reword — keep the change, but stop so that you can write a better message',
      'squash — join it to the commit above it, and combine both messages',
      'fixup — join it to the commit above it, and forget its message. This is the one you will use most',
      'edit — stop at this commit, so that you can change its files',
      'drop — delete the commit',
    ]},
    { t: 'p', text: 'You can also move lines to change the order. Save and close the editor, and Git does it all. Three messy commits are now one clean commit.' },
    { t: 'h', text: 'Even faster: fixup commits' },
    { t: 'p', text: 'You find a mistake in an older commit of your branch. Mark the correction right away, and let Git sort it into place later.' },
    { t: 'code', lang: 'bash', code: `git add form.js
git commit --fixup 51aa9e0            # makes "fixup! Add the contact form"
git rebase -i --autosquash HEAD~4     # the to-do list is already in order` },
    { t: 'h', text: 'Only the last commit?' },
    { t: 'p', text: 'Then you do not need a rebase. git commit --amend replaces the last commit with a new one that includes whatever is staged. Add --no-edit to keep the message.' },
    { t: 'h', text: 'Safety' },
    { t: 'list', items: [
      'The golden rule applies here too: only change commits that nobody else has built on',
      'Make a backup label first, if you are nervous: git branch backup. If it goes wrong, git reset --hard backup',
      'In the middle of it, git rebase --abort puts everything back',
    ]},
    { t: 'tip', text: 'Many teams press "Squash and merge" on GitHub, which turns a whole pull request into one commit. There you can worry less about this. In teams that keep every commit, this skill is expected.' },
  ],
  exercise: {
    task: 'Your branch feature/contact has five messy commits after "Start the site". Turn them into exactly two: "Add the contact form", which includes the typo fix and "works now", and "Add a map to the contact page". The commit "debug: print everything" must disappear completely.',
    hint: 'git rebase -i main opens the list. Put fixup in front of "fix typo" and "works now", drop in front of the debug commit, and reword in front of "map".',
    solution: `git log --oneline
git rebase -i main
# in the list: fixup "fix typo" and "works now", drop the debug commit, reword "map"
# in the second window: Add a map to the contact page
git log --oneline`,
    edits: [
      (text) => text.replace(/^pick (\w+ (fix typo|works now))/gm, 'fixup $1').replace(/^pick (\w+ debug)/m, 'drop $1').replace(/^pick (\w+ map)/m, 'reword $1'),
      () => 'Add a map to the contact page\n',
    ],
    sim: () => scenario('git init', save('Start the site', { 'index.html': '<h1>Home</h1>' }), 'git switch -c feature/contact',
      save('Add the contact form', { 'form.html': ['<form>', '  <input name="emial">', '</form>'] }),
      save('fix typo', { 'form.html': ['<form>', '  <input name="email">', '</form>'] }),
      save('works now', { 'form.html': ['<form method="post">', '  <input name="email">', '</form>'] }),
      save('debug: print everything', { 'debug.js': 'console.log(window);' }),
      save('map', { 'map.html': '<iframe title="Map"></iframe>' })),
    tests: [
      { id: 'interactive-rebase-1', label: 'the branch has exactly two commits of its own', check: r => !r.op && log(r, 'feature/contact').length === 3 },
      { id: 'interactive-rebase-2', label: 'their titles are the two asked for', check: r => messages(r, 'feature/contact').slice(0, 2).map(m => m.split('\n')[0]).join('|') === 'Add a map to the contact page|Add the contact form' },
      { id: 'interactive-rebase-3', label: 'the form has every fix', check: r => log(r, 'feature/contact').length === 3 && fileAt(r, 'feature/contact', 'form.html')?.includes('method="post"') && fileAt(r, 'feature/contact', 'form.html').includes('email') },
      { id: 'interactive-rebase-4', label: 'debug.js was dropped and the map is still there', check: r => !r.op && fileAt(r, 'feature/contact', 'debug.js') === null && !!fileAt(r, 'feature/contact', 'map.html') },
    ],
  },
}

export const cherryPick = {
  id: 'cherry-pick',
  title: 'Cherry-pick: take just one commit',
  minutes: 9,
  blocks: [
    { t: 'p', text: 'Sometimes you want one commit from another branch, and not the rest. A bug fix sits in a feature that will not be ready for weeks, but customers need the fix today. git cherry-pick copies a single commit onto the branch you are on.' },
    { t: 'code', lang: 'bash', code: `git log --oneline feature/reports     # find the commit
git switch main
git cherry-pick 4be1d20               # copy it here`, explain: [
      'git log … feature/reports — you can read the history of another branch without switching to it',
      'git switch main — stand where the copy should go',
      'git cherry-pick 4be1d20 — makes a new commit here, with the same change and message',
    ]},
    { t: 'h', text: 'When it is the right tool' },
    { t: 'list', items: [
      'A fix has to go to an older version that you still support: teams call this a backport',
      'You committed on the wrong branch',
      'You are giving up on a branch, but one of its commits is good',
    ]},
    { t: 'h', text: 'I committed to main by mistake!' },
    { t: 'p', text: 'This happens to everybody. If you have not pushed, move the commit to a branch:' },
    { t: 'code', lang: 'bash', code: `git branch feature/login      # keep the commit under a new label
git reset --hard HEAD~1       # take main back by one commit
git switch feature/login      # go on working` },
    { t: 'p', text: 'If the right branch already exists, switch to it and cherry-pick the commit from main. Then go back and reset main.' },
    { t: 'h', text: 'Good to know' },
    { t: 'list', items: [
      'Several at once: git cherry-pick a1b2c3d 9f8e7d6. A range: git cherry-pick a1b2c3d..9f8e7d6, which leaves out the first one',
      'git cherry-pick -x adds the hash of the original to the message, which helps when you look back',
      'Conflicts work as in a rebase: fix, git add, git cherry-pick --continue, or --abort',
      'The commit now exists twice. When the feature branch is merged later, Git usually notices that both sides made the same change and carries on',
    ]},
    { t: 'tip', text: 'If you cherry-pick all the time, something else is wrong. Fixes belong in their own small branch from the start, so that they can be merged on their own.' },
  ],
  exercise: {
    task: 'The branch feature/reports is not ready, but its commit "Fix: round prices to two digits" is needed now. Copy only that commit to main. Then sort out a mistake: the newest commit on main before your copy, "Try a new chart", was meant for feature/reports. Copy it there, and take it off main.',
    hint: 'First copy "Try a new chart" to feature/reports. Then, on main, git reset --hard HEAD~1 removes it. Last, cherry-pick the fix onto main.',
    solution: `git log --oneline --all --graph
git switch feature/reports
git cherry-pick main
git switch main
git reset --hard HEAD~1
git cherry-pick <hash of "Fix: round prices to two digits">
git log --oneline --all --graph`,
    sim: () => scenario('git init', save('Start the shop', { 'price.js': 'export const show = (p) => String(p);' }), 'git switch -c feature/reports',
      save('Start the reports page', { 'reports.js': '// not finished' }), save('Fix: round prices to two digits', { 'price.js': 'export const show = (p) => p.toFixed(2);' }),
      save('Add filters', { 'filters.js': '// not finished' }), 'git switch main', save('Try a new chart', { 'chart.js': 'export const bars = [];' })),
    tests: [
      { id: 'cherry-pick-1', label: 'main has the price fix', check: r => fileAt(r, 'main', 'price.js')?.includes('toFixed(2)') },
      { id: 'cherry-pick-2', label: 'main has nothing else from the reports branch, and no chart', check: r => ['reports.js', 'filters.js', 'chart.js'].every(f => fileAt(r, 'main', f) === null) && log(r, 'main').length === 2 },
      { id: 'cherry-pick-3', label: 'feature/reports has the chart', check: r => !!fileAt(r, 'feature/reports', 'chart.js') && !!fileAt(r, 'feature/reports', 'filters.js') },
    ],
  },
}
