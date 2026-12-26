// Proves in a real browser that every playground task can be solved: the solution of each step
// passes all its checks, and the code the learner starts the step with does not.
//
//   npm run build && node scripts/check-playground.mjs [part of an id]
//
// Needs Playwright with Chromium, which is not a dependency of the site: npm i --no-save playwright
import { createRequire } from 'node:module'
import { preview } from 'vite'
import { items } from '../src/playground/catalog.js'
import { stepKey } from '../src/playground/missions.js'
import { buildSrcDoc } from '../src/playground/sandbox.js'

const { chromium } = createRequire(import.meta.url)('playwright')
const only = process.argv[2] ?? ''

const server = await preview({ preview: { port: 4179 }, logLevel: 'silent' })
const browser = await chromium.launch()

// → { [test id]: { pass, error, got } }
const run = (page, item, files, tests) => page.evaluate((doc) => new Promise((resolve) => {
  document.body.replaceChildren()
  const frame = Object.assign(document.createElement('iframe'), { srcdoc: doc })
  frame.setAttribute('sandbox', 'allow-scripts allow-forms')
  frame.style.cssText = 'width:1024px;height:768px;border:0'
  const errors = []
  const done = (results) => { clearTimeout(limit); window.removeEventListener('message', listen); resolve({ results, errors }) }
  const limit = setTimeout(() => done([]), 20000)
  const listen = ({ data: d }) => {
    if (d.type === 'width') frame.style.width = `${d.width}px`
    if (d.type === 'console' && d.level === 'error') errors.push(d.text)
    if (d.type === 'tests') done(d.results)
  }
  window.addEventListener('message', listen)
  document.body.append(frame)
}), buildSrcDoc({ files, tests, runId: '1', mode: item.mode, live: true }))

let checked = 0
let wrong = 0
const complain = (text) => { wrong++; console.log(`✗ ${text}`) }

async function checkItem(page, item) {
  let files = { ...item.files }
  for (const step of item.steps) {
    const name = stepKey(item, step)
    if (!step.solution) { complain(`${name} has no solution`); break }
    const before = await run(page, item, files, step.tests)
    if (step.tests.every(t => before.results.find(r => r.id === t.id)?.pass)) complain(`${name} passes before the learner has done anything`)
    files = { ...files, ...step.solution }
    const after = await run(page, item, files, step.tests)
    for (const t of step.tests) {
      const r = after.results.find(x => x.id === t.id)
      if (!r?.pass) complain(`${name}: the solution fails "${t.label}" ${JSON.stringify(r ?? 'no result')} ${after.errors.join(' | ')}`)
    }
    checked++
  }
}

const queue = items.filter(i => i.type === 'code' && i.id.includes(only))
// a few at a time; more would slow the tasks that depend on timers
await Promise.all([1, 2, 3].map(async () => {
  const context = await browser.newContext({ viewport: { width: 1200, height: 800 } })
  const page = await context.newPage()
  await page.goto('http://localhost:4179/')
  await page.setContent('<body></body>')
  while (queue.length) await checkItem(page, queue.shift())
}))
console.log(`${checked} steps checked, ${wrong} problems`)
await browser.close()
await server.close()
process.exit(wrong ? 1 : 0)
