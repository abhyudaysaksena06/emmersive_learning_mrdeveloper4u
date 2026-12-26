import css from './css.js'
import git from './git.js'
import glossary from './glossary.js'
import html from './html.js'
import javascript from './javascript.js'
import react from './react.js'
import tailwind from './tailwind.js'
import threejs from './threejs.js'

// resources[course.id] → {
//   cheats: [{ title, rows: [[code, meaning]] }],
//   fixes: [{ see, why, fix, url? }],          what the learner sees, the cause, what to do
//   links: [{ kind, title, url, note }],
//   projects: [{ title, level, brief, must: [], stretch }],
//   lessons: { [lesson.id]: [[title, url]] },  "go deeper" links; a lesson without any is fine
// }
export const resources = { git, html, css, javascript, react, tailwind, threejs }

export { glossary }

const entries = Object.entries(resources).flatMap(([track, r]) => [
  ...r.cheats.flatMap(group => group.rows.map(row => ({ type: 'cheats', track, item: row, text: `${group.title} ${row.join(' ')}` }))),
  ...r.fixes.map(item => ({ type: 'fixes', track, item, text: `${item.see} ${item.why} ${item.fix}` })),
  ...r.links.map(item => ({ type: 'links', track, item, text: `${item.title} ${item.note}` })),
]).concat(glossary.map(item => ({ type: 'words', item, text: `${item[0]} ${item[1]}` })))
  .map(entry => ({ ...entry, text: entry.text.toLowerCase() }))

const wordsOf = (text) => text.toLowerCase().match(/[a-z0-9]+/g) ?? []

// A pasted error has the learner's own names in it, so look for the known messages that share most of its words.
function similarProblems(query) {
  const typed = new Set(wordsOf(query))
  if (typed.size < 4) return []
  return entries.filter(entry => entry.type === 'fixes')
    .map(entry => {
      const known = new Set(wordsOf(entry.item.see))
      const shared = [...known].filter(word => typed.has(word)).length
      return { entry, shared, score: shared / known.size }
    })
    .filter(({ shared, score }) => shared >= 3 && score >= 0.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ entry }) => entry)
}

// Finds the entries that contain every word typed, in any order. If there are none, tries similar error messages.
export function searchResources(query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  const exact = entries.filter(({ track, text }) => words.every(word => text.includes(word) || track === word))
  return exact.length > 0 ? exact : similarProblems(query)
}
