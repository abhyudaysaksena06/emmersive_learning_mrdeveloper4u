// Git lessons: undoing, resetting, the reflog, secrets and bisect.
import { isClean } from '../../playground/git/core.js'
import { commitOf, fileAt, hubFile, hubLog, log, messages, published, save, scenario, write } from '../../playground/git/scenario.js'

export const undo = {
  id: 'undo',
  title: 'Undoing things safely',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'Git rarely loses data — most "disasters" are recoverable. Learn the right undo for each situation.' },
    { t: 'h', text: 'Ask: how far did it get?' },
    { t: 'list', items: [
      'Only edited: git restore file.txt throws the edits away. This one cannot be undone, because Git never saved them',
      'Staged: git restore --staged file.txt takes it out of the box and keeps the edits',
      'Committed, but not pushed: git commit --amend fixes the last message or adds a forgotten file',
      'Pushed, so others may have it: git revert <hash> adds a new commit that does the opposite',
    ]},
    { t: 'code', lang: 'bash', code: `git restore style.css              # back to the last commit
git restore --staged secret.txt    # not in this commit, please

git add forgotten.js
git commit --amend --no-edit       # put it into the last commit

git revert 4be1d20                 # undo an old commit, safely`, explain: [
      'git restore style.css — the file is as it was in your last commit (or in the staging area, if you staged a version)',
      '--amend --no-edit — replaces the last commit with one that includes the forgotten file, and keeps the message',
      'git revert 4be1d20 — works for any old commit, not only the last. Everything after it stays',
    ]},
    { t: 'h', text: 'Why revert, and not delete?' },
    { t: 'p', text: 'A commit on a shared branch is on the computers of your teammates. If you remove it from yours, it comes back with their next push, or their Git complains that the histories do not match. A revert is an ordinary new commit, so it reaches everybody without trouble. The history also shows honestly that something was tried and taken back.' },
    { t: 'h', text: 'Revert can conflict' },
    { t: 'p', text: 'If later commits changed the same lines, Git asks you what to do, just like in a merge. Fix the file, git add it, and run git revert --continue.' },
    { t: 'h', text: 'Get an old version of one file' },
    { t: 'code', lang: 'bash', code: `git restore --source=HEAD~2 style.css    # as it was two commits ago
git commit -am "Go back to the old styles"` },
    { t: 'tip', text: 'Rule of thumb: on shared branches use revert. Change or remove commits only while nobody else has them.' },
  ],
  exercise: {
    task: 'Three things went wrong. The commit "Remove the login button" is already on GitHub: undo it safely. secret.txt is staged, but should not be: unstage it and keep the file. style.css has an edit that you do not want: throw it away.',
    hint: 'git log --oneline shows the hash for git revert. Unstage first, because git revert does not start while something is staged.',
    solution: `git status
git restore --staged secret.txt
git restore style.css
git log --oneline
git revert <hash of "Remove the login button">`,
    sim: () => scenario('git init', save('Start the app', { 'index.html': ['<h1>App</h1>', '<button>Log in</button>'], 'style.css': 'h1 { color: teal; }' }),
      save('Remove the login button', { 'index.html': '<h1>App</h1>' }), save('Add a footer', { 'footer.html': '<footer>2026</footer>' }), published(),
      write('secret.txt', 'my password'), 'git add secret.txt', write('style.css', 'h1 { color: hotpink; }')),
    tests: [
      { id: 'undo-1', label: 'the login button is back', check: r => fileAt(r, 'HEAD', 'index.html')?.includes('Log in') },
      { id: 'undo-2', label: 'no commit was removed: a new one was added', check: r => log(r).length === 4 && messages(r).includes('Remove the login button') },
      { id: 'undo-3', label: 'secret.txt still exists, and Git does not have it', check: r => 'secret.txt' in r.files && !('secret.txt' in r.index) && fileAt(r, 'HEAD', 'secret.txt') === null },
      { id: 'undo-4', label: 'style.css is teal again', check: r => r.files['style.css'] === 'h1 { color: teal; }\n' },
    ],
  },
}

export const resetExplained = {
  id: 'reset-explained',
  title: 'Reset: soft, mixed & hard',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'git reset moves your current branch to another commit. The three versions differ in one thing: what happens to your files. If you know the three zones, you know reset.' },
    { t: 'code', lang: 'bash', code: `git reset --soft HEAD~1     # undo the commit, keep everything staged
git reset HEAD~1            # undo the commit, keep the edits unstaged
git reset --hard HEAD~1     # undo the commit and throw the edits away`, explain: [
      '--soft — moves only the branch. The changes of the removed commit wait in the staging area',
      '(no flag) — also called --mixed. It moves the branch and empties the staging area. Your files stay as they are',
      '--hard — moves the branch, empties the staging area, and makes your files match. Edits that you never committed are lost for good',
    ]},
    { t: 'h', text: 'What each one is for' },
    { t: 'list', items: [
      'Soft: "I want to combine my last three commits into one." Reset softly by three, then commit once',
      'Mixed: "This commit should have been two." Reset, then add and commit in smaller parts',
      'Hard: "Throw it all away, I want to start again from here"',
    ]},
    { t: 'h', text: 'Make my branch like GitHub' },
    { t: 'p', text: 'Your main got into a mess, and you only want what is on GitHub. Two commands help, but every local change on main is gone afterwards:' },
    { t: 'code', lang: 'bash', code: `git fetch
git reset --hard origin/main` },
    { t: 'h', text: 'Before you use --hard' },
    { t: 'list', items: [
      'Run git status. Is there anything uncommitted that you still need? Stash it or commit it',
      'Untracked files stay. Use git clean if you want those gone too',
      'If you reset away a commit, you can still get it back, as the next lesson shows. Edits that were never committed are the only thing you can truly lose',
      'Never reset commits that are on a shared branch. Use revert there',
    ]},
    { t: 'tip', text: 'git reset file.txt, with a file name, is the old way to unstage a file. git restore --staged file.txt does the same, and its name says so.' },
  ],
  exercise: {
    task: 'You have three small commits: "wip 1", "wip 2" and "wip 3". Combine them into a single commit titled "Add the photo gallery", without a rebase. Then throw away the edit in notes.txt, which you made afterwards, with one hard reset.',
    hint: 'git reset --soft HEAD~3 keeps all three changes staged. Commit only those: do not use -a, or notes.txt will be included. After that, git reset --hard goes back to the last commit.',
    solution: `git log --oneline
git reset --soft HEAD~3
git status
git commit -m "Add the photo gallery"
git reset --hard`,
    sim: () => scenario('git init', save('Start the site', { 'index.html': '<h1>Photos</h1>', 'notes.txt': 'buy film' }), save('wip 1', { 'gallery.html': '<section></section>' }),
      save('wip 2', { 'gallery.css': 'section { display: grid; }' }), save('wip 3', { 'gallery.html': '<section><img alt="Sea"></section>' }), write('notes.txt', 'asdfgh')),
    tests: [
      { id: 'reset-explained-1', label: 'there are two commits, and the newest is "Add the photo gallery"', check: r => messages(r).join('|') === 'Add the photo gallery|Start the site' },
      { id: 'reset-explained-2', label: 'it has the work of all three', check: r => fileAt(r, 'HEAD', 'gallery.html')?.includes('Sea') && !!fileAt(r, 'HEAD', 'gallery.css') && log(r).length === 2 },
      { id: 'reset-explained-3', label: 'notes.txt says "buy film" again, in the folder and in the commit', check: r => r.files['notes.txt'] === 'buy film\n' && fileAt(r, 'HEAD', 'notes.txt') === 'buy film\n' && isClean(r) },
    ],
  },
}

export const reflog = {
  id: 'reflog',
  title: 'Reflog & detached HEAD: get lost work back',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'You ran git reset --hard on the wrong branch. An afternoon of commits is gone from the log. Take a breath: Git writes down every position that HEAD has had, and those commits still exist. This diary is called the reflog.' },
    { t: 'code', lang: 'bash', code: `git reflog
# 8f2a1b0 HEAD@{0}: reset: moving to HEAD~3
# c77d210 HEAD@{1}: commit: Finish the gallery
# 19be0aa HEAD@{2}: commit: Add captions

git reset --hard HEAD@{1}      # go back to before the reset
# or keep it on a new branch, which is safer:
git branch rescued c77d210`, explain: [
      'HEAD@{0} — where you are now, and which command brought you here',
      'HEAD@{1} — where you were one step before. This is the commit you want back',
      'git branch rescued c77d210 — puts a label on the lost commit. Once a branch leads to it, it is safe',
    ]},
    { t: 'p', text: 'The same trick saves you after a bad rebase, after an amend you regret, and after you deleted a branch that was not merged. Find the line just before the accident, and put a branch on it.' },
    { t: 'h', text: 'The limits' },
    { t: 'list', items: [
      'The reflog is only on your computer. A new clone starts with an empty one',
      'Lost commits are kept for at least 30 days by default, and then Git may clean them up',
      'It knows only commits. Edits that you never committed are not in it, so commit often',
    ]},
    { t: 'h', text: 'Detached HEAD: not as bad as it sounds' },
    { t: 'p', text: 'Normally HEAD points at a branch. If you go to a commit directly, for example to try an old version, HEAD points at that commit and no branch comes along. Git calls this a detached HEAD.' },
    { t: 'code', lang: 'bash', code: `git switch --detach a1b2c3d    # visit an old commit
# look around, run it, even make commits
git switch -c try-old-menu     # keep what I did here
git switch main                # or just leave` },
    { t: 'p', text: 'Looking around is harmless. But if you commit there and then switch away, no branch leads to that commit. Git warns you when you leave and prints the hash. Make a branch with it, or find it in the reflog later.' },
    { t: 'tip', text: 'Before anything risky, make a label: git branch backup. It costs nothing, and going back is git reset --hard backup.' },
  ],
  exercise: {
    task: 'Two pieces of work are lost. Somebody ran git reset --hard on main and removed "Finish the gallery": bring main back to that commit. And the branch feature/video was deleted before it was merged: create it again at its last commit, "Add the video player".',
    hint: 'git reflog shows both. For main, use git reset --hard with the hash. For the branch, use git branch feature/video with the hash.',
    solution: `git reflog
git reset --hard <lost "Finish the gallery">
git branch feature/video <lost "Add the video player">
git log --oneline --graph --all`,
    sim: () => scenario('git init', save('Start the site', { 'index.html': '<h1>Photos</h1>' }), 'git switch -c feature/video', save('Add the video player', { 'video.html': '<video controls></video>' }),
      'git switch main', 'git branch -D feature/video', save('Add captions', { 'gallery.html': '<figcaption>Sea</figcaption>' }), save('Finish the gallery', { 'gallery.html': '<figure><figcaption>Sea</figcaption></figure>' }), 'git reset --hard HEAD~2'),
    tests: [
      { id: 'reflog-1', label: 'main ends with "Finish the gallery" again', check: r => messages(r, 'main')[0] === 'Finish the gallery' && log(r, 'main').length === 3 },
      { id: 'reflog-2', label: 'feature/video is back with its video player', check: r => !!r.branches['feature/video'] && messages(r, 'feature/video')[0] === 'Add the video player' },
      { id: 'reflog-3', label: 'you are on main, with a clean folder', check: r => r.head === 'main' && isClean(r) && r.files['gallery.html']?.includes('<figure>') },
    ],
  },
}

export const undoMerge = {
  id: 'undo-merge',
  title: 'Taking back a merge',
  minutes: 11,
  blocks: [
    { t: 'p', text: 'A merge brings in many commits at once, so undoing one feels risky. As always, the question is how far it got.' },
    { t: 'h', text: '1. You are in the middle of it' },
    { t: 'p', text: 'There are conflicts everywhere, and you no longer know what you are doing. Step out, and nothing has happened:' },
    { t: 'code', lang: 'bash', code: `git merge --abort` },
    { t: 'h', text: '2. It is finished, but not pushed' },
    { t: 'code', lang: 'bash', code: `git reset --hard ORIG_HEAD`, explain: [
      'ORIG_HEAD — Git notes the old position of your branch before each merge, rebase or reset. If you ran other commands since, look it up in git reflog instead',
    ]},
    { t: 'h', text: '3. It is on the shared main' },
    { t: 'p', text: 'Now you need a revert, and a revert of a merge has a question for you. A merge commit has two parents. "Undo it" means "go back to how one of them looked", but which one?' },
    { t: 'code', lang: 'bash', code: `git revert -m 1 4be1d20`, explain: [
      '-m 1 — keep the first parent: the branch that received the merge, which is nearly always main',
      '4be1d20 — the merge commit. git log --merges --oneline helps you find it',
    ]},
    { t: 'p', text: 'All changes of the feature are taken out with one new commit. The site works again, and you can look for the bug in peace.' },
    { t: 'h', text: 'The surprise that comes later' },
    { t: 'p', text: 'You fix the bug on the feature branch and merge it again. Only the fix arrives, and the rest of the feature is missing! Git looks at the history: those commits are already in main, so it does not bring them in twice. The revert removed their effect, but not the commits.' },
    { t: 'p', text: 'The answer sounds odd but makes sense: revert the revert. This brings the old changes back, and then you merge the fix.' },
    { t: 'code', lang: 'bash', code: `git revert <hash of the revert>     # the feature is back
git merge feature/groups            # and now the fix` },
    { t: 'tip', text: 'A merged pull request on GitHub has a Revert button. It opens a new pull request with exactly this revert in it. In an emergency, that is the fastest and safest way.' },
  ],
  exercise: {
    task: 'The merge of feature/groups broke the shop, and it is already on GitHub. Take the whole merge back with a revert, and push it.',
    hint: 'git log --oneline --graph shows the merge commit. It is HEAD~1, because one more commit came after it. Use git revert -m 1.',
    solution: `git log --oneline --graph
git revert -m 1 HEAD~1
git push`,
    sim: () => scenario('git init', save('Start the shop', { 'price.js': 'export const fee = 5;' }), 'git switch -c feature/groups', save('Charge per person', { 'price.js': 'export const fee = 5 * people;' }),
      save('Add the groups page', { 'groups.html': '<h1>Groups</h1>' }), 'git switch main', save('Add opening hours', { 'hours.txt': 'Mon to Fri' }), 'git merge feature/groups --no-ff', save('Add a phone number', { 'phone.txt': '555 0100' }), published()),
    tests: [
      { id: 'undo-merge-1', label: 'the price is back to 5, and the groups page is gone', check: r => fileAt(r, 'main', 'price.js') === 'export const fee = 5;\n' && fileAt(r, 'main', 'groups.html') === null },
      { id: 'undo-merge-2', label: 'the other work is still there', check: r => !!fileAt(r, 'main', 'hours.txt') && !!fileAt(r, 'main', 'phone.txt') && log(r, 'main').length === 7 },
      { id: 'undo-merge-3', label: 'GitHub has the revert too', check: r => hubFile(r, 'main', 'groups.html') === null && hubLog(r).length === 7 },
    ],
  },
}

export const leakedSecret = {
  id: 'leaked-secret',
  title: 'Help, I committed a password',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'An API key, a password or a .env file ends up in a commit. It happens in every company. What you do in the first ten minutes matters most.' },
    { t: 'h', text: 'Already pushed? Change the secret first' },
    { t: 'p', text: 'Programs search public repositories for keys all day long, and they find new ones within minutes. Deleting the file or the whole repository does not help, because someone may already have it. Go to the service, revoke the key, and create a new one. Only then clean up. If this happens at work, tell your team at once. Everyone has done it, and hiding it is the only real mistake.' },
    { t: 'h', text: 'Not pushed: take it out of the commit' },
    { t: 'code', lang: 'bash', code: `# it is in the last commit
git rm --cached .env
echo ".env" >> .gitignore
git add .gitignore
git commit --amend --no-edit`, explain: [
      'git rm --cached .env — takes the file out of the next snapshot, but leaves it on your disk',
      '--amend — replaces the last commit, so the version with the secret is no longer in your branch',
    ]},
    { t: 'p', text: 'A new commit named "remove password" is not enough. The old commit would still have it, and you would push both. If it is a few commits back, use git rebase -i, mark that commit with edit, and amend it there.' },
    { t: 'h', text: 'It is in old, shared history' },
    { t: 'p', text: 'After you have changed the secret, the old one is harmless, and many teams leave it at that. If the file has to go, for example because it holds personal data, a separate tool named git filter-repo rewrites the whole history. Everyone must then clone the project again, so plan it with your team. GitHub also keeps old commits for a while, and its guide "Removing sensitive data from a repository" explains whom to ask.' },
    { t: 'code', lang: 'bash', code: `git filter-repo --invert-paths --path .env` },
    { t: 'h', text: 'Make it hard to repeat' },
    { t: 'list', items: [
      'Put .env in .gitignore before you create the file, and commit a .env.example with only the names of the settings',
      'GitHub has push protection: it stops a push when it recognises a key in it. If you see "Push cannot contain secrets", it just saved you',
      'Code in a web page is public. A secret key in your JavaScript can be read by every visitor, even if it never was in Git. Such calls belong on a server',
      'Read git diff --staged before you commit, and avoid git add . without a look at git status',
    ]},
    { t: 'tip', text: 'Give keys the fewest rights possible and an expiry date. A leaked key that can only read, and that ends next week, is a small problem.' },
  ],
  exercise: {
    task: 'Your last commit contains .env with a secret key, and GitHub refuses the push: try it. Remove .env from that commit without losing the file, ignore it from now on, and push. There should be no trace of the key in the history of main.',
    hint: 'A second commit does not help, because the first one still has the key. Use git rm --cached, then .gitignore, then git commit --amend.',
    solution: `git push
git rm --cached .env
echo ".env" > .gitignore
git add .gitignore
git commit --amend --no-edit
git push`,
    sim: () => scenario('git init', save('Start the app', { 'app.js': 'start();' }), published(), save('Add payments', { 'pay.js': 'const key = process.env.PAY_KEY;', '.env': 'PAY_KEY=sk_live_51Hx9QeT' })),
    tests: [
      { id: 'leaked-secret-1', label: 'the payments commit is on GitHub', check: r => !!hubFile(r, 'main', 'pay.js') },
      { id: 'leaked-secret-2', label: 'no commit on main contains the key', check: r => log(r, 'main').every(c => !Object.values(c.tree).some(t => t.includes('sk_live'))) && !!hubFile(r, 'main', 'pay.js') },
      { id: 'leaked-secret-3', label: '.env is still in your folder, and it is ignored', check: r => r.files['.env']?.includes('sk_live') && fileAt(r, 'main', '.gitignore')?.includes('.env') },
    ],
  },
}

const PRICE = (rate) => ['export function total(price) {', `  return price * ${rate};`, '}']
export const bisect = {
  id: 'bisect',
  title: 'Bisect: find the commit that broke it',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'It worked two weeks ago, and it does not work now. There are 200 commits in between. You could read them all, or you could test the one in the middle. If it is good, the bug came later. If it is bad, the bug came earlier. Either way, half of the suspects are gone. After eight tests, you have found it.' },
    { t: 'p', text: 'git bisect does the counting and the switching for you.' },
    { t: 'code', lang: 'bash', code: `git bisect start
git bisect bad                 # what I have now is broken
git bisect good v1.4           # this version still worked

# Git switches to a commit in the middle. Try it, then say:
git bisect good                # or: git bisect bad
# ... again and again, until:
# 4be1d20 is the first bad commit

git bisect reset               # go back to your branch`, explain: [
      'git bisect start — begins the search',
      'git bisect bad — the current commit has the bug',
      'git bisect good v1.4 — a tag, a branch or a hash that you know was fine',
      'git bisect reset — ends the search. Do not forget it, or you stay on an old commit',
    ]},
    { t: 'h', text: 'Let a script answer' },
    { t: 'p', text: 'If a command can tell good from bad, Git can do the whole search alone. The command has to end without an error when all is well, and with one when it is not. Test tools do exactly that.' },
    { t: 'code', lang: 'bash', code: `git bisect start HEAD v1.4     # first the bad one, then the good one
git bisect run npm test` },
    { t: 'h', text: 'What to do with the answer' },
    { t: 'p', text: 'git show 4be1d20 shows what changed in that commit. A bug that would take a day to find is often obvious in a change of ten lines. You also know who wrote it, and why, so your fix will not break what they wanted.' },
    { t: 'h', text: 'Tips' },
    { t: 'list', items: [
      'If a commit cannot be tested, for example because it does not start, say git bisect skip',
      'Did you answer wrongly? git bisect reset, and start again. It only takes minutes',
      'Bisect is one more reason for small commits that each work. If the guilty commit has 3,000 lines, you have found very little',
    ]},
    { t: 'tip', text: 'Good interview story: "I found the bug with git bisect in ten minutes." Few beginners know the command, and everyone who has used it loves it.' },
  ],
  exercise: {
    task: 'npm test fails on main, but it passed at the tag v1.0. Find the first bad commit with git bisect. When you know it, end the search, and mark that commit with a tag named broken-here.',
    hint: 'git bisect start, git bisect bad, git bisect good v1.0. Then npm test and answer, or use git bisect run npm test. Copy the hash, run git bisect reset, and then git tag broken-here <hash>.',
    solution: `npm test
git bisect start
git bisect bad
git bisect good v1.0
git bisect run npm test
git bisect reset
git tag broken-here <hash of "Tidy up the price file">`,
    sim: () => scenario('git init', save('Add the price rules', { 'price.js': PRICE('1.2') }), 'git tag v1.0', save('Add a header', { 'header.html': '<header>Shop</header>' }), save('Add a footer', { 'footer.html': '<footer>2026</footer>' }),
      save('Use the new logo', { 'header.html': '<header><img alt="Shop"></header>' }), save('Tidy up the price file', { 'price.js': PRICE('1.02') }), save('Add a search box', { 'search.html': '<input type="search">' }),
      save('Improve the footer', { 'footer.html': '<footer>2026 · Contact</footer>' }), save('Write the about page', { 'about.html': '<h1>About</h1>' }), save('Add opening hours', { 'hours.html': '<p>9 to 5</p>' }),
      r => { r.scripts = { test: { file: 'price.js', includes: 'price * 1.2;', name: 'adds 20% tax' } } }),
    tests: [
      { id: 'bisect-1', label: 'broken-here marks the first bad commit', check: r => commitOf(r, 'broken-here')?.msg === 'Tidy up the price file' && !!r.tags['broken-here'] },
      { id: 'bisect-2', label: 'the search has ended, and you are back on main', check: r => !r.bisect && r.head === 'main' && !!r.tags['broken-here'] },
    ],
  },
}
