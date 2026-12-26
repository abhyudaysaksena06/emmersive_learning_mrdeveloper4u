import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'

const store = new Map()
globalThis.localStorage = {
  getItem: k => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, v),
  removeItem: k => store.delete(k),
}
const { carryOn, forgetPlace, rememberPlace, resumeLesson } = await import('./next.js')
const { courses, flatLessons } = await import('../data/index.js')

const [first, second] = courses
const lessons = flatLessons(first)
const done = (course, list, at = 1) => Object.fromEntries(list.map((l, i) => [`${course.id}/${l.id}`, at + i]))

beforeEach(() => store.clear())

test('a new learner has nothing to carry on, and a course opens on its first lesson', () => {
  assert.equal(carryOn({ done: {} }), null)
  assert.equal(resumeLesson(first, { done: {} }).id, lessons[0].id)
})

test('an unfinished lesson opens again, a finished one leads to the next', () => {
  rememberPlace(`${first.id}/${lessons[2].id}`, 100)
  assert.equal(carryOn({ done: {} }).lesson.id, lessons[2].id)
  assert.equal(carryOn({ done: done(first, lessons.slice(2, 3)) }).lesson.id, lessons[3].id)
})

test('lessons that were skipped come after the end of the course', () => {
  const last = lessons.at(-1)
  rememberPlace(`${first.id}/${last.id}`, 100)
  assert.equal(resumeLesson(first, { done: done(first, [last]) }).id, lessons[0].id)
})

test('newer progress from another device wins over the last lesson opened here', () => {
  rememberPlace(`${first.id}/${lessons[0].id}`, 100)
  const [a, b] = flatLessons(second)
  const next = carryOn({ done: done(second, [a], 200) })
  assert.deepEqual([next.course.id, next.lesson.id], [second.id, b.id])
})

test('a finished course leads to the next one, and a finished site to nothing', () => {
  const progress = { done: done(first, lessons) }
  assert.equal(carryOn(progress).course.id, second.id)
  assert.equal(carryOn({ done: Object.assign({}, ...courses.map(c => done(c, flatLessons(c)))) }), null)
})

test('a place that no longer exists, or was forgotten, is ignored', () => {
  rememberPlace('gone/lesson', 100)
  assert.equal(carryOn({ done: {} }), null)
  rememberPlace(`${first.id}/gone`, 100)
  assert.equal(carryOn({ done: {} }).lesson.id, lessons[0].id)
  forgetPlace()
  assert.equal(carryOn({ done: {} }), null)
})
