import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { courseMap, flatLessons } from './index.js'
import { appFiles, appHtml, server } from './javascript/projectFiles.js'

const lessons = flatLessons(courseMap.javascript)
const example = (path) => new URL(`../../examples/job-tracker/${path}`, import.meta.url)

test('the final project shows the same code as the tested example app', () => {
  const project = lessons.filter(l => l.id.startsWith('project-'))
  assert.ok(project.length > 0)
  for (const { id, blocks, exercise } of project) {
    for (const b of blocks.filter(b => b.file)) {
      assert.ok(readFileSync(example(b.file), 'utf8').includes(b.code), `${id}: ${b.file} differs from the example`)
    }
    assert.equal(exercise.solution, readFileSync(example(exercise.source), 'utf8').trimEnd(), `${id}: ${exercise.source} differs from the example`)
  }
  for (const [name, code] of Object.entries(appFiles)) {
    assert.equal(code, readFileSync(example(`src/${name.replace('styles.css', 'style.css')}`), 'utf8').trimEnd(), name)
  }
  assert.ok(readFileSync(example('index.html'), 'utf8').replace(/^ {4}/gm, '').includes(appHtml))
  assert.deepEqual(server['/applications.json'], JSON.parse(readFileSync(example('public/applications.json'), 'utf8')))
})

test('every JavaScript lesson has a checked exercise with a starting point and a hint', () => {
  for (const { id, exercise: ex } of lessons) {
    assert.ok(ex.starter && ex.hint && ex.solution && ex.tests?.length, id)
    for (const t of ex.tests) assert.ok(t.id && t.label && t.expr, id)
    assert.notEqual(ex.starter.trim(), ex.solution.trim(), id)
  }
})
