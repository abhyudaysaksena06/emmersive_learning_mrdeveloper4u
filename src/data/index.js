import git from './git.js'
import html from './html.js'
import css from './css.js'
import javascript from './javascript.js'
import react from './react.js'
import tailwind from './tailwind.js'
import threejs from './threejs.js'

export const courses = [git, html, css, javascript, react, tailwind, threejs]

export const courseMap = Object.fromEntries(courses.map(c => [c.id, c]))

export function lessonCount(course) {
  return course.modules.reduce((n, m) => n + m.lessons.length, 0)
}

export function flatLessons(course) {
  return course.modules.flatMap(m => m.lessons.map(l => ({ ...l, moduleTitle: m.title })))
}
