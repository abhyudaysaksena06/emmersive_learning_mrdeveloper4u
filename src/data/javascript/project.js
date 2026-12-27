// Final project. Code blocks marked with a file come from examples/job-tracker,
// which has the full tested app. `npm test` fails if they drift apart.
import { appFiles, appHtml, browserTest, server } from './projectFiles.js'

// A starting point is the finished file with some parts taken out.
function without(source, ...parts) {
  for (const [part, replacement] of parts) {
    if (!source.includes(part)) throw new Error(`Not in the finished file: ${part}`)
    source = source.replace(part, () => replacement)
  }
  return `${source}\n`
}

// Every exercise is one file of the app; the rest of the app is there and runs with it.
const appExercise = (file, { solution = appFiles[file], source = `src/${file}`, ...exercise }) => ({
  ...exercise,
  mode: 'program',
  file,
  source,
  html: appHtml,
  files: Object.fromEntries(Object.entries(appFiles).filter(([name]) => name !== file)),
  server,
  solution,
})

export const projectPlan = {
  id: 'project-plan',
  title: 'Plan & set up the project',
  minutes: 45,
  blocks: [
    { t: 'p', text: 'You are going to build a tracker for your own job search: which companies you applied to, when, and what happened next. You will use it yourself, and it gives an interviewer something real to click on and ask about.' },
    { t: 'p', text: 'Work on it as you would in a job: small steps, one branch per step, and a pull request for each. Plan for one or two weeks of evenings.' },
    { t: 'h', text: 'What it must do' },
    { t: 'list', items: [
      'Add, edit and delete applications. Each has a company, job title, status, date, link and notes',
      'Search by company or job title, filter by status, and sort',
      'Keep the search and filters in the address, so a refresh does not lose them',
      'Load sample applications from an API on the first visit, with loading and error states',
      'Remember your changes in the browser',
      'Work completely from the keyboard, and on a phone 360 pixels wide',
      'Be written in TypeScript, with unit tests and at least one browser test',
      'Live in a public GitHub repo with a README and a link to the working app',
    ]},
    { t: 'h', text: 'Plan before you type' },
    { t: 'p', text: 'Draw the screen on paper: a phone version and a desktop version. Then write down the data. If the shape of the data is right, most of the code follows from it.' },
    { t: 'code', file: 'src/types.ts', code: `export const STATUSES = ['applied', 'interview', 'offer', 'rejected'] as const
export type Status = (typeof STATUSES)[number]

export type Application = {
  id: string
  company: string
  role: string
  status: Status
  appliedOn: string // YYYY-MM-DD
  link: string
  notes: string
}`, explain: [
      'as const — keeps the exact words, instead of "a list of any text"',
      '(typeof STATUSES)[number] — the type "any one item of that list": applied, interview, offer or rejected',
      'appliedOn: string — a plain ISO date, so there are no time zone surprises',
    ]},
    { t: 'p', text: 'With the list and the type made from one line, adding a status later means changing one place.' },
    { t: 'h', text: 'Set it up' },
    { t: 'code', lang: 'bash', code: `npm create vite@latest job-tracker -- --template vanilla-ts
cd job-tracker
npm install
npm install -D vitest oxlint @playwright/test @types/node
npx playwright install chromium
git init -b main
git add .
git commit -m "Start from the Vite template"` },
    { t: 'p', text: 'Create an empty public repo on GitHub, connect it with git remote add origin and its address, then push. From here on, main only changes through pull requests. That gives you a history that shows how you work, and employers do look at it.' },
    { t: 'p', text: 'Three settings files need a change. Put these in place, then delete the demo code of the template.' },
    { t: 'code', file: 'package.json', code: `  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "oxlint",
    "test": "vitest run",
    "test:e2e": "playwright test"
  }` },
    { t: 'code', file: 'vite.config.ts', code: `import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'], // leave e2e/ to Playwright
  },
})` },
    { t: 'code', file: 'playwright.config.ts', code: `import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4173' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})`, explain: [
      'testDir — browser tests live in the e2e folder',
      'projects — every test runs twice, at desktop and at phone size',
      'webServer — builds and starts the app before the tests, so nobody has to remember it',
    ]},
    { t: 'h', text: 'Split the work into issues' },
    { t: 'p', text: 'Open one GitHub issue per milestone: data and rules, the interface, loading and accessibility, and tests and publishing. Close each one from its pull request by writing "Closes #2" in the description.' },
    { t: 'h', text: 'The finished example' },
    { t: 'p', text: "A complete version, with all its tests, is in this site's GitHub repo, in the folder examples/job-tracker:" },
    { t: 'code', lang: 'text', code: `https://github.com/abhyudaysaksena06/emmersive_learning_mrdeveloper4u/tree/main/examples/job-tracker` },
    { t: 'h', text: 'How the exercises work' },
    { t: 'p', text: 'In each milestone you write one important file of the app here in the browser. The rest of the app is there too, so you see your file working in the real thing. Then you copy it to your own project and build the parts around it.' },
    { t: 'tip', text: 'Build each part yourself first, then compare. You will be asked about this code in interviews, so it has to be yours.' },
  ],
  exercise: appExercise('types.ts', {
    task: 'Write src/types.ts, the file that everything else builds on. Status comes from the STATUSES list, so that there is only one place to change. An Application has seven fields. A Draft is an Application without its id. LoadState is a union: loading, error with a message, or ready. Then do the same in your own project, and merge it with your first pull request.',
    hint: 'The lesson has the first half. For Draft, look up the TypeScript helper Omit. For LoadState, write one object shape per state, each with a different kind, as in the lesson on unions.',
    starter: `export const STATUSES = [] as const

export type Filters = {
  search: string
  status: Status | 'all'
  sort: 'newest' | 'oldest' | 'company'
}
`,
    tests: [
      { id: 'project-plan-1', label: 'STATUSES has the four statuses, in order', expr: `$.exports.STATUSES`, equals: ['applied', 'interview', 'offer', 'rejected'] },
      { id: 'project-plan-2', label: 'Status is made from STATUSES, not typed out again', expr: `/export\\s+type\\s+Status\\s*=\\s*\\(?\\s*typeof\\s+STATUSES\\s*\\)?\\s*\\[\\s*number\\s*\\]/.test($.source) && /\\]\\s*as\\s+const/.test($.source)` },
      { id: 'project-plan-3', label: 'Application has its seven fields, and status is a Status', expr: `(() => { const body = $.source.match(/export\\s+(?:type\\s+Application\\s*=|interface\\s+Application)\\s*\\{([^}]*)\\}/)?.[1] ?? ''; return ['id', 'company', 'role', 'appliedOn', 'link', 'notes'].every(f => new RegExp('\\\\b' + f + '\\\\s*:\\\\s*string').test(body)) && /\\bstatus\\s*:\\s*Status\\b/.test(body) })()` },
      { id: 'project-plan-4', label: 'Draft is made from Application, without the id', expr: `/export\\s+type\\s+Draft\\s*=\\s*Omit<\\s*Application\\s*,\\s*['"]id['"]\\s*>/.test($.source)` },
      { id: 'project-plan-5', label: 'LoadState has three kinds, and only the error has a message', expr: `(() => { const parts = ($.source.match(/export\\s+type\\s+LoadState\\s*=([^]*)/)?.[1] ?? '').match(/\\{[^}]*\\}/g) ?? []; const kind = (k) => parts.find(p => new RegExp('kind\\\\s*:\\\\s*[\\'"]' + k + '[\\'"]').test(p)); return !!kind('loading') && !!kind('ready') && /message\\s*:\\s*string/.test(kind('error')) && !/message/.test(kind('loading') + kind('ready')) })()` },
      { id: 'project-plan-6', label: 'the app starts with your file', expr: `$.sees('Showing 4 of 4 applications')` },
    ],
  }),
}

export const projectData = {
  id: 'project-data',
  title: 'Milestone 1: data & rules',
  minutes: 60,
  blocks: [
    { t: 'p', text: 'Start with the part that has no screen. The rules of the app, such as what counts as a valid application and which ones match a search, are plain functions: values in, value out. You can test them in milliseconds, before a single button exists.' },
    { t: 'h', text: 'Checking what comes in' },
    { t: 'p', text: "Data reaches the app from three places: the form, the API and the browser's storage. None of them can be trusted, so the checks live in one file." },
    { t: 'code', file: 'src/validate.ts', code: `// "2026-02-31" matches the pattern but is not a real day, so check both.
export function isRealDate(value: string): boolean {
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false
  const date = new Date(\`\${value}T00:00:00Z\`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}`, explain: [
      '.test(value) — first the shape: four digits, two digits, two digits',
      'T00:00:00Z — read it as UTC, so the day never shifts',
      '.toISOString().startsWith(value) — JavaScript turns 31 February into 3 March, so the text no longer matches',
    ]},
    { t: 'code', file: 'src/validate.ts', code: `export function parseApplications(data: unknown): Application[] {
  if (!Array.isArray(data)) throw new Error('Expected a list of applications')
  return data.filter(isApplication)
}` },
    { t: 'p', text: 'If the data is not a list at all, something is badly wrong, so it throws. If one item is damaged, the others are still worth showing, so it is dropped.' },
    { t: 'h', text: 'Changing the list' },
    { t: 'p', text: "Adding, updating and removing are three small functions. Each one returns a new list and leaves the old one alone, as in the lesson on copies. The form gives you a Draft, which is an application without an id, so the caller hands the id in." },
    { t: 'code', lang: 'ts', code: `addApplication(list, draft, 'a1')      // a longer list
updateApplication(list, 'a1', draft)   // same length, one item replaced
removeApplication(list, 'a1')          // a shorter list` },
    { t: 'p', text: 'Why pass the id in instead of making it inside? A function that makes a random id gives a different answer each time, and that is hard to test.' },
    { t: 'h', text: 'Searching, filtering and sorting' },
    { t: 'p', text: 'One function decides what is on the screen: visibleApplications(list, filters). It works in steps, and each step passes a shorter or reordered list to the next.' },
    { t: 'list', items: [
      'Status: with "all" chosen, every item passes. Otherwise the status has to match',
      'Search: look in the company and the job title together, in small letters, without outer spaces. Every text includes the empty text, so an empty search shows everything',
      'Sort: ISO dates such as 2026-03-01 sort correctly as text, so localeCompare is enough. Use toSorted, because sort would change the original list',
    ]},
    { t: 'p', text: 'countByStatus(list) feeds the summary at the top. Start all four counts at 0, so that a status with no applications says 0 and not undefined.' },
    { t: 'h', text: 'Test the edges' },
    { t: 'code', file: 'src/list.test.ts', code: `const make = (values: Partial<Application>): Application => ({
  id: '1', company: 'Acme', role: 'Developer', status: 'applied',
  appliedOn: '2026-01-01', link: '', notes: '', ...values,
})`, explain: [
      'Partial<Application> — an application of which any field may be missing',
      '...values — comes last, so the fields you give win; each test only mentions what it is about',
    ]},
    { t: 'p', text: 'Write the tests as you go, not at the end. Good ones for this milestone are a date that does not exist, a link that starts with javascript:, a search with capital letters and spaces, a filter that matches nothing, and a check that the original list has not changed.' },
    { t: 'h', text: 'Now in your own project' },
    { t: 'p', text: 'You write list.ts in the exercise below. Copy it to your project, build src/validate.ts, and give both a test file. Open a pull request when npm test and npx tsc both pass.' },
    { t: 'tip', text: 'Name each test after the rule, not the function: "searches company and role, ignoring case". When it fails in six months, the name tells you what broke.' },
  ],
  exercise: appExercise('list.ts', {
    task: 'Write the five functions of src/list.ts: add, update, remove, visibleApplications and countByStatus. None of them may change the list it receives. The app below uses your file, so you can try the search and the filters as soon as it works.',
    hint: 'Spread, map and filter do the first three. Chain two filters and a toSorted for the fourth. For the counts, start with an object that has a 0 for every status, then loop.',
    starter: `import { STATUSES, type Application, type Draft, type Filters, type Status } from './types'

export function addApplication(list: Application[], draft: Draft, id: string): Application[] {
  return list
}

export function updateApplication(list: Application[], id: string, draft: Draft): Application[] {
  return list
}

export function removeApplication(list: Application[], id: string): Application[] {
  return list
}

export function visibleApplications(list: Application[], filters: Filters): Application[] {
  return list
}

export function countByStatus(list: Application[]): Record<Status, number> {
  return { applied: 0, interview: 0, offer: 0, rejected: 0 }
}
`,
    tests: [
      { id: 'project-data-1', label: 'adds, updates and removes', expr: `(() => { const item = (values) => ({ id: '1', company: 'Acme', role: 'Developer', status: 'applied', appliedOn: '2026-01-01', link: '', notes: '', ...values }); const list = [item({ id: 'a', company: 'Zebra', appliedOn: '2026-01-05' }), item({ id: 'b', appliedOn: '2026-03-01', status: 'offer' }), item({ id: 'c', company: 'Mint', role: 'Designer', appliedOn: '2026-02-01' })]; const { id: _, ...draft } = item({ company: 'New' }); const e = $.exports; return e.addApplication(list, draft, 'd')[3].id === 'd' && e.addApplication(list, draft, 'd')[3].company === 'New' && e.updateApplication(list, 'a', draft)[0].company === 'New' && e.updateApplication(list, 'a', draft)[0].id === 'a' && e.updateApplication(list, 'a', draft).length === 3 && e.removeApplication(list, 'a').map(i => i.id).join('') === 'bc' })()` },
      { id: 'project-data-2', label: 'never changes the list it receives', expr: `(() => { const item = (values) => ({ id: '1', company: 'Acme', role: 'Developer', status: 'applied', appliedOn: '2026-01-01', link: '', notes: '', ...values }); const list = [item({ id: 'a', company: 'Zebra', appliedOn: '2026-01-05' }), item({ id: 'b', appliedOn: '2026-03-01', status: 'offer' }), item({ id: 'c', company: 'Mint', role: 'Designer', appliedOn: '2026-02-01' })]; const { id: _, ...draft } = item({ company: 'New' }); const before = JSON.stringify(list); const e = $.exports; const results = [e.addApplication(list, draft, 'd'), e.updateApplication(list, 'a', draft), e.removeApplication(list, 'a'), e.visibleApplications(list, { search: '', status: 'all', sort: 'company' })]; return JSON.stringify(list) === before && results.every(r => r !== list) })()` },
      { id: 'project-data-3', label: 'sorts by newest, oldest and company', expr: `(() => { const item = (values) => ({ id: '1', company: 'Acme', role: 'Developer', status: 'applied', appliedOn: '2026-01-01', link: '', notes: '', ...values }); const list = [item({ id: 'a', company: 'Zebra', appliedOn: '2026-01-05' }), item({ id: 'b', appliedOn: '2026-03-01', status: 'offer' }), item({ id: 'c', company: 'Mint', role: 'Designer', appliedOn: '2026-02-01' })]; const { id: _, ...draft } = item({ company: 'New' }); const ids = (f) => $.exports.visibleApplications(list, { search: '', status: 'all', sort: 'newest', ...f }).map(i => i.id).join(''); return [ids({}), ids({ sort: 'oldest' }), ids({ sort: 'company' })] })()`, equals: ['bca', 'acb', 'bca'] },
      { id: 'project-data-4', label: 'searches company and job title, ignoring capitals and outer spaces', expr: `(() => { const item = (values) => ({ id: '1', company: 'Acme', role: 'Developer', status: 'applied', appliedOn: '2026-01-01', link: '', notes: '', ...values }); const list = [item({ id: 'a', company: 'Zebra', appliedOn: '2026-01-05' }), item({ id: 'b', appliedOn: '2026-03-01', status: 'offer' }), item({ id: 'c', company: 'Mint', role: 'Designer', appliedOn: '2026-02-01' })]; const { id: _, ...draft } = item({ company: 'New' }); const ids = (f) => $.exports.visibleApplications(list, { search: '', status: 'all', sort: 'newest', ...f }).map(i => i.id).join(''); return [ids({ search: '  ZEB ' }), ids({ search: 'design' }), ids({ search: 'xyz' })] })()`, equals: ['a', 'c', ''] },
      { id: 'project-data-5', label: 'filters by status, together with the search', expr: `(() => { const item = (values) => ({ id: '1', company: 'Acme', role: 'Developer', status: 'applied', appliedOn: '2026-01-01', link: '', notes: '', ...values }); const list = [item({ id: 'a', company: 'Zebra', appliedOn: '2026-01-05' }), item({ id: 'b', appliedOn: '2026-03-01', status: 'offer' }), item({ id: 'c', company: 'Mint', role: 'Designer', appliedOn: '2026-02-01' })]; const { id: _, ...draft } = item({ company: 'New' }); const ids = (f) => $.exports.visibleApplications(list, { search: '', status: 'all', sort: 'newest', ...f }).map(i => i.id).join(''); return [ids({ status: 'offer' }), ids({ status: 'offer', search: 'acme' }), ids({ status: 'offer', search: 'mint' })] })()`, equals: ['b', 'b', ''] },
      { id: 'project-data-6', label: 'counts every status, including the ones with none', expr: `(() => { const item = (values) => ({ id: '1', company: 'Acme', role: 'Developer', status: 'applied', appliedOn: '2026-01-01', link: '', notes: '', ...values }); const list = [item({ id: 'a', company: 'Zebra', appliedOn: '2026-01-05' }), item({ id: 'b', appliedOn: '2026-03-01', status: 'offer' }), item({ id: 'c', company: 'Mint', role: 'Designer', appliedOn: '2026-02-01' })]; const { id: _, ...draft } = item({ company: 'New' }); return $.exports.countByStatus(list) })()`, equals: { applied: 2, interview: 0, offer: 1, rejected: 0 } },
      { id: 'project-data-7', label: 'the search in the app works', expr: `(async () => { await $.sees('Showing 4 of 4'); await $.fill('Search', 'health'); return await $.sees('Showing 1 of 4') && $.all('#list li').length === 1 })()` },
    ],
  }),
}

export const projectInterface = {
  id: 'project-interface',
  title: 'Milestone 2: the interface',
  minutes: 75,
  blocks: [
    { t: 'p', text: 'Now connect the rules to a page. The whole interface follows the pattern from your to-do app: keep the state in a few variables, draw the screen from them in one function, and let every event change the state and draw again.' },
    { t: 'h', text: 'One render function' },
    { t: 'code', file: 'src/main.ts', code: `function render() {
  const shown = visibleApplications(applications, filters)
  list.replaceChildren(...shown.map(applicationCard))
  message.textContent = messageFor(state, applications.length, shown.length)
  summary.textContent = state.kind === 'ready' ? summaryText(applications) : ''
  retry.hidden = state.kind !== 'error'
  addButton.disabled = state.kind !== 'ready'
}`, explain: [
      'visibleApplications(…) — the tested function from milestone 1 does the thinking',
      'list.replaceChildren(…) — swaps all the old cards for new ones in one step',
      'retry.hidden = … — every part of the screen is set each time, so nothing is left over',
    ]},
    { t: 'h', text: 'Building cards safely' },
    { t: 'p', text: 'Company names and notes are typed by people, so no card is ever built with innerHTML. A small helper keeps the code short.' },
    { t: 'code', file: 'src/view.ts', code: `function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}`, explain: [
      'K extends keyof HTMLElementTagNameMap — K is a tag name such as "p", so el("a") is known to be a link',
      'Object.assign(…, props) — sets properties such as className and href',
      'node.append(...children) — adds elements, and adds text as text, never as HTML',
    ]},
    { t: 'p', text: "With it, one line makes a heading: el('h2', {}, item.role). And children can be made by el too, so the code has the same shape as the HTML it builds." },
    { t: 'h', text: 'One form for adding and editing' },
    { t: 'p', text: 'Use a dialog element with one form inside. editingId remembers which one you are doing: null means adding. When the form is submitted, read it, check it, and either show the errors or save.' },
    { t: 'code', file: 'src/main.ts', code: `editor.addEventListener('submit', (event) => {
  event.preventDefault()
  const draft = readDraft()
  const errors = validateDraft(draft)
  showErrors(errors)
  if (Object.keys(errors).length > 0) return

  const id = editingId
  dialog.close()
  change(id
    ? updateApplication(applications, id, draft)
    : addApplication(applications, draft, crypto.randomUUID()))`, explain: [
      'if (Object.keys(errors).length > 0) return — stop here and leave the dialog open, with everything still typed in',
      'change(…) — stores the new list, draws the page and saves to the browser',
      'crypto.randomUUID() — a unique id made by the browser',
    ]},
    { t: 'h', text: 'One listener for every card' },
    { t: 'p', text: 'The Edit and Delete buttons use delegation, so cards that are added later work straight away. Each button carries data-action and data-id, and its accessible name says which job it belongs to: "Edit Web Developer at Acme" instead of twenty buttons called "Edit".' },
    { t: 'h', text: 'Filters in the address' },
    { t: 'code', file: 'src/main.ts', code: `filterForm.addEventListener('input', () => {
  const query = new URLSearchParams()
  for (const [name, value] of new FormData(filterForm)) query.set(name, String(value))
  filters = filtersFromUrl(query.toString())
  history.replaceState(null, '', location.pathname + filtersToUrl(filters))
  render()
})`, explain: [
      "'input' — one listener on the form hears the search box and both menus, because events bubble",
      'filtersFromUrl(…) — one function checks values from the form and from the address',
      'history.replaceState — updates the address without filling up the Back button',
    ]},
    { t: 'h', text: 'Phone first' },
    { t: 'p', text: 'Style the narrow layout first: one column, and buttons at least 44 pixels high. Then let the grid add columns when there is room, with no media query needed.' },
    { t: 'code', file: 'src/style.css', code: `#list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));` },
    { t: 'h', text: 'Now in your own project' },
    { t: 'p', text: 'You write the cards in the exercise. Then build the page around them: start with a fixed list in the code and get render() working, add the filters, then the dialog, and saving last. Delete should ask first. Open "the other files" in the exercise when you want to compare.' },
    { t: 'tip', text: 'Open two pull requests here instead of one: first the list with filters, then the form. Small pull requests get better reviews, and mistakes are easier to find.' },
  ],
  exercise: appExercise('view.ts', {
    task: 'Build the cards in src/view.ts. applicationCard gives back an li with class card: the job title in an h2, the company, a badge with the status and the date, then the notes and the link if there are any, and the Edit and Delete buttons. actionButton makes one button, with data-action, data-id and an accessible name such as "Edit Web Developer at Acme". summaryText gives "Applied: 1 · Interview: 0 · Offer: 2 · Rejected: 0". When it works, add a company called <b>Acme</b> in the app below. It has to appear exactly as typed.',
    hint: 'Use el for every element and pass text as a child, never as innerHTML. The badge has two classes: badge and the status. The link opens in a new tab and says "View job post". dateFormat already knows how to write the date.',
    starter: without(appFiles['view.ts'],
      [appFiles['view.ts'].match(/  const button = el\([^]*?return button\n/)[0], "  return el('button', { type: 'button' }, text)\n"],
      [appFiles['view.ts'].match(/  const card = el\([^]*?return card\n/)[0], "  const card = el('li', { className: 'card' }, item.role)\n  return card\n"],
      [appFiles['view.ts'].match(/  const counts = countByStatus[^]*?join\(' · '\)\n/)[0], "  return ''\n"]),
    tests: [
      { id: 'project-interface-1', label: 'a card shows the job title in an h2, the company and the date', expr: `(() => { const item = (values) => ({ id: 'x1', company: 'Acme', role: 'Web Developer', status: 'offer', appliedOn: '2026-03-01', link: '', notes: '', ...values }); const card = (values) => $.exports.applicationCard(item(values)); const c = card({}); return c.matches('li.card') && c.querySelector('h2').textContent === 'Web Developer' && c.textContent.includes('Acme') && c.textContent.includes('Mar 1, 2026') })()` },
      { id: 'project-interface-2', label: 'the badge has the class and the label of its status', expr: `(() => { const item = (values) => ({ id: 'x1', company: 'Acme', role: 'Web Developer', status: 'offer', appliedOn: '2026-03-01', link: '', notes: '', ...values }); const card = (values) => $.exports.applicationCard(item(values)); return card({}).querySelector('.badge.offer').textContent === 'Offer' && card({ status: 'interview' }).querySelector('.badge.interview').textContent === 'Interview' })()` },
      { id: 'project-interface-3', label: 'what people type is shown as text, never as HTML', expr: `(() => { const item = (values) => ({ id: 'x1', company: 'Acme', role: 'Web Developer', status: 'offer', appliedOn: '2026-03-01', link: '', notes: '', ...values }); const card = (values) => $.exports.applicationCard(item(values)); const c = card({ company: '<b>Acme</b>', role: '<i>Dev</i>', notes: '<img src=x>' }); return !c.querySelector('b, i, img') && ['<b>Acme</b>', '<i>Dev</i>', '<img src=x>'].every(t => c.textContent.includes(t)) })()` },
      { id: 'project-interface-4', label: 'notes and the link appear only when there are any', expr: `(() => { const item = (values) => ({ id: 'x1', company: 'Acme', role: 'Web Developer', status: 'offer', appliedOn: '2026-03-01', link: '', notes: '', ...values }); const card = (values) => $.exports.applicationCard(item(values)); const bare = card({}); const full = card({ notes: 'Call back', link: 'https://example.com/1' }); const a = full.querySelector('a'); return !bare.querySelector('a') && a.href === 'https://example.com/1' && a.target === '_blank' && a.textContent.trim() === 'View job post' && full.textContent.includes('Call back') && [...bare.querySelectorAll('p')].every(p => p.textContent.trim()) })()` },
      { id: 'project-interface-5', label: 'both buttons have data-action, data-id and a full name', expr: `(() => { const item = (values) => ({ id: 'x1', company: 'Acme', role: 'Web Developer', status: 'offer', appliedOn: '2026-03-01', link: '', notes: '', ...values }); const card = (values) => $.exports.applicationCard(item(values)); const c = card({}); return ['edit', 'delete'].every(action => { const b = c.querySelector('button[data-action="' + action + '"]'); return b.type === 'button' && b.dataset.id === 'x1' && b.getAttribute('aria-label').toLowerCase() === action + ' web developer at acme' }) })()` },
      { id: 'project-interface-6', label: 'summaryText counts every status', expr: `(() => { const item = (values) => ({ id: 'x1', company: 'Acme', role: 'Web Developer', status: 'offer', appliedOn: '2026-03-01', link: '', notes: '', ...values }); const card = (values) => $.exports.applicationCard(item(values)); return $.exports.summaryText([item({}), item({}), item({ status: 'applied' })]) })()`, equals: 'Applied: 1 · Interview: 0 · Offer: 2 · Rejected: 0' },
      { id: 'project-interface-7', label: 'editing and deleting work in the app', expr: `(async () => { await $.sees('Showing 4 of 4'); await $.click('Edit Web Developer at Bluebird Health'); await $.fill($.one('#company'), 'Redbird'); await $.click('Save'); if (!await $.sees('Redbird')) return false; await $.click('Delete Web Developer at Redbird'); return $.sees('Showing 3 of 3') })()` },
    ],
  }),
}

export const projectLoading = {
  id: 'project-loading',
  title: 'Milestone 3: loading & accessibility',
  minutes: 45,
  blocks: [
    { t: 'p', text: 'The app works when everything goes well. This milestone makes it work on a slow train, with a broken server, and for someone who never touches a mouse. Few beginner projects do this, so it is where yours will stand out.' },
    { t: 'h', text: 'A small API of your own' },
    { t: 'p', text: 'Files in the public folder are served as they are, so public/applications.json works as a simple read-only API. Your code talks to it with fetch, exactly as it would to a real server. You can swap in a real one later by changing one function.' },
    { t: 'code', file: 'src/api.ts', code: `export async function fetchApplications(signal: AbortSignal): Promise<Application[]> {
  const res = await fetch(\`\${import.meta.env.BASE_URL}applications.json\`, { signal })
  if (!res.ok) throw new Error(\`The server answered with \${res.status}\`)
  return parseApplications(await res.json())
}`, explain: [
      'import.meta.env.BASE_URL — Vite fills in the folder that your site lives in, usually /',
      'signal — lets the caller cancel, or give up after a time',
      'parseApplications(…) — outside data is checked before the app sees it',
    ]},
    { t: 'h', text: 'Every state has words' },
    { t: 'code', file: 'src/view.ts', code: `export function messageFor(state: LoadState, total: number, shown: number): string {
  switch (state.kind) {
    case 'loading':
      return 'Loading applications…'
    case 'error':
      return \`Could not load applications. \${state.message}\`
    case 'ready':
      if (total === 0) return 'No applications yet. Add your first one.'
      if (shown === 0) return 'No applications match your filters.'
      return \`Showing \${shown} of \${total} applications\`
  }
}` },
    { t: 'p', text: '"You have none yet" and "nothing matches" are different situations and need different advice. The message sits in an element with role="status", so a screen reader announces "Showing 1 of 5 applications" while someone types in the search box.' },
    { t: 'h', text: 'Giving up politely' },
    { t: 'code', file: 'src/main.ts', code: `  try {
    applications = await fetchApplications(AbortSignal.timeout(8000))
    state = { kind: 'ready' }
  } catch (err) {
    const timedOut = err instanceof DOMException && err.name === 'TimeoutError'`, explain: [
      'AbortSignal.timeout(8000) — stop waiting after eight seconds',
      'timedOut — lets the message say that it took too long, instead of something vague',
    ]},
    { t: 'h', text: 'Keep hold of the focus' },
    { t: 'p', text: 'render() replaces every card, including the button that was just used. When that button disappears, the focus is lost, and a keyboard user is thrown back to the top of the page. After an edit, put the focus on the new Edit button for the same job. After a delete, move it to the Add button.' },
    { t: 'code', lang: 'ts', code: `list.querySelector<HTMLElement>(\`[data-id="\${CSS.escape(id)}"]\`)?.focus()`, explain: [
      'CSS.escape(id) — makes any id safe to use inside a selector',
      '?.focus() — the card may be hidden by a filter now, and then there is nothing to focus',
    ]},
    { t: 'h', text: 'Check it yourself' },
    { t: 'p', text: 'When the exercise works, copy the code to your project and go through this list. To see the error state there, rename applications.json for a moment and reload in a private window, where nothing has been saved yet.' },
    { t: 'list', items: [
      'Do everything with the keyboard only: add, search, edit, delete, and close the dialog with Escape',
      'Set the Network tab to slow, then to offline, and reload in a private window',
      'Make the window 360 pixels wide, then zoom to 200%',
      "Run Lighthouse in Chrome's DevTools and fix what it finds under accessibility",
      'Turn on a screen reader, VoiceOver on a Mac or NVDA on Windows, and add one application',
    ]},
    { t: 'tip', text: 'Write down what you found and fixed in the pull request. "I tested with a screen reader and fixed two problems" is a strong line in an interview.' },
  ],
  exercise: appExercise('main.ts', {
    task: 'Finish src/main.ts. In load(), use the saved list if there is one. Otherwise show the loading state, fetch the applications and give up after eight seconds. When it fails, the message is "It took too long." after a timeout and "Check your connection and try again." for anything else. Then look for the two places marked with focus and put the focus where it belongs after an edit and after a delete.',
    hint: 'Every path has to end with render(). loadSaved gives null when nothing is saved. Set the state before you draw. After an edit, the old button is gone, so look up the new one by its data-action and data-id.',
    starter: without(appFiles['main.ts'],
      [appFiles['main.ts'].match(/  const saved = loadSaved\(\)[^]*?\n  render\(\)\n\}\n\nretry/)[0], `  // saved list, loading, ready or error
  render()
}

retry`],
      [appFiles['main.ts'].match(/  \/\/ render\(\) replaced[^]*?\.focus\(\)\n/)[0], '  // focus: render() replaced the Edit button that was used\n'],
      ['    addButton.focus()\n', '    // focus: the deleted card had it\n']),
    tests: [
      { id: 'project-loading-1', label: 'a first visit says that it is loading, then shows the samples', expr: `(async () => { const opening = $.reload(); const first = $.one('#message').textContent; await opening; return first === 'Loading applications…' && $.sees('Showing 4 of 4 applications') })()` },
      { id: 'project-loading-2', label: 'a broken server gives a clear message, and Try again works', expr: `(async () => { $.server['/applications.json'] = 500; await $.reload(); if (!await $.sees('Could not load applications. Check your connection and try again.')) return false; $.server['/applications.json'] = []; await $.click('Try again'); return await $.sees('No applications yet') && $.one('#retry').hidden })()` },
      { id: 'project-loading-3', label: 'waiting too long gives its own message', expr: `(async () => { const real = AbortSignal.timeout; let asked; AbortSignal.timeout = (ms) => { asked = ms; return AbortSignal.abort(new DOMException('late', 'TimeoutError')) }; try { await $.reload(); return await $.sees('It took too long.') && asked === 8000 } finally { AbortSignal.timeout = real } })()` },
      { id: 'project-loading-4', label: 'a saved list is used without asking the server', expr: `(async () => { localStorage.setItem('job-tracker-v1', JSON.stringify([{ id: 'x', company: 'Acme', role: 'Developer', status: 'applied', appliedOn: '2026-01-01', link: '', notes: '' }])); $.offline = true; await $.reload(); return $.sees('Showing 1 of 1 applications') })()` },
      { id: 'project-loading-5', label: 'after an edit, the focus is on the Edit button of the same job', expr: `(async () => { await $.sees('Showing 4 of 4'); await $.click('Edit Web Developer at Bluebird Health'); await $.click('Save'); return document.activeElement.getAttribute('aria-label') === 'Edit Web Developer at Bluebird Health' })()` },
      { id: 'project-loading-6', label: 'after a delete, the focus is on Add application', expr: `(async () => { await $.sees('Showing 4 of 4'); await $.click('Delete Web Developer at Bluebird Health'); return await $.sees('Showing 3 of 3') && document.activeElement.id === 'add' })()` },
    ],
  }),
}

export const projectShip = {
  id: 'project-ship',
  title: 'Milestone 4: test, publish & present',
  minutes: 60,
  blocks: [
    { t: 'p', text: 'An app that only runs on your laptop does not help you get hired. In this last milestone you prove that it works, put it online, and make it easy for a busy person to see what you can do.' },
    { t: 'h', text: 'One browser test for the main journey' },
    { t: 'code', file: 'e2e/tracker.spec.ts', code: `test('shows an error and recovers when loading fails', async ({ page }) => {
  await page.route('**/applications.json', (route) => route.fulfill({ status: 500 }))
  await page.goto('/')
  await expect(page.getByRole('status')).toContainText('Could not load applications.')

  await page.unroute('**/applications.json')
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(4)
})`, explain: [
      'page.route(…) — makes the server "fail" on purpose',
      'page.unroute(…) — lets the next request through, so that Try again can work',
    ]},
    { t: 'p', text: 'Write a second test for the main journey: add an application, search for it, reload, edit it and delete it. The Playwright settings run both tests at desktop and phone size.' },
    { t: 'h', text: 'Checks on every pull request' },
    { t: 'code', file: '.github/workflows/ci.yml', code: `      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e` },
    { t: 'p', text: 'Put this in .github/workflows/ci.yml. GitHub then runs every check on each pull request and shows a green tick or a red cross. Break a test on purpose once, to see it work.' },
    { t: 'h', text: 'Put it online' },
    { t: 'p', text: 'Vercel, Netlify and Cloudflare Pages can all publish a Vite project from GitHub, and each has a free plan for small personal sites. Sign in with GitHub, choose your repo, and check two settings: the build command is npm run build and the output folder is dist. From then on, every merge to main updates the live site.' },
    { t: 'p', text: 'Open the live link on your phone, in a private window, and use every feature once.' },
    { t: 'h', text: 'A README that gets read' },
    { t: 'p', text: 'A recruiter gives your repo about a minute. Put these at the top, in this order:' },
    { t: 'list', items: [
      'One sentence that says what the app does, and the live link',
      'A screenshot',
      'What it can do, in five short points',
      'How to run it and how to run the tests',
      'Two decisions you made and why, such as keeping the filters in the address',
      'What you would build next',
    ]},
    { t: 'h', text: 'Make it yours' },
    { t: 'p', text: 'Many people finish the same project, so the part you add is the part people ask about. Choose at least two:' },
    { t: 'list', items: [
      'A reminder when you have heard nothing for two weeks',
      'A chart of applications per week',
      'Export to a CSV file, and import it again',
      'A board with one column per status, which also works from the keyboard',
      'A real backend, so your list follows you to other devices',
    ]},
    { t: 'h', text: 'Watch someone use it' },
    { t: 'p', text: 'Ask one person to add three applications while you watch and say nothing. That is harder than it sounds. Fix the first thing that confuses them, and write it down: "I watched someone use it and changed this" is a story worth telling.' },
    { t: 'h', text: 'Talk about it' },
    { t: 'p', text: 'Prepare a two-minute answer to "tell me about this project": the problem, one thing that was hard, how you solved it, and what you would do differently. Then practise explaining any function in the repo, because an interviewer may point at one and ask.' },
    { t: 'p', text: 'This track covers a large share of what junior frontend adverts ask for in JavaScript. Most also ask for HTML, CSS, Git and React, so take those tracks next if you have not yet.' },
    { t: 'tip', text: 'Fill the live version with made-up companies. Your real applications stay in your own browser, and they should never be in the repo.' },
  ],
  exercise: appExercise('tracker.spec.ts', {
    source: 'e2e/tracker.spec.ts',
    solution: browserTest,
    task: 'Write the browser tests that guard the whole app. The first follows the main journey: add an application, search for it, reload, edit it and delete it. The second makes the server fail, checks the message and then uses Try again. The checker runs your tests on the working app and then breaks the app in five ways. When every check is green, put the file in your own project, publish the app, write the README and add two features of your own.',
    hint: 'Company and Status appear more than once on the page, so use exact: true, and first() or last() when two still match. The confirm question needs page.on("dialog", …) before you click Delete. After each step, check something that a person would see.',
    starter: `import { expect, test } from '@playwright/test'

test('add, find, edit and delete an application', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveText('Showing 4 of 4 applications')

  await page.getByRole('button', { name: 'Add application' }).click()
  // fill in the form and save

  // search, then reload: is the search still there?

  // edit the status

  // delete
})

// a second test: loading fails, and Try again recovers
`,
    tests: [
      { id: 'project-ship-1', label: 'you have at least two tests, and they pass on the working app', expr: `$.testsPass(2)` },
      { id: 'project-ship-2', label: 'they notice when the search finds everything', expr: `$.testsCatch('list.ts', '.includes(search)', ".includes('')")` },
      { id: 'project-ship-3', label: 'they notice when changes are not saved', expr: `$.testsCatch('main.ts', 'if (!save(applications))', 'if (false)')` },
      { id: 'project-ship-4', label: 'they notice when an edit is lost', expr: `$.testsCatch('main.ts', 'updateApplication(applications, id, draft)', 'applications')` },
      { id: 'project-ship-5', label: 'they notice when Delete does nothing', expr: `$.testsCatch('main.ts', 'change(removeApplication(applications, item.id))', 'change(applications)')` },
      { id: 'project-ship-6', label: 'they notice when Try again does nothing', expr: `$.testsCatch('main.ts', "retry.addEventListener('click', load)", '')` },
    ],
  }),
}
