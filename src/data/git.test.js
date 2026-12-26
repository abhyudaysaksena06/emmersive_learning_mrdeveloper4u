import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { courseMap, flatLessons } from './index.js'
import { play } from '../playground/git/play.js'

const lessons = flatLessons(courseMap.git)
const example = (path) => new URL(`../../examples/team-glossary/${path}`, import.meta.url)

for (const { id, exercise: ex } of lessons.filter(l => l.exercise?.sim)) {
  test(`${id}: every check fails at the start and passes with the solution`, () => {
    const start = ex.sim()
    for (const t of ex.tests) assert.ok(!t.check(start), `"${t.label}" passes before the learner did anything`)
    const { repo, transcript, left } = play(start, ex.solution, ex.edits)
    assert.equal(left, 0, 'the solution opens an editor less often than it has edits')
    for (const t of ex.tests) assert.ok(t.check(repo), `"${t.label}" fails after the solution\n${transcript}`)
  })
}

test('explanations have a piece of code and a text', () => {
  for (const { id, blocks } of lessons) {
    for (const item of blocks.flatMap(b => b.explain ?? [])) assert.match(item, /\S — \S/, `${id}: ${item}`)
  }
})

test('the final project shows the same files as the tested example', () => {
  const blocks = lessons.filter(l => l.id.startsWith('project-')).flatMap(l => l.blocks).filter(b => b.file && b.file !== 'the conflict')
  assert.ok(blocks.length > 5)
  for (const b of blocks) assert.ok(readFileSync(example(b.file), 'utf8').includes(b.code), `${b.file} differs from the example`)
})
