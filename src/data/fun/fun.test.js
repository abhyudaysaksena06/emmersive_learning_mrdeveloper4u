import { test } from 'node:test'
import assert from 'node:assert/strict'
import { courseMap, courses, flatLessons } from '../index.js'
import { funQuizzes, ROUND_SIZE, surprise } from './index.js'

const lessonKeys = new Set(courses.flatMap(c => flatLessons(c).map(l => `${c.id}/${l.id}`)))

test('every fun quiz is complete and links to lessons that exist', () => {
  const ids = [...funQuizzes, surprise].map(quiz => quiz.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const quiz of funQuizzes) {
    assert.ok(quiz.emoji && quiz.title && quiz.about, quiz.id)
    assert.ok(quiz.track === null || courseMap[quiz.track], `${quiz.id} has an unknown track`)
    assert.ok(quiz.questions.length >= ROUND_SIZE, `${quiz.id} is too short`)
    for (const q of quiz.questions) {
      const id = `${quiz.id}: ${q.q}`
      assert.ok(q.why, `${id} has no explanation`)
      assert.ok(q.a.length >= 2 && new Set(q.a).size === q.a.length, `${id} needs different answers`)
      assert.ok(!q.code || q.lang, `${id} needs a lang for its code`)
      assert.ok(!q.lesson || lessonKeys.has(q.lesson), `${id} links to ${q.lesson}, which does not exist`)
    }
  }
})

test('the code in "What does it print?" really prints the right answer', async () => {
  for (const { code, a } of funQuizzes.filter(quiz => quiz.checkOutput).flatMap(quiz => quiz.questions)) {
    const printed = []
    new Function('console', code)({ log: (...values) => printed.push(...values.map(String)) })
    await new Promise(resolve => setTimeout(resolve, 5))
    assert.equal(`\`${printed.join(' ')}\``, a[0], code)
  }
})
