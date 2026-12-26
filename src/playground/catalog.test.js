import { test } from 'node:test'
import assert from 'node:assert/strict'
import { courseMap, flatLessons } from '../data/index.js'
import { findItem, items, newProjectId, PROJECT_KINDS } from './catalog.js'
import { stepKey } from './missions.js'
import { markNewLines } from './lineDiff.js'

test('every task has its own address and step keys, and a track that exists', () => {
  assert.equal(new Set(items.map(i => i.id)).size, items.length)
  const keys = items.flatMap(i => i.steps.map(s => stepKey(i, s)))
  assert.equal(new Set(keys).size, keys.length)
  for (const i of items) {
    assert.match(i.id, /^[a-z0-9-]{1,80}$/, `account sync skips the id ${i.id}`)
    assert.ok(courseMap[i.track], `${i.id} has the unknown track ${i.track}`)
  }
})

test('every challenge has a hint, a solution and a link to a real lesson', () => {
  for (const c of items.filter(i => i.kind === 'challenge')) {
    const [step] = c.steps
    assert.ok(step.hint && (step.solution || step.cmd) && c.blurb && [1, 2, 3].includes(c.level), c.id)
    for (const file of Object.keys(step.solution ?? {})) assert.ok(file in c.files, `${c.id}: ${file} is not one of its files`)
    const [course, lesson] = c.lesson.split('/')
    assert.ok(flatLessons(courseMap[course]).some(l => l.id === lesson), `${c.id} links to ${c.lesson}, which does not exist`)
  }
})

test('a new project can be found again by its address', () => {
  for (const kind of Object.keys(PROJECT_KINDS)) assert.equal(findItem(newProjectId(kind)).projectKind, kind)
  assert.equal(findItem('nothing-like-this'), undefined)
})

test('a solution marks only the lines the learner does not have', () => {
  const marked = (solution, own) => markNewLines(solution, own).filter(l => l.isNew).map(l => l.text)
  assert.deepEqual(marked('a\nb\nc\n', 'a\nc\n'), ['b'])
  assert.deepEqual(marked('a {\n  x\n}\nb {\n  y\n}\n', 'a {\n}\nb {\n}\n'), ['  x', '  y'])
  assert.deepEqual(marked('a\n', 'a\n'), [])
})
