import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { courseMap, flatLessons } from './index.js'

const lessons = flatLessons(courseMap.react)
const example = (path) => readFileSync(new URL(`../../examples/team-dashboard/${path}`, import.meta.url), 'utf8')

test('the final project shows the same code as the tested example app', () => {
  const project = lessons.filter(l => l.id.startsWith('dashboard-'))
  assert.equal(project.length, 5)
  for (const { id, blocks, exercise } of project) {
    for (const b of blocks.filter(b => b.file)) {
      assert.ok(example(b.file).includes(b.code), `${id}: ${b.file} differs from the example`)
    }
    // a checked exercise is one file of the example; its editor has no folders
    if (exercise.source) {
      assert.equal(exercise.solution.trim(), example(exercise.source).replace("from '../types'", "from './types'").trim(), id)
      continue
    }
    // the others list whole files, each under a "// ──── path ────" line
    const parts = exercise.solution.split(/^\/\/ ──── /m).slice(1)
    assert.ok(parts.length > 0, id)
    for (const part of parts) {
      const [path, code] = part.split(/ ────\n([^]*)/)
      assert.equal(example(path).trim(), code.trim(), `${id}: ${path} differs from the example`)
    }
  }
})

test('every checked React exercise has a starter, a hint and named checks', () => {
  for (const { id, exercise: ex } of lessons.filter(l => l.exercise?.tests)) {
    assert.ok(ex.starter && ex.hint && ex.solution, id)
    for (const t of ex.tests) assert.ok(t.id && t.label && t.expr, id)
  }
})
