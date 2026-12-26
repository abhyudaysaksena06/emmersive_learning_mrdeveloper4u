import { test } from 'node:test'
import assert from 'node:assert/strict'
import { missions } from '../../../src/playground/missions.js'
import { courses, flatLessons } from '../../../src/data/index.js'
import { buildPrompt, givesAnswer, readWork } from './hint.js'

const work = readWork({
  task: 'Center the card. Give it a fixed width.',
  files: [{ name: 'styles.css', code: '.card { width: 300px; color: red; }' }],
  checks: [{ label: 'the card is centered', pass: false }],
})

test('hints that name things or quote the learner are allowed', () => {
  for (const hint of [
    'Look at the `margin` property. What could you tell the left and right sides to do?',
    'Your rule for `.card` sets `width: 300px`, but nothing says where the leftover space goes.',
    'You need a closing `</h1>` tag, and `addEventListener()` is spelled with a capital L.',
    'You wrote `===` where the arrow `=>` belongs.',
    "It's nearly there: check the third line again.",
  ]) assert.equal(givesAnswer(hint, work), false, hint)
})

test('hints that contain new code are caught', () => {
  for (const hint of [
    'Try this:\n```css\n.card { margin: 0 auto; }\n```',
    'Add `margin: 0 auto` to the card.',
    'Add margin: 0 auto; to the card.',
    'Write let count = 0 at the top.',
    'Type <h1>Hello</h1> in the file.',
    'Use `count = count + 1` inside the function.',
  ]) assert.equal(givesAnswer(hint, work), true, hint)
})

test('pasting the real answer to any task is caught', () => {
  for (const m of missions.filter(m => m.type === 'code')) {
    for (const s of m.steps) {
      const w = readWork({ task: s.text, files: Object.entries(m.files).map(([name, code]) => ({ name, code })) })
      const answer = Object.values(s.solution).join('\n')
      assert.equal(givesAnswer(`Use this: ${answer}`, w), true, `${m.id}: ${s.title}`)
      assert.equal(givesAnswer(`Use this: \`${answer}\``, w), true, `${m.id}: ${s.title}`)
    }
  }
  // exercises with `sim` run in the Git terminal, where the tutor is not offered
  for (const c of courses) for (const l of flatLessons(c).filter(l => l.exercise?.tests && !l.exercise.sim)) {
    const w = readWork({ task: l.exercise.task, files: [{ name: 'code', code: l.exercise.starter }] })
    assert.equal(givesAnswer(l.exercise.solution, w), true, l.id)
  }
})

test('what a browser sends is trimmed, and unusable requests are refused', () => {
  assert.equal(readWork(null), 'bad_request')
  assert.equal(readWork({ task: 'x', files: [] }), 'bad_request')
  assert.equal(readWork({ task: 'x', files: [{ name: 'a', code: 'y'.repeat(12_001) }] }), 'too_long')
  assert.equal(readWork({ task: 'x', files: [{ name: 'a', code: '' }], logs: Array(50).fill('z') }).logs.length, 10)
})

test('each hint is more direct than the last, up to level 3', () => {
  const prompt = (earlier) => buildPrompt({ ...work, earlier })
  assert.match(prompt([]), /level 1 hint/)
  assert.match(prompt(['a']), /level 2 hint/)
  assert.match(prompt(['a', 'b', 'c']), /level 3 hint/)
  assert.match(prompt([]), /FAILS: the card is centered/)
})

test('every code step has a written hint, and none gives the answer away', () => {
  for (const m of missions.filter(m => m.type === 'code')) for (const s of m.steps) {
    assert.ok(s.hint, `${m.id}: ${s.title} has no hint`)
    const w = readWork({ task: s.text, files: Object.entries(m.files).map(([name, code]) => ({ name, code })) })
    assert.equal(givesAnswer(s.hint, w), false, `${m.id}: ${s.title}`)
  }
})
