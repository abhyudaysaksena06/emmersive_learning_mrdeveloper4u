// Lesson progress + XP stored in localStorage so learners keep their streak.
const KEY = 'immersive-progress-v1'

export function loadProgress() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? { done: {}, xp: 0 } }
  catch { return { done: {}, xp: 0 } }
}

export function toggleLesson(courseId, lessonId) {
  const p = loadProgress()
  const key = `${courseId}/${lessonId}`
  if (p.done[key]) { delete p.done[key]; p.xp = Math.max(0, p.xp - 25) }
  else { p.done[key] = Date.now(); p.xp += 25 }
  localStorage.setItem(KEY, JSON.stringify(p))
  return p
}

export function courseCompletion(courseId, totalLessons) {
  const p = loadProgress()
  const done = Object.keys(p.done).filter(k => k.startsWith(courseId + '/')).length
  return totalLessons ? Math.round((done / totalLessons) * 100) : 0
}
