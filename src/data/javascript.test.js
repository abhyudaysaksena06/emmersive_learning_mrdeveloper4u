import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { courseMap, flatLessons } from './index.js'

const lessons = flatLessons(courseMap.javascript)
const example = (path) => new URL(`../../examples/job-tracker/${path}`, import.meta.url)

test('the final project shows the same code as the tested example app', () => {
  const project = lessons.filter(l => l.id.startsWith('project-'))
  assert.ok(project.length > 0)
  for (const { id, blocks, exercise } of project) {
    for (const b of blocks.filter(b => b.file)) {
      assert.ok(readFileSync(example(b.file), 'utf8').includes(b.code), `${id}: ${b.file} differs from the example`)
    }
    // the solution lists whole files, each under a "// ──── path ────" line
    for (const part of exercise.solution.split(/^\/\/ ──── /m).slice(1)) {
      const [path, code] = part.split(/ ────\n([^]*)/)
      assert.ok(existsSync(example(path)), `${id}: ${path} is not in the example`)
      assert.ok(readFileSync(example(path), 'utf8').includes(code.trimEnd()), `${id}: ${path} differs from the example`)
    }
  }
})
