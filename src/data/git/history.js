// Git lessons: reading history, finding things in it, and how it is stored.
import { blobOf, commitOf, fileAt, log, messages, save, scenario } from '../../playground/git/scenario.js'

export const readingHistory = {
  id: 'reading-history',
  title: 'Reading history: log & diff',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'A time machine is useless if you cannot see the timeline. git log lists commits newest-first; git diff shows exactly which lines changed.' },
    { t: 'code', lang: 'bash', code: `git log --oneline          # compact history\ngit log --oneline --graph  # visualize branches\ngit diff                   # unstaged changes\ngit diff --staged          # staged changes\ngit show HEAD              # what the last commit changed`, explain: [
      'git log --oneline — one commit per line: short hash + message, newest first',
      '--graph — adds ASCII lines showing how branches split and merge',
      'git diff — shows the exact lines you changed but have NOT staged yet',
      'git diff --staged — same, but for what IS staged (what the next commit will contain)',
      'git show HEAD — HEAD = "where I am now"; shows the full change of the latest commit',
    ]},
    { t: 'h', text: 'How to read a diff' },
    { t: 'code', lang: 'diff', code: `diff --git a/cart.js b/cart.js
@@ -1,4 +1,4 @@
 export function total(items) {
-  return items.length * 10;
+  return items.reduce((sum, i) => sum + i.price, 0);
 }`, explain: [
      '@@ -1,4 +1,4 @@ — where we are: 4 lines from line 1 in the old file, 4 lines from line 1 in the new one',
      '-  return items.length — a minus means this line was removed',
      '+  return items.reduce — a plus means this line was added',
      'export function… — no sign means nothing changed; it is only there so that you can find your way',
    ]},
    { t: 'p', text: 'Git has no "edited" line. A changed line always shows as one line removed and one line added.' },
    { t: 'h', text: 'Pointing at a commit' },
    { t: 'p', text: 'Every commit has a hash like a1b2c3d — its unique ID. HEAD is a pointer meaning "where you are right now", usually the latest commit of your current branch. You can count back from it.' },
    { t: 'list', items: [
      'HEAD~1 is one commit before HEAD, and HEAD~3 is three before',
      'git show HEAD~1 shows what the commit before the last one changed',
      'git diff HEAD~3 HEAD compares now with three commits ago',
      'git show HEAD~1:notes.txt prints the file as it was back then, without changing anything',
    ]},
    { t: 'tip', text: 'Read git diff --staged before every commit. It takes ten seconds, and it catches the forgotten console.log, the test password and the file that should not be there.' },
  ],
  exercise: {
    task: 'Edit notes.txt by adding a second line. Look at the diff before you stage it, then commit it. After that, find out what the very first version of notes.txt said, and write that text into a file named first.txt.',
    hint: 'git log --oneline shows the commits. git show <hash>:notes.txt prints the file as it was in that commit.',
    solution: `echo "one more line" >> notes.txt
git diff
git add notes.txt
git commit -m "Add another line"
git log --oneline
git show HEAD~2:notes.txt
echo "buy milk" > first.txt`,
    sim: () => scenario('git init', save('Add notes', { 'notes.txt': 'buy milk' }), save('Rewrite the notes', { 'notes.txt': 'learn git' })),
    tests: [
      { id: 'reading-history-1', label: 'a third commit adds a line to notes.txt', check: r => log(r).length >= 3 && fileAt(r, 'HEAD', 'notes.txt')?.startsWith('learn git\n') && fileAt(r, 'HEAD', 'notes.txt').trim().split('\n').length >= 2 },
      { id: 'reading-history-2', label: 'first.txt has the text of the first version', check: r => r.files['first.txt']?.trim() === 'buy milk' },
    ],
  },
}

export const searchingHistory = {
  id: 'searching-history',
  title: 'Finding who, when and why',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'On your first day in a job you get a repository with 20,000 commits. You will not read them all. You will ask it questions: when did this line change? Who knows about this file? Why is this strange number here?' },
    { t: 'h', text: 'Narrow the log' },
    { t: 'code', lang: 'bash', code: `git log --oneline -5                 # the last five
git log --oneline -- cart.js         # only commits that touched this file
git log --author="Maya"              # by one person
git log --grep="discount"            # the message contains this word
git log --since="2 weeks ago"        # by date
git log -p -- cart.js                # with the diff of each commit
git log --stat                       # with a summary of the files` },
    { t: 'p', text: 'You can combine them. git log --author="Maya" --grep="fix" -- src/ finds the fixes that Maya made in one folder.' },
    { t: 'h', text: 'When did this text appear, or disappear?' },
    { t: 'p', text: 'git log -S "text" is called the pickaxe. It finds the commits that added or removed that text. It is the best way to learn where a piece of code came from, or which commit deleted it.' },
    { t: 'code', lang: 'bash', code: `git log -S "FREE_SHIPPING" --oneline
git show a1b2c3d      # then read the whole commit` },
    { t: 'h', text: 'Who wrote this line?' },
    { t: 'code', lang: 'bash', code: `git blame cart.js
# 4f1d2aa (Maya Jan 5  1) const LIMIT = 50;
# 9c01b7e (Tom  Jan 6  2) const FEE = 4.9;

git blame -L 10,20 cart.js     # only lines 10 to 20
git blame -w cart.js           # ignore changes that only moved spaces`, explain: [
      '4f1d2aa — the commit that last changed the line. Run git show on it to see the reason',
      'Maya — who made that commit. The name is a person to ask, not a person to accuse',
    ]},
    { t: 'p', text: 'Blame shows only the last change to a line. If that commit just reformatted the file, blame the version before it: git blame 4f1d2aa~1 -- cart.js.' },
    { t: 'h', text: 'What did we change since then?' },
    { t: 'code', lang: 'bash', code: `git diff v1.0 v1.1                 # two versions
git diff main...my-branch          # what my branch added since it split off
git log main..my-branch --oneline  # commits on my branch that main lacks` },
    { t: 'tip', text: 'On GitHub, open any file and press "Blame", or press "History" above it. Press the period key in a repository to open it in a browser version of VS Code.' },
  ],
  exercise: {
    task: 'The shop charges 9 for shipping and nobody knows why. Find the commit that brought in the number: put its author in author.txt and its hash in commit.txt. Then find the commit that removed the word COUPON from shop.js, and put its hash in removed.txt.',
    hint: 'git blame shop.js answers the first question. git log -S "COUPON" --oneline answers the second: the newest result is the one that removed it.',
    solution: `git blame shop.js
echo "Priya" > author.txt
echo "<hash of "Raise shipping to cover the new courier">" > commit.txt
git log -S "COUPON" --oneline
echo "<hash of "Clean up the settings">" > removed.txt`,
    sim: () => scenario('git init',
      save('Start the shop', { 'shop.js': ['const NAME = "Shop";', 'const SHIPPING = 4;'] }, 'Maya'),
      save('Add a coupon code', { 'shop.js': ['const NAME = "Shop";', 'const SHIPPING = 4;', 'const COUPON = "SPRING";'] }, 'Tom'),
      save('Raise shipping to cover the new courier', { 'shop.js': ['const NAME = "Shop";', 'const SHIPPING = 9;', 'const COUPON = "SPRING";'] }, 'Priya'),
      save('Add opening hours', { 'hours.txt': 'Mon to Fri' }, 'Maya'),
      save('Clean up the settings', { 'shop.js': ['const NAME = "Corner Shop";', 'const SHIPPING = 9;'] }, 'Tom'),
      save('Open on Saturday', { 'hours.txt': 'Mon to Sat' }, 'Maya')),
    tests: [
      { id: 'searching-history-1', label: 'author.txt names who set shipping to 9', check: r => r.files['author.txt']?.trim().toLowerCase() === 'priya' },
      { id: 'searching-history-2', label: 'commit.txt has the hash of that commit', check: r => answers(r, 'commit.txt', 'Raise shipping') },
      { id: 'searching-history-3', label: 'removed.txt has the commit that removed COUPON', check: r => answers(r, 'removed.txt', 'Clean up') },
    ],
  },
}
const answers = (r, file, start) => { const text = r.files[file]?.trim(); return text?.length >= 4 && log(r).some(c => c.msg.startsWith(start) && c.hash.startsWith(text)) }

export const renameDelete = {
  id: 'rename-delete',
  title: 'Moving, renaming & deleting files',
  minutes: 9,
  blocks: [
    { t: 'p', text: 'Moving and deleting files are changes too, so they need to be staged and committed like any other. Git gives you a command that does both steps at once.' },
    { t: 'code', lang: 'bash', code: `git mv style.css css/main.css   # move or rename, and stage it
git rm old-page.html            # delete, and stage the deletion
git rm -r old-folder            # a whole folder
git commit -m "Move the styles into css"` },
    { t: 'p', text: 'You can also do it your own way, with mv and rm or in your editor, and then run git add -A. The -A means "all changes, also deleted files". The result is exactly the same.' },
    { t: 'h', text: 'How Git recognises a rename' },
    { t: 'p', text: 'Git does not store renames. It sees one file gone and a new one with much the same text, and works out that it was moved. This is why you should rename in one commit and rewrite in the next. If you do both at once, Git may see two unrelated files, and the history of the file breaks.' },
    { t: 'code', lang: 'bash', code: `git log --follow --oneline -- css/main.css   # history across the rename` },
    { t: 'h', text: 'Deleted is not gone' },
    { t: 'p', text: 'A deleted file still exists in every older commit, so you can get it back at any time. That is why you should delete dead code instead of commenting it out "just in case".' },
    { t: 'code', lang: 'bash', code: `git log --oneline -- old-page.html        # find the commits that touched it
git restore --source=HEAD~3 old-page.html # bring it back from 3 commits ago` },
    { t: 'h', text: 'Files that Git never knew' },
    { t: 'p', text: 'git clean removes untracked files, such as leftovers of an experiment. They were never committed, so there is no way back. Always look first.' },
    { t: 'code', lang: 'bash', code: `git clean -n     # only show what would go
git clean -f     # really delete it` },
    { t: 'tip', text: 'On Windows and Mac, Logo.png and logo.png are the same file, but on a Linux server they are not. To change only the capital letters of a name, use git mv, and your site will not lose its images after you publish it.' },
  ],
  exercise: {
    task: 'Tidy up this project in one or more commits: move style.css to css/main.css, and delete old.html. Then you find out that an earlier commit deleted logo.svg by mistake. Bring it back and commit it.',
    hint: 'mkdir css first, then git mv. For the logo: git log --oneline -- logo.svg shows the commit that deleted it, and the file is still in the commit before that one.',
    solution: `mkdir css
git mv style.css css/main.css
git rm old.html
git commit -m "Move the styles and remove the old page"
git log --oneline -- logo.svg
git restore --source=<hash of "Delete unused images">~1 logo.svg
git add logo.svg
git commit -m "Bring back the logo"`,
    sim: () => scenario('git init',
      save('Start the site', { 'index.html': '<h1>Home</h1>', 'old.html': '<h1>2019</h1>', 'style.css': ['h1 { color: teal; }', 'p { margin: 0; }'], 'logo.svg': '<svg><circle r="8"/></svg>', 'cat.svg': '<svg/>' }),
      save('Delete unused images', { 'logo.svg': null, 'cat.svg': null }), save('Write a new headline', { 'index.html': '<h1>Welcome</h1>' })),
    tests: [
      { id: 'rename-delete-1', label: 'the styles are now in css/main.css', check: r => fileAt(r, 'HEAD', 'css/main.css')?.includes('teal') && fileAt(r, 'HEAD', 'style.css') === null },
      { id: 'rename-delete-2', label: 'old.html is deleted', check: r => fileAt(r, 'HEAD', 'old.html') === null },
      { id: 'rename-delete-3', label: 'logo.svg is back, exactly as it was', check: r => fileAt(r, 'HEAD', 'logo.svg') === '<svg><circle r="8"/></svg>\n' },
    ],
  },
}

export const howGitWorks = {
  id: 'how-git-works',
  title: 'What is inside .git?',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'Git feels like magic until you see how simple it is inside. After this lesson, commands such as reset and rebase stop being spells, because you know what they move.' },
    { t: 'h', text: 'Three kinds of object' },
    { t: 'list', items: [
      'A blob is the content of one file. It has no name, only text',
      'A tree is a list of names, each with its blob. It is one folder at one moment',
      'A commit points to one tree, and adds the author, the date, the message, and its parent: the commit before it',
    ]},
    { t: 'p', text: 'So a commit is a full snapshot, not a list of differences. A diff is worked out when you ask for it, by comparing two snapshots. This stays small, because a file that did not change uses the same blob again.' },
    { t: 'code', lang: 'bash', code: `git cat-file -p HEAD
# tree   3c4e9cd
# parent 8f2a1b0
# author Ana Silva <ana@example.com>
#
# Add the menu

git cat-file -p HEAD^{tree}
# 100644 blob a906cb2   README.md
# 100644 blob 1f7a7a4   index.html`, explain: [
      'git cat-file -p — prints any object in a readable way',
      'tree 3c4e9cd — the snapshot that belongs to this commit',
      'parent 8f2a1b0 — the commit before it. The first commit has none, and a merge has two',
      'HEAD^{tree} — "the tree of the commit HEAD points to"',
    ]},
    { t: 'h', text: 'The name is the content' },
    { t: 'p', text: 'A hash is calculated from the content of the object. Change one letter and you get a completely different hash. The hash of a commit includes its parent, so every commit depends on all the history before it. That has one big consequence: nobody can change an old commit. Commands that seem to do so, such as amend and rebase, make new commits and leave the old ones behind.' },
    { t: 'h', text: 'A branch is a sticky note' },
    { t: 'p', text: 'A branch is not a copy of your files. It is a tiny file that contains one hash. When you commit, Git writes the new hash on the note of your current branch. HEAD is another note that says which branch you are on.' },
    { t: 'code', lang: 'bash', code: `cat .git/HEAD
# ref: refs/heads/main
cat .git/refs/heads/main
# 8f2a1b0c...` },
    { t: 'p', text: 'This is why making a branch takes no time, and why deleting one deletes no work, as long as another branch or tag still leads to those commits. Commits that nothing leads to stay for some weeks, and then Git cleans them up.' },
    { t: 'h', text: 'What the commands really do' },
    { t: 'list', items: [
      'git add: save the content as a blob and write it on the list for the next tree (the staging area)',
      'git commit: turn that list into a tree, make a commit, and move the branch to it',
      'git switch: point HEAD at another branch and put its tree into your folder',
      'git reset: move the current branch to another commit',
      'git merge: make a commit with two parents',
    ]},
    { t: 'tip', text: 'Never edit files in .git by hand while you are learning. Looking around with ls and cat is harmless, though, and it teaches a lot.' },
  ],
  exercise: {
    task: 'Look inside this repository. Two files have exactly the same content, so they share a blob: put the hash of that blob in blob.txt. Then put the hash of the parent of HEAD in parent.txt.',
    hint: 'git cat-file -p HEAD^{tree} lists the files with their blobs. git cat-file -p HEAD shows the parent.',
    solution: `git cat-file -p HEAD
echo "<hash of "Add the pages">" > parent.txt
git cat-file -p HEAD^{tree}
echo "<blob of a.html>" > blob.txt`,
    sim: () => scenario('git init', save('Add the pages', { 'a.html': '<h1>Hello</h1>', 'b.html': '<h1>Bye</h1>' }), save('Copy page a', { 'copy.html': '<h1>Hello</h1>', 'c.html': '<h1>Menu</h1>' })),
    tests: [
      { id: 'how-git-works-1', label: 'blob.txt has the shared blob', check: r => r.files['blob.txt']?.trim() === blobOf(r, 'copy.html') },
      { id: 'how-git-works-2', label: 'parent.txt has the parent of HEAD', check: r => { const c = commitOf(r, 'HEAD'); return r.files['parent.txt']?.trim() === (messages(r)[0] === 'Copy page a' ? c.parents[0] : log(r).find(x => x.msg === 'Add the pages').hash) } },
    ],
  },
}
