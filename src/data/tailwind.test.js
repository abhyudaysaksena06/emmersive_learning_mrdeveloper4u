import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { courseMap, flatLessons } from './index.js'

const lessons = flatLessons(courseMap.tailwind)
const example = (path) => new URL(`../../examples/ui-kit/${path}`, import.meta.url)

test('the Tailwind final project shows the same code as the tested example kit', () => {
  const project = lessons.filter(l => l.id.startsWith('project-'))
  assert.equal(project.length, 5)
  for (const { id, blocks, exercise } of project) {
    for (const b of blocks.filter(b => b.file)) {
      const source = readFileSync(example(b.file), 'utf8')
      for (const piece of b.code.split('\n\n')) assert.ok(source.includes(piece), `${id}: ${b.file} differs from the example`)
    }
    // the solution lists whole files, each under a "// ──── path ────" line
    const files = exercise.solution.split(/^\/\/ ──── /m).slice(1)
    assert.ok(files.length > 0, `${id} has no files in its solution`)
    for (const part of files) {
      const [path, code] = part.split(/ ────\n([^]*)/)
      assert.ok(existsSync(example(path)), `${id}: ${path} is not in the example`)
      assert.equal(code.trimEnd(), readFileSync(example(path), 'utf8').trimEnd(), `${id}: ${path} differs from the example`)
    }
  }
})
