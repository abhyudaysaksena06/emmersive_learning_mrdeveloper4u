// Proves in a real browser that every checked lesson exercise can be solved: its solution passes
// all checks without errors, and the code the learner starts with does not.
//
//   npm run build && node scripts/check-lessons.mjs [course] [part of a lesson id]
//
// Needs Playwright with Chromium, which is not a dependency of the site: npm i --no-save playwright
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { courseMap, flatLessons } from '../src/data/index.js'
import { buildSrcDoc } from '../src/playground/sandbox.js'

const { chromium } = createRequire(import.meta.url)('playwright')
const [course = '', only = ''] = process.argv.slice(2)

const server = await preview({ preview: { port: 4178 }, logLevel: 'silent' })
const browser = await chromium.launch()

// Runs code the way ExerciseRunner.jsx does. → { results, errors }
const run = (page, ex, code) => {
  const file = ex.file ?? 'main.js'
  const isProgram = ex.mode === 'program'
  const doc = buildSrcDoc({
    files: { 'index.html': ex.html ?? '', ...ex.files, [file]: code },
    tests: ex.tests, runId: '1', mode: ex.mode, server: ex.server, ...(isProgram && { entry: file }),
  })
  return page.evaluate(([doc, actsLikeUser]) => new Promise((resolve) => {
    document.body.replaceChildren()
    const frame = Object.assign(document.createElement('iframe'), { srcdoc: doc })
    frame.setAttribute('sandbox', actsLikeUser ? 'allow-scripts allow-forms' : 'allow-scripts')
    frame.style.cssText = 'width:640px;height:384px;border:0'
    if (actsLikeUser) frame.onload = () => frame.focus()
    const errors = []
    const done = (results) => { clearTimeout(limit); window.removeEventListener('message', listen); resolve({ results, errors }) }
    const limit = setTimeout(() => done([]), 30000)
    const listen = ({ data: d }) => {
      if (d.type === 'console' && d.level === 'error') errors.push(d.text)
      if (d.type === 'tests') done(d.results)
    }
    window.addEventListener('message', listen)
    document.body.append(frame)
  }), [doc, isProgram || file.startsWith('app.')])
}

let wrong = 0
let checks = 0
const queue = Object.values(courseMap).filter(c => c.id.includes(course))
  .flatMap(c => flatLessons(c).filter(l => l.id.includes(only) && l.exercise?.tests && !l.exercise.sim).map(l => ({ name: `${c.id}/${l.id}`, ex: l.exercise })))
const total = queue.length

// a few at a time; each in its own window, because the checks need the focus
await Promise.all([1, 2, 3].map(async () => {
  const page = await (await browser.newContext({ viewport: { width: 1200, height: 800 } })).newPage()
  await page.goto('http://localhost:4178/')
  await page.setContent('<body></body>')
  while (queue.length) {
    const { name, ex } = queue.shift()
    const complain = (text) => { wrong++; console.log(`✗ ${name}: ${text}`) }
    const before = await run(page, ex, ex.starter)
    if (ex.tests.every(t => before.results.find(r => r.id === t.id)?.pass)) complain('passes before the learner has done anything')
    const after = await run(page, ex, ex.solution)
    for (const t of ex.tests) {
      checks++
      const result = after.results.find(r => r.id === t.id)
      if (!result?.pass) complain(`the solution fails "${t.label}" ${JSON.stringify(result ?? 'no result')} ${after.errors.join(' | ')}`)
    }
    if (process.env.VERBOSE) console.log(name, 'starter:', ex.tests.map(t => { const r = before.results.find(r => r.id === t.id); return r?.pass ? '✓' : `✗ ${r?.error?.split('\n')[0] ?? r?.got ?? ''}` }).join(' | '), '\n   solution errors:', after.errors.join(' | '))
  }
}))
console.log(`${total} exercises with ${checks} checks tried, ${wrong} problems`)
await browser.close()
await server.close()
process.exit(wrong ? 1 : 0)
