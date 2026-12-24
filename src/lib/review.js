// Matches the saved review schedule with the quiz questions themselves.
import { courses, flatLessons } from '../data/index.js'
import { loadProgress, reviewKey } from './progress.js'

const questionsByKey = new Map(courses.flatMap(course => flatLessons(course).flatMap(lesson =>
  (lesson.quiz ?? []).map(q => {
    const lessonKey = `${course.id}/${lesson.id}`
    const key = reviewKey(lessonKey, q)
    return [key, { ...q, key, course, lesson, path: `/learn/${lessonKey}` }]
  }))))

// A question that was reworded or removed since it was missed is skipped.
// `next` is when the earliest later question is due, or null if there is none.
export function reviewQueue(progress = loadProgress(), now = Date.now()) {
  const waiting = Object.entries(progress.review)
    .filter(([key, r]) => r.due !== null && questionsByKey.has(key))
    .sort(([, a], [, b]) => a.due - b.due)
  return {
    due: waiting.filter(([, r]) => r.due <= now).map(([key]) => questionsByKey.get(key)),
    next: waiting.find(([, r]) => r.due > now)?.[1].due ?? null,
  }
}

export const formatDay = (time) =>
  new Date(time).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })
