import { beforeEach, mock, test } from 'node:test'
import assert from 'node:assert/strict'
import { courses, flatLessons } from '../data/index.js'
import { missions, stepKey } from '../playground/missions.js'
import { loadProgress, mergeProgress, nextReviewDate, recordFun, recordQuiz, recordReview, recordSteps, replaceProgress, reviewKey } from './progress.js'
import { reviewQueue } from './review.js'

const store = new Map()
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, v),
}
globalThis.window = new EventTarget()

const DAY = 24 * 60 * 60 * 1000
const lessonKey = 'git/' + flatLessons(courses[0])[0].id
const quiz = flatLessons(courses[0])[0].quiz

beforeEach(() => {
  store.clear()
  mock.timers.reset()
  mock.timers.enable({ apis: ['Date'], now: new Date(2026, 11, 24, 20, 0) })
})

test('a lesson pays XP once, and only when its quiz is passed', () => {
  assert.equal(recordQuiz(lessonKey, quiz, quiz.slice(0, 2)).xp, 0)
  assert.equal(recordQuiz(lessonKey, quiz, quiz.slice(0, 1)).xp, 25)
  assert.equal(recordQuiz(lessonKey, quiz, []).xp, 25)
  const p = recordQuiz(lessonKey, quiz, quiz)
  assert.equal(p.xp, 25)
  assert.equal(p.quiz[lessonKey], 3)
})

test('a playground step pays XP once', () => {
  assert.equal(recordSteps(['m/a', 'm/b']).xp, 20)
  assert.equal(recordSteps(['m/a']).xp, 20)
})

test('progress saved before this version keeps its lessons and XP', () => {
  store.set('immersive-progress-v1', JSON.stringify({ done: { 'css/a': 1, 'css/b': 2 }, xp: 50 }))
  assert.equal(loadProgress().xp, 50)
  assert.equal(recordSteps(['m/a']).xp, 60)
})

test('a missed question comes back on the third morning, and a right answer clears it', () => {
  const key = reviewKey(lessonKey, quiz[0])
  recordQuiz(lessonKey, quiz, [quiz[0]])
  assert.equal(reviewQueue().due.length, 0)
  assert.equal(reviewQueue().next, new Date(2026, 11, 27).getTime())

  mock.timers.setTime(new Date(2026, 11, 27, 8, 0).getTime())
  assert.deepEqual(reviewQueue().due.map(q => q.key), [key])

  recordReview({ [key]: false })
  assert.equal(reviewQueue().due.length, 0)
  mock.timers.setTime(nextReviewDate())
  assert.equal(reviewQueue().due.length, 1)

  assert.equal(recordReview({ [key]: true }).xp, 25)
  mock.timers.setTime(Date.now() + 30 * DAY)
  assert.deepEqual(reviewQueue(), { due: [], next: null })
})

test('a fun quiz keeps the best score and pays no XP', () => {
  recordFun('git-rescue', 7)
  const p = recordFun('git-rescue', 4)
  assert.equal(p.fun['git-rescue'], 7)
  assert.equal(p.xp, 0)
  assert.deepEqual(p.review, {})
})

test('a question that no longer exists is skipped', () => {
  recordReview({ 'git/gone#Old question?': false })
  assert.deepEqual(reviewQueue(), { due: [], next: null })
})

test('every lesson has a usable quiz, since that is the only way to complete it', () => {
  for (const course of courses) for (const lesson of flatLessons(course)) {
    const id = `${course.id}/${lesson.id}`
    assert.ok(lesson.quiz?.length, `${id} has no quiz`)
    assert.equal(new Set(lesson.quiz.map(q => q.q)).size, lesson.quiz.length, `${id} repeats a question`)
    for (const q of lesson.quiz) assert.equal(new Set(q.a).size, q.a.length, `${id} repeats an answer`)
  }
})

test('every playground step has its own key', () => {
  const keys = missions.flatMap(m => m.steps.map(s => stepKey(m, s)))
  assert.equal(new Set(keys).size, keys.length)
})

test('merging two devices keeps the best of both and gives the same answer either way round', () => {
  const laptop = { done: { 'css/a': 5, 'css/b': 9 }, quiz: { 'css/a': 2 }, steps: { 'm/x': 4 }, review: { q: { due: 50, at: 1 } }, fun: { 'git-rescue': 9 } }
  const phone = { done: { 'css/a': 3 }, quiz: { 'css/a': 3, 'css/c': 1 }, steps: {}, review: { q: { due: null, at: 2 } }, fun: { 'git-rescue': 6 } }
  const merged = mergeProgress(laptop, phone)
  assert.deepEqual(merged, {
    done: { 'css/a': 3, 'css/b': 9 }, quiz: { 'css/a': 3, 'css/c': 1 }, steps: { 'm/x': 4 }, review: { q: { due: null, at: 2 } }, fun: { 'git-rescue': 9 },
  })
  assert.deepEqual(mergeProgress(phone, laptop), merged)
  assert.equal(replaceProgress(merged).xp, 60)
})
