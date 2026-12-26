// Works out where a learner should carry on.
import { courses, flatLessons } from '../data/outline.js'

// The lesson last opened in this browser, as { key: "course/lesson", at: ms }.
const KEY = 'last-lesson'

export function rememberPlace(key, now = Date.now()) {
  try { localStorage.setItem(KEY, JSON.stringify({ key, at: now })) } catch { /* storage is full or off */ }
}
export const forgetPlace = () => localStorage.removeItem(KEY)
function savedPlace() {
  try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null }
}

// The newest of the last lesson opened here and the last one completed on any device.
function lastPlace(progress, courseId) {
  const places = Object.entries(progress.done).map(([key, at]) => ({ key, at }))
  const saved = savedPlace()
  if (saved?.key) places.push(saved)
  return places
    .filter(p => !courseId || p.key.startsWith(`${courseId}/`))
    .reduce((a, b) => (!a || b.at >= a.at ? b : a), null)?.key
}

export const lessonPath = (course, lesson) => `/learn/${course.id}/${lesson.id}`

export const doneCount = (course, progress) =>
  flatLessons(course).filter(l => progress.done[`${course.id}/${l.id}`]).length

// The first lesson not completed yet, looking onward from where they were and then from
// the top. A finished course, like one not started, opens on its first lesson.
export function resumeLesson(course, progress) {
  const lessons = flatLessons(course)
  const at = Math.max(0, lessons.findIndex(l => `${course.id}/${l.id}` === lastPlace(progress, course.id)))
  return [...lessons.slice(at), ...lessons.slice(0, at)]
    .find(l => !progress.done[`${course.id}/${l.id}`]) ?? lessons[0]
}

// { course, lesson } to carry on with, or null for a new learner and for one who has
// finished everything. After a finished course comes the next unfinished one.
export function carryOn(progress) {
  const at = courses.findIndex(c => c.id === lastPlace(progress)?.split('/')[0])
  if (at < 0) return null
  const course = [...courses.slice(at), ...courses.slice(0, at)]
    .find(c => doneCount(c, progress) < flatLessons(c).length)
  return course ? { course, lesson: resumeLesson(course, progress) } : null
}
