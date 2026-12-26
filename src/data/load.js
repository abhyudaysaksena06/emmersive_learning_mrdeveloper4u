// Loads the lessons of one course, with their quizzes and checks.
import { flatten } from './flat.js'

const files = {
  git: () => Promise.all([import('./git.js'), import('./quizzes/git.js')]),
  html: () => Promise.all([import('./html.js'), import('./quizzes/html.js'), import('./checks/html.js')]),
  css: () => Promise.all([import('./css.js'), import('./quizzes/css.js'), import('./checks/css.js')]),
  javascript: () => Promise.all([import('./javascript.js'), import('./quizzes/javascript.js')]),
  react: () => Promise.all([import('./react.js'), import('./quizzes/react.js')]),
  tailwind: () => Promise.all([import('./tailwind.js'), import('./quizzes/tailwind.js')]),
  threejs: () => Promise.all([import('./threejs.js'), import('./quizzes/threejs.js')]),
}

const loaded = {}

// → a promise of what flatLessons in index.js gives for the course. It is the same promise every time.
export function loadLessons(courseId) {
  loaded[courseId] ??= files[courseId]().then(([course, quizzes, checks]) => flatten(course.default, quizzes.default, checks?.default))
  loaded[courseId].catch(() => { delete loaded[courseId] }) // try again on the next visit
  return loaded[courseId]
}
