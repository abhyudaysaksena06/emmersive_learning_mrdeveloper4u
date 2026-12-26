import { test } from 'node:test'
import assert from 'node:assert/strict'
import { missions } from './missions.js'
import { closeEditor, initialRepo, runCommand, upgradeRepo } from './gitEngine.js'
import { play } from './git/play.js'
import { fileAt, messages } from './git/scenario.js'

for (const m of missions.filter(m => m.type === 'terminal')) {
  test(`mission ${m.id}: each step starts unsolved and is solved by its commands`, () => {
    let repo = m.repo?.() ?? initialRepo()
    for (const s of m.steps) {
      if (s.event) repo = s.event(repo)
      assert.ok(s.hint, `"${s.title}" has no hint`)
      assert.ok(!s.tests.every(t => t.check(repo)), `"${s.title}" is solved before it starts`)
      const { repo: next, transcript, left } = play(repo, s.cmd, s.edits)
      assert.equal(left, 0, s.title)
      for (const t of s.tests) assert.ok(t.check(next), `"${s.title}": "${t.label}" fails\n${transcript}`)
      repo = next
    }
  })
}

const run = (repo, ...lines) => lines.reduce((r, line) => runCommand(r, line).repo, repo)

test('a command never changes the repository it was given', () => {
  const before = run(initialRepo(), 'git init', 'echo a > a.txt')
  const copy = structuredClone(before)
  run(before, 'git add .', 'git commit -m "Add a"', 'rm a.txt')
  assert.deepEqual(before, copy)
})

test('a conflict keeps both sides, and abort goes back', () => {
  const r = run(initialRepo(), 'git init', 'echo one > a.txt', 'git add .', 'git commit -m "Start"', 'git switch -c b', 'echo two > a.txt', 'git commit -am "Two"',
    'git switch main', 'echo three > a.txt', 'git commit -am "Three"', 'git merge b')
  assert.equal(r.files['a.txt'], '<<<<<<< HEAD\nthree\n=======\ntwo\n>>>>>>> b\n')
  assert.equal(run(r, 'git merge --abort').files['a.txt'], 'three\n')
})

test('closing the editor of a commit without a message makes no commit', () => {
  const r = run(initialRepo(), 'git init', 'echo a > a.txt', 'git add .', 'git commit')
  assert.ok(r.editor)
  assert.deepEqual(messages(closeEditor(r, null).repo), [])
  assert.deepEqual(messages(closeEditor(r, 'Add a\n# a comment\n').repo), ['Add a'])
})

test('a repository saved by the first version of the simulator still opens', () => {
  const old = {
    initialized: true, head: 'main', staged: ['b.txt'], remote: 'https://github.com/you/practice-repo.git', pushed: { main: 1 }, mergedFrom: [],
    files: { 'a.txt': 'one\n', 'b.txt': 'two\n' }, index: { 'a.txt': 'one\n', 'b.txt': 'two\n' },
    branches: { main: [{ hash: 'abc1234', msg: 'Add a', tree: { 'a.txt': 'one\n' } }] }, version: 2,
  }
  const r = run(upgradeRepo(old), 'git commit -m "Add b"', 'git push')
  assert.deepEqual(messages(r), ['Add b', 'Add a'])
  assert.equal(fileAt(r, 'HEAD', 'b.txt').trim(), 'two')
})
