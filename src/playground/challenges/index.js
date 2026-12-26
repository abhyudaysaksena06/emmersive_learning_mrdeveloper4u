// One-off practice tasks. Each one is
//   { id, track, level, title, blurb, lesson, mode, files, text, hint, start, tests, solution, noGoal }
//   level     1 warm-up, 2 core, 3 stretch
//   lesson    "course/lesson" that teaches what the task needs
//   start     optional { file, code }: a beginning the learner can ask for
//   solution  { file: whole file }; rendered as the goal next to the learner's page, unless noGoal
// `node scripts/check-playground.mjs` proves in a real browser that every solution passes and that
// the starting files don't. Tests use the format described in sandbox.js.
import html from './html.js'
import css from './css.js'
import javascript from './javascript.js'
import react from './react.js'
import tailwind from './tailwind.js'
import threejs from './threejs.js'

export const challenges = Object.entries({ html, css, javascript, react, tailwind, threejs })
  .flatMap(([track, list]) => list.map(c => ({ ...c, id: `challenge-${track}-${c.id}`, track })))
