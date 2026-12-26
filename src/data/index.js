// Every course with all its content. Pages that only list lessons use outline.js instead.
import { flatten } from './flat.js'
import git from './git.js'
import html from './html.js'
import css from './css.js'
import javascript from './javascript.js'
import react from './react.js'
import tailwind from './tailwind.js'
import threejs from './threejs.js'
import gitQuiz from './quizzes/git.js'
import htmlQuiz from './quizzes/html.js'
import cssQuiz from './quizzes/css.js'
import javascriptQuiz from './quizzes/javascript.js'
import reactQuiz from './quizzes/react.js'
import tailwindQuiz from './quizzes/tailwind.js'
import threejsQuiz from './quizzes/threejs.js'
import htmlChecks from './checks/html.js'
import cssChecks from './checks/css.js'

export const courses = [git, html, css, javascript, react, tailwind, threejs]

const quizzes = {
  git: gitQuiz, html: htmlQuiz, css: cssQuiz, javascript: javascriptQuiz,
  react: reactQuiz, tailwind: tailwindQuiz, threejs: threejsQuiz,
}

const checks = { html: htmlChecks, css: cssChecks }

export const courseMap = Object.fromEntries(courses.map(c => [c.id, c]))

export function lessonCount(course) {
  return course.modules.reduce((n, m) => n + m.lessons.length, 0)
}

export const flatLessons = (course) => flatten(course, quizzes[course.id], checks[course.id])
