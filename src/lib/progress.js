// Learner progress, kept in localStorage as five maps:
//   done    { "course/lesson": completedAt }
//   quiz    { "course/lesson": best score }
//   steps   { "missionId/firstTestId": passedAt }           playground steps, and
//           { "lesson/course/lesson": passedAt }            checked lesson exercises
//   review  { "course/lesson#question": { due, at } }       missed questions
//   fun     { quizId: best score }                         quizzes played for fun, no XP
// Times are in ms. A cleared review question stays in the map with due: null, so
// that when two copies are merged the entry with the latest `at` can win.
// XP is always worked out from done and steps and never stored as its own number.
const KEY = 'immersive-progress-v1'

export const LESSON_XP = 25
export const STEP_XP = 10
const REVIEW_AFTER_DAYS = 3

export function loadProgress() {
  let saved
  try { saved = JSON.parse(localStorage.getItem(KEY)) } catch { /* fresh start */ }
  const p = { done: {}, quiz: {}, steps: {}, review: {}, fun: {}, ...saved }
  p.xp = Object.keys(p.done).length * LESSON_XP + Object.keys(p.steps).length * STEP_XP
  return p
}

function save({ done, quiz, steps, review, fun }) {
  localStorage.setItem(KEY, JSON.stringify({ done, quiz, steps, review, fun }))
  window.dispatchEvent(new Event('progress-change'))
  return loadProgress()
}

const mergeMaps = (a = {}, b = {}, pick) => {
  const out = { ...a }
  for (const [k, v] of Object.entries(b)) out[k] = k in out ? pick(out[k], v) : v
  return out
}

// Combines the progress of two devices without losing anything from either.
export const mergeProgress = (a, b) => ({
  done: mergeMaps(a.done, b.done, Math.min),
  quiz: mergeMaps(a.quiz, b.quiz, Math.max),
  steps: mergeMaps(a.steps, b.steps, Math.min),
  review: mergeMaps(a.review, b.review, (x, y) => (y.at > x.at ? y : x)),
  fun: mergeMaps(a.fun, b.fun, Math.max),
})

// For account sync, which works out the merged progress itself.
export const replaceProgress = (p) => save(p)

// How many answers must be right to pass: two thirds, so 2 of 3.
export const passMark = (questionCount) => Math.ceil(questionCount * 2 / 3)

export const reviewKey = (lessonKey, question) => `${lessonKey}#${question.q}`

// Midnight, so a question is ready from the morning of the day we promised.
export function nextReviewDate(now = Date.now()) {
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + REVIEW_AFTER_DAYS)
  return d.getTime()
}

// Keeps the best score. The first pass completes the lesson, which is what pays
// its XP; retakes never pay again or take a completion away. Every missed
// question is scheduled for review, even when the quiz is passed.
export function recordQuiz(lessonKey, questions, missed) {
  const p = loadProgress()
  const now = Date.now()
  const score = questions.length - missed.length
  p.quiz[lessonKey] = Math.max(score, p.quiz[lessonKey] ?? 0)
  if (score >= passMark(questions.length)) p.done[lessonKey] ??= now
  for (const q of missed) p.review[reviewKey(lessonKey, q)] = { due: nextReviewDate(now), at: now }
  return save(p)
}

// answers: { [reviewKey]: answered right? }. A right answer clears the question,
// a wrong one brings it back again in a few days. Reviews pay no XP.
export function recordReview(answers) {
  const p = loadProgress()
  const now = Date.now()
  for (const [key, right] of Object.entries(answers)) {
    p.review[key] = { due: right ? null : nextReviewDate(now), at: now }
  }
  return save(p)
}

// Quizzes played for fun only keep a best score. They pay no XP, so replaying them
// cannot be used to collect it, and missed questions are not added to the review.
export function recordFun(quizId, score) {
  const p = loadProgress()
  p.fun[quizId] = Math.max(score, p.fun[quizId] ?? 0)
  return save(p)
}

// Marks playground steps or lesson exercises as passed. Each one pays once.
export function recordSteps(stepKeys) {
  const p = loadProgress()
  const fresh = stepKeys.filter(key => !p.steps[key])
  if (!fresh.length) return p
  for (const key of fresh) p.steps[key] = Date.now()
  return save(p)
}

export function courseCompletion(courseId, totalLessons) {
  const p = loadProgress()
  const done = Object.keys(p.done).filter(k => k.startsWith(courseId + '/')).length
  return totalLessons ? Math.round((done / totalLessons) * 100) : 0
}
