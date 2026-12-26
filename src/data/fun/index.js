// Quizzes to play for fun, any time and in any order. They never pay XP, never
// complete a lesson and never add to Review. To add one, put it in any of these files:
//   { id, emoji, title, about, track: course id or null, lang: for `code`, questions }
// Questions look like lesson quiz questions, so the first answer is the correct one:
//   { q, code: optional, a: [correct, wrong, …], why, lesson: optional 'course/lesson' }
import git from './git.js'
import htmlCss from './html-css.js'
import javascript from './javascript.js'
import react from './react.js'
import tailwind from './tailwind.js'
import threejs from './threejs.js'
import web from './web.js'

export const funQuizzes = [...web, ...git, ...htmlCss, ...javascript, ...react, ...tailwind, ...threejs]
  .map(quiz => ({ ...quiz, questions: quiz.questions.map(q => ({ lang: quiz.lang, ...q })) }))

// A different ten questions from all the quizzes every time it is played.
export const surprise = {
  id: 'surprise', emoji: '🎲', title: 'Surprise me', track: null,
  about: 'Ten random questions from every quiz on this page. It is different each time.',
  questions: funQuizzes.flatMap(quiz => quiz.questions),
}

export const ROUND_SIZE = 10
