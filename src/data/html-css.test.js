import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { courseMap, flatLessons } from './index.js'
import { page, parts } from './css/project.js'

const root = new URL('../../', import.meta.url)
const example = (path) => readFileSync(new URL(`examples/${path}`, root), 'utf8')
const project = (course) => flatLessons(courseMap[course]).filter(l => l.id.startsWith('project-'))

test('the HTML project shows the same code as its example site', () => {
  const solutions = { 'project-home': 'index.html', 'project-timetable': 'sessions.html', 'project-form': 'join.html' }
  for (const { id, blocks, exercise } of project('html')) {
    // the README in the last lesson is an example for the learner's own site
    for (const b of blocks.filter(b => b.file && b.file !== 'README.md')) {
      assert.ok(example(`club-site/${b.file}`).includes(b.code), `${id}: ${b.file} differs from the example`)
    }
    if (solutions[id]) assert.equal(exercise.solution, example(`club-site/${solutions[id]}`).trimEnd(), id)
  }
})

test('the CSS project shows the same code as its example page', () => {
  assert.equal(page, example('landing-page/index.html').trimEnd())
  assert.equal(parts.join('\n\n'), example('landing-page/styles.css').trimEnd())
  for (const { id, blocks } of project('css')) {
    for (const b of blocks.filter(b => b.file)) assert.ok(parts.some(p => p.includes(b.code)), `${id}: a code block differs from the example`)
  }
})

test('pictures in lessons exist', () => {
  for (const course of ['html', 'css']) for (const { id, blocks } of flatLessons(courseMap[course])) {
    for (const b of blocks.filter(b => b.t === 'img')) assert.ok(existsSync(new URL(`public${b.src}`, root)), `${id}: ${b.src}`)
  }
})
