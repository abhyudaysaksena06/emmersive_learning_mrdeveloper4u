// Final project of the Git track: a small site built the way a team builds it.
// The files shown here are the ones in examples/team-glossary (npm test compares them).
import { HUB, commitOf, hub, hubFile, hubLog, hubPull, issue, onSite, published, pull, save, scenario, teammate } from '../../playground/git/scenario.js'

const signedIn = 'gh auth login'
const terms = (...names) => ['[', ...names.map((n, i) => `  { "term": "${n}", "meaning": "${MEANING[n]}" }${i < names.length - 1 ? ',' : ''}`), ']']
const MEANING = {
  branch: 'A movable name for a line of commits.',
  commit: 'A snapshot of the project, with a message and an author.',
  merge: 'Joining the work of two branches.',
  'pull request': 'A request to review a branch and merge it.',
  rebase: 'Moving commits so that they start from another commit.',
  tag: 'A fixed name for one commit.',
}
const parsed = (text) => { try { return JSON.parse(text) } catch { return null } }

export const projectPlan = {
  id: 'project-plan',
  title: 'Final project, part 1: plan & set up',
  minutes: 40,
  blocks: [
    { t: 'p', text: 'Now you put it all together. You will build a small website called Team glossary, which explains Git words in one sentence each. The site is easy on purpose. What you practise, and what you can show later, is how it is built: with issues, branches, pull requests, reviews, checks, a real conflict, a release and a live address.' },
    { t: 'h', text: 'What it will have at the end' },
    { t: 'list', items: [
      'A public repository with a README, a license and a guide for helpers',
      'At least five closed issues, and a merged pull request for each of them',
      'A protected main, and tests that run for every pull request',
      'One merge conflict that you solved, and one review with real comments',
      'Version v1.0.0 as a release, and the site online',
    ]},
    { t: 'h', text: 'Alone or together?' },
    { t: 'p', text: 'It is best with a friend. Invite them at Settings, Collaborators, and share the work. If you are alone, you play both parts: in part 3, you make a second clone of the repository in another folder, and pretend that it belongs to your teammate Maya. Git does not know the difference.' },
    { t: 'h', text: 'Step 1: the repository' },
    { t: 'code', lang: 'bash', code: `gh repo create team-glossary --public --license mit --clone
cd team-glossary
mkdir -p site test .github/workflows` },
    { t: 'p', text: 'Now add the files. The complete project is on GitHub, so you can copy package.json and the folders site and test from there. Leave the workflows, the README and the other guides for later: they are the work of your first issues.' },
    { t: 'link', href: 'https://github.com/abhyudaysaksena06/emmersive_learning_mrdeveloper4u/tree/main/examples/team-glossary', text: 'Open examples/team-glossary on GitHub' },
    { t: 'p', text: 'These are the two files that you will work with:' },
    { t: 'code', file: 'site/terms.json', code: `[
  { "term": "branch", "meaning": "A movable name for a line of commits." },
  { "term": "commit", "meaning": "A snapshot of the project, with a message and an author." },
  { "term": "merge", "meaning": "Joining the work of two branches." }
]` },
    { t: 'code', file: 'test/glossary.test.js', code: `const terms = JSON.parse(readFileSync(new URL('../site/terms.json', import.meta.url), 'utf8'))
const names = terms.map(t => t.term)

test('every term has a meaning that ends with a full stop', () => {
  for (const { term, meaning } of terms) assert.match(meaning, /\\S.*\\.$/, term)
})

test('the terms are in alphabetical order, and none appears twice', () => {
  assert.deepEqual(names, [...new Set(names)].sort((a, b) => a.localeCompare(b)))
})`, explain: [
      'JSON.parse(…) — if someone forgets a comma, the test fails right here',
      'alphabetical order — a rule that a computer checks is a rule nobody has to argue about',
    ]},
    { t: 'code', lang: 'bash', code: `npm test
npm start                 # look at it in the browser

git add package.json site test
git commit -m "Start the glossary with three terms"
git push -u origin main` },
    { t: 'p', text: 'This is the last time that you push to main directly.' },
    { t: 'h', text: 'Step 2: the plan' },
    { t: 'p', text: 'Write the work down as issues before you start. Give each one a clear end, for example as a checklist.' },
    { t: 'code', lang: 'bash', code: `gh issue create --title "Run the tests for every pull request" --body "Done when a pull request shows a green or red check."
gh issue create --title "Explain how to help" --body "CONTRIBUTING.md, a template for pull requests, and a README."
gh issue create --title "Add the term pull request" --body "One sentence. Keep the list in alphabetical order."
gh issue create --title "Add the term rebase" --body "One sentence. Keep the list in alphabetical order."
gh issue create --title "Publish the site" --body "Done when the live address is in the README."` },
    { t: 'h', text: 'Step 3: protect main' },
    { t: 'p', text: 'In Settings, Rules, Rulesets, create a branch ruleset for the default branch. Set it to active, require a pull request, and block force pushes. With a friend, require one approval. Alone, leave it at 0. You add the check in part 2, after it has run once.' },
    { t: 'tip', text: 'Try git push on main once more, to see that the rule works. Then undo the commit with git reset --soft HEAD~1.' },
  ],
  exercise: {
    task: 'Rehearse it here first, then do it for real. The files are ready in this folder. Commit them, create the public repository team-glossary on GitHub from this folder and push. Then open at least three issues, each with a title and a body.',
    hint: 'gh repo create team-glossary --public --source=. --push connects this folder and pushes it in one go. You need gh auth login first.',
    solution: `gh auth login
git add .
git commit -m "Start the glossary with three terms"
gh repo create team-glossary --public --source=. --push
gh issue create --title "Run the tests for every pull request" --body "Done when a pull request shows a green or red check."
gh issue create --title "Add the term pull request" --body "One sentence. Keep the list in alphabetical order."
gh issue create --title "Publish the site" --body "Done when the live address is in the README."
gh issue list`,
    sim: () => scenario('git init', r => { r.files = { 'site/terms.json': terms('branch', 'commit', 'merge').join('\n') + '\n', 'site/index.html': '<h1>Team glossary</h1>\n', 'package.json': '{ "name": "team-glossary" }\n' } }),
    tests: [
      { id: 'project-plan-1', label: 'team-glossary is on GitHub, with your files on main', check: r => !!hubFile(r, 'main', 'site/terms.json', MINE) && !!hubFile(r, 'main', 'package.json', MINE) },
      { id: 'project-plan-2', label: 'it is public', check: r => hubLog(r, 'main', MINE).length > 0 && !hub(r, MINE).private },
      { id: 'project-plan-3', label: 'three issues have a title and a body', check: r => hub(r, MINE).issues.filter(i => i.title.length >= 10 && i.body.length >= 10).length >= 3 },
    ],
  },
}
const MINE = 'https://github.com/you/team-glossary.git'

export const projectWorkflow = {
  id: 'project-workflow',
  title: 'Final project, part 2: checks & your first pull requests',
  minutes: 45,
  blocks: [
    { t: 'p', text: 'From now on, every change goes the same way: an issue, a branch, a pull request, a green check, a merge. Do the first two issues like this. After the third time, it will feel normal.' },
    { t: 'h', text: 'Issue 1: run the tests' },
    { t: 'code', lang: 'bash', code: `gh issue edit 1 --add-assignee @me
git switch -c ci/tests` },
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
      - run: npm test` },
    { t: 'p', text: 'The project has no packages to install, so there is no npm ci. Before you believe a green check, see it red once: put the terms in the wrong order, push, and look at the pull request. Then put them right again.' },
    { t: 'code', lang: 'bash', code: `git add .github
git commit -m "Run the tests for every pull request"
git push -u origin ci/tests
gh pr create --title "Run the tests for every pull request" --body "Closes #1"
gh pr checks --watch
gh pr merge --squash --delete-branch` },
    { t: 'p', text: 'Then go back to your ruleset, turn on "Require status checks to pass", and add the check named test. From this moment, broken code cannot reach main.' },
    { t: 'h', text: 'Issue 2: help the helpers' },
    { t: 'code', file: '.github/pull_request_template.md', code: `## What and why



## How to check it



Closes #

- [ ] \`npm test\` passes on my computer
- [ ] I read my own diff` },
    { t: 'code', file: 'CONTRIBUTING.md', code: `# How to help

1. Pick an open issue and assign it to yourself.
2. Make a branch from a fresh \`main\`, such as \`add/rebase\` or \`fix/search\`.
3. Add your term to \`site/terms.json\`. Keep the list in alphabetical order.
4. Run \`npm test\`. You need Node 24, and there is nothing to install.
5. Open a pull request that says "Closes #" and the number of the issue.` },
    { t: 'p', text: 'Put these two and a README on a branch named docs/contributing. Make a separate commit for each file, and look at your own pull request on GitHub before you merge it. Does the template appear the next time you open one?' },
    { t: 'h', text: 'Before you go on' },
    { t: 'list', items: [
      'Two issues are closed, and each links to its pull request',
      'gh run list shows green runs, and at least one red one',
      'git log --oneline on main reads like a list of finished things',
    ]},
    { t: 'tip', text: 'Did you forget to make a branch and commit on main? You know this one: git switch -c the-branch, and later git reset --hard origin/main on main.' },
  ],
  exercise: {
    task: 'Rehearse one full round. Issue 3 asks for the term "pull request". Assign it to yourself, make a branch, and add the term to site/terms.json in alphabetical order. The check on GitHub wants valid order too. Open a pull request that closes the issue, wait for a green check, and squash and merge it.',
    hint: 'The new line comes after merge. Mind the commas: every line has one, except the last. npm test tells you if it is right.',
    solution: `gh issue view 3
gh issue edit 3 --add-assignee @me
git switch -c add/pull-request
nano site/terms.json
# in the editor: a comma after the line with merge, and below it:
#   { "term": "pull request", "meaning": "A request to review a branch and merge it." }
npm test
git commit -am "Add the term pull request"
git push -u origin add/pull-request
gh pr create --title "Add the term pull request" --body "Closes #3"
gh pr checks
gh pr merge --squash --delete-branch`,
    edits: [() => terms('branch', 'commit', 'merge', 'pull request').join('\n') + '\n'],
    sim: () => scenario('git init', save('Start the glossary with three terms', { 'site/terms.json': terms('branch', 'commit', 'merge') }), published(), signedIn,
      issue(3, 'Add the term pull request', 'One sentence. Keep the list in alphabetical order.'),
      onSite(s => { s.protected = ['main']; s.ci = { name: 'test', file: 'site/terms.json', includes: CHECK } }), r => { r.scripts = { test: { file: 'site/terms.json', includes: CHECK, name: 'pull request comes right after merge' } } }),
    tests: [
      { id: 'project-workflow-1', label: 'terms.json on main is valid and has the four terms in order', check: r => names(r) === 'branch,commit,merge,pull request' },
      { id: 'project-workflow-2', label: 'the new term has a meaning', check: r => parsed(hubFile(r, 'main', 'site/terms.json'))?.[3]?.meaning?.length > 10 },
      { id: 'project-workflow-3', label: 'issue 3 was yours, and the pull request closed it', check: r => { const i = hub(r).issues.find(x => x.n === 3); return i.assignee === 'you' && i.state === 'closed' && hub(r).prs.some(p => p.state === 'merged') } },
    ],
  },
}
const CHECK = '"Joining the work of two branches." },\n  { "term": "pull request"'
const names = (r) => parsed(hubFile(r, 'main', 'site/terms.json'))?.map(t => t.term).join()

export const projectConflict = {
  id: 'project-conflict',
  title: 'Final project, part 3: a teammate, a review & a conflict',
  minutes: 45,
  blocks: [
    { t: 'p', text: 'Two people now work at the same time, on the same file. A conflict will happen, and that is the plan. When you have solved one on purpose, the next one at work is just a task.' },
    { t: 'h', text: 'Bring in Maya' },
    { t: 'p', text: 'If you have a friend with you, they are Maya, on their own computer. If you are alone, make a second clone next to the first:' },
    { t: 'code', lang: 'bash', code: `cd ..
gh repo clone team-glossary maya-glossary
cd maya-glossary
git config user.name "Maya"        # only in this folder` },
    { t: 'h', text: 'Both start from the same main' },
    { t: 'code', lang: 'bash', code: `# you, in team-glossary
git switch main && git pull
git switch -c add/pull-request     # add the term after "merge"
git push -u origin add/pull-request
gh pr create --fill

# Maya, in maya-glossary
git switch -c add/rebase           # add the term after "merge" too
git push -u origin add/rebase
gh pr create --fill` },
    { t: 'p', text: 'Do not merge yet. Review first.' },
    { t: 'h', text: 'Review each other' },
    { t: 'p', text: 'Open the pull request of the other person, go to "Files changed", and write at least two comments on lines: one question and one suggestion. Is the sentence clear for someone who has never used Git? Then answer the comments on your own pull request, and push at least one improvement as a new commit. GitHub does not let you approve your own pull request, but comments work, also when you play both parts.' },
    { t: 'h', text: 'Merge the first one, meet the conflict in the second' },
    { t: 'p', text: 'Merge Maya’s pull request. Yours now says "This branch has conflicts that must be resolved". Both of you added a line below "merge", and Git cannot know which one comes first.' },
    { t: 'code', lang: 'bash', code: `# you, on add/pull-request
git fetch
git merge origin/main
# CONFLICT (content): Merge conflict in site/terms.json` },
    { t: 'code', file: 'the conflict', code: `  { "term": "commit", "meaning": "A snapshot of the project, with a message and an author." },
  { "term": "merge", "meaning": "Joining the work of two branches." },
<<<<<<< HEAD
  { "term": "pull request", "meaning": "A request to review a branch and merge it." }
=======
  { "term": "rebase", "meaning": "Moving commits so that they start from another commit." }
>>>>>>> origin/main
]`, explain: [
      '<<<<<<< HEAD — your line comes first',
      '======= — the border between the two',
      '>>>>>>> origin/main — the line that came with Maya’s work',
    ]},
    { t: 'p', text: 'You need both lines, in alphabetical order. Look closely: your line was the last one and has no comma at the end. If you only delete the markers, the file is no longer valid JSON. This is why you run the tests after every conflict.' },
    { t: 'code', lang: 'bash', code: `npm test
git add site/terms.json
git commit                     # keep the message that Git suggests
git push
gh pr merge --squash --delete-branch` },
    { t: 'h', text: 'Now with a rebase' },
    { t: 'p', text: 'Do the same once more with two new terms, such as "stash" and "tag". This time, solve it with git rebase origin/main, then git add, git rebase --continue and git push --force-with-lease. Compare the two histories. Which one do you like more?' },
    { t: 'tip', text: 'When you have a conflict in a big team, talk to the person who wrote the other side. Two minutes on the phone are better than guessing what they wanted.' },
  ],
  exercise: {
    task: 'Your pull request 4 adds "pull request", and Maya’s pull request 5 adds "rebase", both after "merge". Approve hers and squash and merge it first. Then bring main into your branch, solve the conflict so that all five terms are in order and the JSON is valid, push, and merge yours.',
    hint: 'gh pr review 5 --approve, then gh pr merge 5 --squash. After git fetch and git merge origin/main, remove the three marker lines with nano and add the missing comma.',
    solution: `gh pr diff 5
gh pr review 5 --approve
gh pr merge 5 --squash --delete-branch
git fetch
git merge origin/main
cat site/terms.json
nano site/terms.json
# in the editor: delete the three marker lines, and put a comma after the line
# with pull request. The line with rebase comes last and has no comma.
git add site/terms.json
git commit -m "Merge main into add/pull-request"
git push
gh pr merge 4 --squash --delete-branch
git log --oneline`,
    edits: [() => terms('branch', 'commit', 'merge', 'pull request', 'rebase').join('\n') + '\n'],
    sim: () => scenario('git init', save('Start the glossary with three terms', { 'site/terms.json': terms('branch', 'commit', 'merge') }), published(), signedIn, 'git switch -c add/pull-request',
      save('Add the term pull request', { 'site/terms.json': terms('branch', 'commit', 'merge', 'pull request') }), 'git push -u origin add/pull-request',
      teammate('add/rebase', 'Add the term rebase', { 'site/terms.json': terms('branch', 'commit', 'merge', 'rebase') }), pull(4, 'Add the term pull request', 'add/pull-request', { author: 'you' }), pull(5, 'Add the term rebase', 'add/rebase')),
    tests: [
      { id: 'project-conflict-1', label: 'you approved Maya’s pull request, and it is merged', check: r => hubPull(r, 5).state === 'merged' && hubPull(r, 5).reviews.some(v => v.kind === 'approve') },
      { id: 'project-conflict-2', label: 'yours is merged too', check: r => hubPull(r, 4).state === 'merged' },
      { id: 'project-conflict-3', label: 'terms.json on main is valid, with all five terms in order', check: r => names(r) === 'branch,commit,merge,pull request,rebase' },
    ],
  },
}

export const projectRelease = {
  id: 'project-release',
  title: 'Final project, part 4: publish, release & show it',
  minutes: 40,
  blocks: [
    { t: 'p', text: 'The work is done when other people can use it. In this part, the site goes online, you give it a version, and you prepare it so that a stranger understands in one minute what you can do.' },
    { t: 'h', text: 'Put it online' },
    { t: 'p', text: 'In Settings, Pages, choose "GitHub Actions" as the source. Then add this file on a branch named ci/publish. It publishes only the folder site, so tests and notes stay out.' },
    { t: 'code', file: '.github/workflows/deploy.yml', code: `jobs:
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
      - run: npm test
      - uses: actions/configure-pages@v6
      - uses: actions/upload-pages-artifact@v5
        with:
          path: site
      - uses: actions/deploy-pages@v5
        id: deployment` },
    { t: 'p', text: 'The top of the file, with name, on, permissions and concurrency, is the same as in the lesson about publishing. After the merge, open the Actions tab and wait for the address. Then open the site on your phone.' },
    { t: 'h', text: 'The front page' },
    { t: 'code', file: 'README.md', code: `**[Open the glossary](https://YOU.github.io/team-glossary/)**

![Test](https://github.com/YOU/team-glossary/actions/workflows/test.yml/badge.svg)`, explain: [
      '![Test](…/badge.svg) — a small picture that shows whether the last test run was green. Replace YOU with your account name in both lines',
    ]},
    { t: 'h', text: 'Version 1.0.0' },
    { t: 'code', lang: 'bash', code: `git switch main && git pull
git tag -a v1.0.0 -m "First public version"
git push origin v1.0.0
gh release create v1.0.0 --title "v1.0.0" --generate-notes` },
    { t: 'p', text: 'Read the generated notes and rewrite them for a visitor: what can they do with the site?' },
    { t: 'h', text: 'Practise an emergency' },
    { t: 'p', text: 'Merge a small mistake on purpose, for example a wrong meaning. Then take it back the professional way: a revert on a branch, a pull request, a merge, and the version v1.0.1. Now you have done it once when it did not matter.' },
    { t: 'h', text: 'Check your work' },
    { t: 'p', text: 'The Git gym from the next lesson can look at your repository and tell you what is missing. Download it there, go into the folder team-glossary, and run it with the word project, such as: bash ../git-gym.sh project. Then go through the rest yourself:' },
    { t: 'list', items: [
      'Someone who has never seen the project can explain it after reading the first lines of the README',
      'Every merged pull request says why, and links to an issue',
      'The site works on a phone and with the keyboard',
      'No branch is left over, and no issue is open that is done',
    ]},
    { t: 'h', text: 'Show it' },
    { t: 'p', text: 'Pin the repository on your profile. In your CV, do not write "Git" in a list of words. Write what you did, with a link: "Built a small site with a team workflow: issues, reviewed pull requests, automatic tests and publishing." In an interview, open the pull request with the conflict and tell the story: what happened, how you noticed, what you did.' },
    { t: 'h', text: 'Do you want more?' },
    { t: 'list', items: [
      'Add a filter for beginner and advanced words, in three small pull requests',
      'Make an issue template for new terms in .github/ISSUE_TEMPLATE',
      'Add a test that checks that index.html has a title and a language',
      'Invite someone who learns with you, label two issues "good first issue", and review their first pull request',
    ]},
    { t: 'tip', text: 'Then do it for real: find one small thing to improve in a tool you use, and send your first open source pull request.' },
  ],
  exercise: {
    task: 'Rehearse the release and the emergency. Tag the newest commit on main as v1.0.0 with a message, push the tag and create a release with notes. Then Maya merges something wrong: the commit "Explain merge" says that a merge deletes a branch. It is on GitHub already. Pull it, revert it on a branch named revert/merge through a pull request, and release the repaired main as v1.0.1.',
    hint: 'Tag BEFORE you pull, so that v1.0.0 is the good version. Main is protected, so the revert needs a branch and a pull request. After the merge, make sure that your main is up to date before you tag v1.0.1.',
    solution: `git tag -a v1.0.0 -m "First public version"
git push origin v1.0.0
gh release create v1.0.0 --title "v1.0.0" --notes "Look up Git words in one sentence each."
git pull
git log -1 -p
git switch -c revert/merge
git revert --no-edit <hash of "Explain merge">
git push -u origin revert/merge
gh pr create --title "Bring back the right meaning of merge" --body "A merge does not delete a branch."
gh pr merge --squash --delete-branch
git tag -a v1.0.1 -m "Correct the meaning of merge"
git push origin v1.0.1
gh release create v1.0.1 --title "v1.0.1" --notes "Fixed: the meaning of merge was wrong."`,
    sim: () => scenario('git init', save('Start the glossary', { 'site/terms.json': terms('branch', 'commit', 'merge') }), save('Add the term tag', { 'site/terms.json': terms('branch', 'commit', 'merge', 'tag') }), published(), signedIn, onSite(s => { s.protected = ['main'] }),
      teammate('main', 'Explain merge', { 'site/terms.json': terms('branch', 'commit', 'merge', 'tag').map(l => l.replace(MEANING.merge, 'Deleting a branch.')) })),
    tests: [
      { id: 'project-release-1', label: 'v1.0.0 marks the last good commit, and has a release', check: r => commitOf(r, 'v1.0.0')?.msg === 'Add the term tag' && hub(r).releases.some(x => x.tag === 'v1.0.0' && x.notes) },
      { id: 'project-release-2', label: 'main has the right meaning again, through a merged pull request', check: r => hubFile(r, 'main', 'site/terms.json').includes(MEANING.merge) && hubLog(r).length === 4 && hub(r).prs.some(p => p.state === 'merged') },
      { id: 'project-release-3', label: 'the wrong commit is still in the history', check: r => hubLog(r).length === 4 && hubLog(r).some(c => c.msg === 'Explain merge') },
      { id: 'project-release-4', label: 'v1.0.1 is on GitHub, marks the repaired main, and has a release', check: r => hub(r).tags['v1.0.1']?.hash === hub(r).branches.main && hub(r).releases.some(x => x.tag === 'v1.0.1' && x.notes) },
    ],
  },
}

export const interviewReady = {
  id: 'interview-ready',
  title: 'Git gym, interview questions & cheat sheet',
  minutes: 25,
  blocks: [
    { t: 'p', text: 'You have seen everything. Now it has to become a habit. This page is for coming back: a gym for real Git on your computer, the questions that interviewers ask, and the commands on one page.' },
    { t: 'h', text: 'Git gym: real repositories, really broken' },
    { t: 'p', text: 'The gym is a small script. It builds a repository with a problem in it, you repair it with your own Git, and it checks the result. Nothing outside the folder git-gym is touched. Open the script and read it first, as you should with every script from the internet.' },
    { t: 'link', href: '/practice/git-gym.sh', download: 'git-gym.sh', text: 'Download git-gym.sh' },
    { t: 'code', lang: 'bash', code: `# on Windows, use the terminal named Git Bash
# go to the folder where you saved the script

bash git-gym.sh list          # the ten rooms
bash git-gym.sh start 1       # build room 1 and read the task
cd git-gym/room-1             # solve it with real Git
bash ../../git-gym.sh check 1 # did it work?` },
    { t: 'h', text: 'Questions you will hear' },
    { t: 'list', items: [
      'What is the difference between merge and rebase? Merge joins two lines and keeps both as they were. Rebase copies my commits onto the other line, so the history is straight, but the commits are new. I do not rebase what others already use',
      'What is the difference between fetch and pull? Fetch only downloads. Pull downloads and then changes my branch',
      'reset or revert? Reset moves my branch back and is for commits that only I have. Revert adds a new commit that undoes an old one, so it is safe on main',
      'You committed to the wrong branch. What do you do? I create the right branch where I am, and then move the wrong one back',
      'You pushed a password. What do you do? First, I replace it at the service, because somebody may have it already. Then I tell the team, and only then I think about the history',
      'How do you find the commit that broke something? git bisect: a good and a bad commit, and half of the rest disappears with each test',
      'How do you solve a conflict? I find out what both sides wanted, combine them, run the tests, and ask the other person if I am not sure',
      'What makes a good pull request? It is small, does one thing, says why, and I have read it myself first',
      'What does your workflow look like? Tell them about your final project, with the link',
    ]},
    { t: 'h', text: 'The commands on one page' },
    { t: 'code', lang: 'bash', code: `# every day
git status                      git switch main && git pull
git switch -c feature/x         git add -p
git commit -m "Say why"         git push -u origin feature/x

# look
git log --oneline --graph --all git diff main...HEAD
git blame file                  git log -S "text"

# combine
git merge origin/main           git rebase origin/main
git cherry-pick HASH            git stash push -u -m "what it is"

# repair
git restore file                git restore --staged file
git commit --amend              git reset --soft HEAD~1
git revert HASH                 git reflog

# stop
git merge --abort               git rebase --abort` },
    { t: 'h', text: 'When you are lost' },
    { t: 'list', items: [
      '1. Stop typing. Nothing gets better through a quick --force',
      '2. git status tells you what is going on, and often what to do',
      '3. Make a safety copy: git branch backup',
      '4. git reflog lists every place where you have been',
      '5. As long as it was committed, it is nearly always there',
    ]},
    { t: 'tip', text: 'Do one room of the gym every few days, not all ten in one evening. Remembering something you had nearly forgotten is what makes it stick.' },
  ],
  exercise: {
    task: 'The final test: one messy repository, without step-by-step help. (1) A finished commit "Add the search" sits on main, but was never pushed. It belongs on a branch named feature/search, and main should be as it is on GitHub. (2) The branch feature/export was deleted by mistake. Bring it back. (3) The commit "Change the price" on main is wrong and public. Undo it safely, and push main.',
    hint: 'Do it in this order. For (1), create the branch where you are, then move main back to origin/main. For (2), git reflog knows the lost commit. For (3), think about which command is safe for public commits.',
    solution: `git log --oneline
git branch feature/search
git reset --hard origin/main
git reflog
git branch feature/export <lost "Finish the export">
git revert --no-edit <hash of "Change the price">
git push
git log --oneline --graph --all`,
    sim: () => scenario('git init', save('Start the shop', { 'price.txt': '10' }), 'git switch -c feature/export', save('Start the export', { 'export.js': 'let rows = [];' }), save('Finish the export', { 'export.js': ['let rows = [];', 'download(rows);'] }), 'git switch main', 'git branch -D feature/export',
      save('Change the price', { 'price.txt': '1' }), save('Add the opening hours', { 'hours.txt': '9 to 5' }), published(HUB), save('Add the search', { 'search.js': 'find();' })),
    tests: [
      { id: 'interview-ready-1', label: 'feature/search has the commit, and main does not', check: r => commitOf(r, 'feature/search')?.msg === 'Add the search' && !hubLog(r).some(c => c.msg === 'Add the search') && !r.commits[r.branches.main].tree['search.js'] },
      { id: 'interview-ready-2', label: 'feature/export is back, with both commits', check: r => r.branches['feature/export'] && commitOf(r, 'feature/export')?.msg === 'Finish the export' },
      { id: 'interview-ready-3', label: 'the price on GitHub is 10 again, and the opening hours are still there', check: r => hubFile(r, 'main', 'price.txt')?.trim() === '10' && hubFile(r, 'main', 'hours.txt') !== null && hubLog(r).length === 4 },
      { id: 'interview-ready-4', label: 'no public commit was removed', check: r => hubLog(r).length === 4 && hubLog(r).some(c => c.msg === 'Change the price') },
    ],
  },
}
