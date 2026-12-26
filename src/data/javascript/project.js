// Final project. Code blocks marked with a file come from examples/job-tracker,
// which has the full tested app. `npm run check:lessons` fails if they drift apart.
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
    { t: 'h', text: 'Split the work into issues' },
    { t: 'p', text: 'Open one GitHub issue per milestone: data and rules, the interface, loading and accessibility, and tests and publishing. Close each one from its pull request by writing "Closes #2" in the description.' },
    { t: 'h', text: 'The finished example' },
    { t: 'p', text: "A complete version, with all its tests, is in this site's GitHub repo, in the folder examples/job-tracker:" },
    { t: 'code', lang: 'text', code: `https://github.com/abhyudaysaksena06/emmersive_learning_mrdeveloper4u/tree/main/examples/job-tracker` },
    { t: 'tip', text: 'Build each part yourself first, then compare. You will be asked about this code in interviews, so it has to be yours.' },
  ],
  exercise: {
    task: "Set up the project, push it to a public GitHub repo, and open your four issues. Then, on a branch, delete the template's demo code, add src/types.ts and the test settings below, and merge it with your first pull request.",
    hint: 'git switch -c setup makes the branch. The solution shows every settings file, so compare yours line by line.',
    solution: `// ──── package.json ────
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "oxlint",
    "test": "vitest run",
    "test:e2e": "playwright test"
  }

// ──── vite.config.ts ────
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'], // leave e2e/ to Playwright
  },
})

// ──── playwright.config.ts ────
import { defineConfig, devices } from '@playwright/test'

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
})

// ──── src/types.ts ────
export const STATUSES = ['applied', 'interview', 'offer', 'rejected'] as const
export type Status = (typeof STATUSES)[number]

export type Application = {
  id: string
  company: string
  role: string
  status: Status
  appliedOn: string // YYYY-MM-DD
  link: string
  notes: string
}

// what the form produces: everything except the id
export type Draft = Omit<Application, 'id'>

export type Filters = {
  search: string
  status: Status | 'all'
  sort: 'newest' | 'oldest' | 'company'
}

export type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready' }`,
  },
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
    { t: 'p', text: 'Every change returns a new list and leaves the old one alone.' },
    { t: 'code', file: 'src/list.ts', code: `export function updateApplication(list: Application[], id: string, draft: Draft): Application[] {
  return list.map((item) => (item.id === id ? { ...draft, id } : item))
}

export function removeApplication(list: Application[], id: string): Application[] {
  return list.filter((item) => item.id !== id)
}` },
    { t: 'p', text: "Draft is an application without an id, which is exactly what the form produces: type Draft = Omit<Application, 'id'>." },
    { t: 'h', text: 'Searching, filtering and sorting' },
    { t: 'code', file: 'src/list.ts', code: `export function visibleApplications(list: Application[], filters: Filters): Application[] {
  const search = filters.search.trim().toLowerCase()
  return list
    .filter((item) => filters.status === 'all' || item.status === filters.status)
    .filter((item) => \`\${item.company} \${item.role}\`.toLowerCase().includes(search))
    .toSorted((a, b) => {
      if (filters.sort === 'company') return a.company.localeCompare(b.company)
      const byDate = a.appliedOn.localeCompare(b.appliedOn)
      return filters.sort === 'oldest' ? byDate : -byDate
    })
}`, explain: [
      `filters.status === 'all' || … — with "all" chosen, every item passes`,
      '.includes(search) — every text includes the empty text, so an empty search shows everything',
      'a.appliedOn.localeCompare(b.appliedOn) — ISO dates sort correctly as text',
      '-byDate — turns the order round for newest first',
    ]},
    { t: 'h', text: 'Test the edges' },
    { t: 'p', text: 'Write the tests as you go, not at the end. Good ones for this milestone are a date that does not exist, a link that starts with javascript:, a search with capital letters and spaces, a filter that matches nothing, and a check that the original list has not changed.' },
    { t: 'tip', text: 'Name each test after the rule, not the function: "searches company and role, ignoring case". When it fails in six months, the name tells you what broke.' },
  ],
  exercise: {
    task: 'Build src/validate.ts and src/list.ts with their tests. Cover adding, updating, removing, searching, filtering by status, sorting and counting by status. Open a pull request when npm test and npx tsc both pass.',
    hint: 'Write a small make() helper in your tests that returns a complete application and lets you override single fields. It keeps every test to a few lines.',
    solution: `// ──── src/validate.ts ────
import { STATUSES, type Application, type Draft, type Status } from './types'

export function isStatus(value: unknown): value is Status {
  return STATUSES.some((status) => status === value)
}

// "2026-02-31" matches the pattern but is not a real day, so check both.
export function isRealDate(value: string): boolean {
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false
  const date = new Date(\`\${value}T00:00:00Z\`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

export function isSafeLink(value: string): boolean {
  if (value === '') return true
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

function isApplication(value: unknown): value is Application {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'string' &&
    typeof item.company === 'string' &&
    typeof item.role === 'string' &&
    isStatus(item.status) &&
    typeof item.appliedOn === 'string' && isRealDate(item.appliedOn) &&
    typeof item.link === 'string' && isSafeLink(item.link) &&
    typeof item.notes === 'string'
  )
}

// Data from an API or from storage is unknown until it has been checked.
export function parseApplications(data: unknown): Application[] {
  if (!Array.isArray(data)) throw new Error('Expected a list of applications')
  return data.filter(isApplication)
}

export type Errors = Partial<Record<keyof Draft, string>>

export function validateDraft(draft: Draft): Errors {
  const errors: Errors = {}
  if (!draft.company.trim()) errors.company = 'Enter the company name.'
  if (!draft.role.trim()) errors.role = 'Enter the job title.'
  if (!isRealDate(draft.appliedOn)) errors.appliedOn = 'Enter the date you applied.'
  if (!isSafeLink(draft.link)) errors.link = 'Enter a full link starting with https://'
  return errors
}

// ──── src/list.ts ────
import { STATUSES, type Application, type Draft, type Filters, type Status } from './types'

export function addApplication(list: Application[], draft: Draft, id: string): Application[] {
  return [...list, { ...draft, id }]
}

export function updateApplication(list: Application[], id: string, draft: Draft): Application[] {
  return list.map((item) => (item.id === id ? { ...draft, id } : item))
}

export function removeApplication(list: Application[], id: string): Application[] {
  return list.filter((item) => item.id !== id)
}

export function visibleApplications(list: Application[], filters: Filters): Application[] {
  const search = filters.search.trim().toLowerCase()
  return list
    .filter((item) => filters.status === 'all' || item.status === filters.status)
    .filter((item) => \`\${item.company} \${item.role}\`.toLowerCase().includes(search))
    .toSorted((a, b) => {
      if (filters.sort === 'company') return a.company.localeCompare(b.company)
      const byDate = a.appliedOn.localeCompare(b.appliedOn)
      return filters.sort === 'oldest' ? byDate : -byDate
    })
}

export function countByStatus(list: Application[]): Record<Status, number> {
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<Status, number>
  for (const item of list) counts[item.status]++
  return counts
}

// ──── src/list.test.ts ────
import { describe, expect, it } from 'vitest'
import { addApplication, countByStatus, removeApplication, updateApplication, visibleApplications } from './list'
import type { Application, Filters } from './types'

const make = (values: Partial<Application>): Application => ({
  id: '1', company: 'Acme', role: 'Developer', status: 'applied',
  appliedOn: '2026-01-01', link: '', notes: '', ...values,
})

const list = [
  make({ id: 'a', company: 'Zebra', appliedOn: '2026-01-05' }),
  make({ id: 'b', company: 'Acme', appliedOn: '2026-03-01', status: 'offer' }),
  make({ id: 'c', company: 'Mint', role: 'Designer', appliedOn: '2026-02-01' }),
]
const all: Filters = { search: '', status: 'all', sort: 'newest' }
const ids = (filters: Partial<Filters>) =>
  visibleApplications(list, { ...all, ...filters }).map((item) => item.id)

describe('visibleApplications', () => {
  it('puts the newest first by default', () => {
    expect(ids({})).toEqual(['b', 'c', 'a'])
  })

  it('sorts by oldest and by company', () => {
    expect(ids({ sort: 'oldest' })).toEqual(['a', 'c', 'b'])
    expect(ids({ sort: 'company' })).toEqual(['b', 'c', 'a'])
  })

  it('searches company and role, ignoring case and outer spaces', () => {
    expect(ids({ search: '  ZEB ' })).toEqual(['a'])
    expect(ids({ search: 'design' })).toEqual(['c'])
  })

  it('combines search and status', () => {
    expect(ids({ status: 'offer', search: 'acme' })).toEqual(['b'])
    expect(ids({ status: 'offer', search: 'mint' })).toEqual([])
  })

  it('does not change the original list', () => {
    ids({ sort: 'company' })
    expect(list.map((item) => item.id)).toEqual(['a', 'b', 'c'])
  })
})

describe('changing the list', () => {
  it('adds, updates and removes without touching the original', () => {
    const { id: _, ...draft } = make({ company: 'New' })
    expect(addApplication(list, draft, 'd')).toHaveLength(4)
    expect(updateApplication(list, 'a', draft)[0]).toEqual({ ...draft, id: 'a' })
    expect(removeApplication(list, 'a').map((item) => item.id)).toEqual(['b', 'c'])
    expect(list).toHaveLength(3)
  })

  it('counts every status, including the ones with none', () => {
    expect(countByStatus(list)).toEqual({ applied: 2, interview: 0, offer: 1, rejected: 0 })
  })
})`,
  },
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
    { t: 'tip', text: 'Open two pull requests here instead of one: first the list with filters, then the form. Small pull requests get better reviews, and mistakes are easier to find.' },
  ],
  exercise: {
    task: 'Build the page: the list, the summary, the search and filters, and the form for adding and editing. Delete should ask first. Try a company called <b>Acme</b> and check that it appears exactly as typed.',
    hint: 'Start with a fixed list in the code and get render() working. Add the filters next, then the dialog, and saving last.',
    solution: `// ──── index.html ────
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Keep track of the jobs you have applied for." />
    <title>Job application tracker</title>
  </head>
  <body>
    <header>
      <h1>Job applications</h1>
      <button type="button" id="add">Add application</button>
    </header>

    <main>
      <p id="summary"></p>

      <form id="filters" role="search">
        <label>Search <input type="search" name="search" autocomplete="off" /></label>
        <label>Status
          <select name="status">
            <option value="all">All</option>
            <option value="applied">Applied</option>
            <option value="interview">Interview</option>
            <option value="offer">Offer</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
        <label>Sort
          <select name="sort">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="company">Company A to Z</option>
          </select>
        </label>
      </form>

      <p id="message" role="status"></p>
      <button type="button" id="retry" hidden>Try again</button>
      <ul id="list"></ul>
    </main>

    <dialog id="dialog" aria-labelledby="dialog-title">
      <form id="editor" novalidate>
        <h2 id="dialog-title">Add application</h2>

        <label for="company">Company</label>
        <input id="company" name="company" aria-describedby="company-error" />
        <p class="error" id="company-error"></p>

        <label for="role">Job title</label>
        <input id="role" name="role" aria-describedby="role-error" />
        <p class="error" id="role-error"></p>

        <label for="status">Status</label>
        <select id="status" name="status">
          <option value="applied">Applied</option>
          <option value="interview">Interview</option>
          <option value="offer">Offer</option>
          <option value="rejected">Rejected</option>
        </select>

        <label for="appliedOn">Date applied</label>
        <input id="appliedOn" name="appliedOn" type="date" aria-describedby="appliedOn-error" />
        <p class="error" id="appliedOn-error"></p>

        <label for="link">Link to the job post (optional)</label>
        <input id="link" name="link" type="url" aria-describedby="link-error" />
        <p class="error" id="link-error"></p>

        <label for="notes">Notes (optional)</label>
        <textarea id="notes" name="notes" rows="3"></textarea>

        <div class="actions">
          <button type="submit">Save</button>
          <button type="button" id="cancel">Cancel</button>
        </div>
      </form>
    </dialog>

    <script type="module" src="/src/main.ts"></script>
  </body>
</html>

// ──── src/filters.ts ────
import type { Filters } from './types'
import { isStatus } from './validate'

// Anyone can type anything into the address bar, so unknown values fall back.
export function filtersFromUrl(query: string): Filters {
  const params = new URLSearchParams(query)
  const status = params.get('status')
  const sort = params.get('sort')
  return {
    search: params.get('search') ?? '',
    status: isStatus(status) ? status : 'all',
    sort: sort === 'oldest' || sort === 'company' ? sort : 'newest',
  }
}

export function filtersToUrl(filters: Filters): string {
  const params = new URLSearchParams()
  if (filters.search.trim()) params.set('search', filters.search.trim())
  if (filters.status !== 'all') params.set('status', filters.status)
  if (filters.sort !== 'newest') params.set('sort', filters.sort)
  return params.size > 0 ? \`?\${params}\` : ''
}

// ──── src/view.ts ────
import { countByStatus } from './list'
import { STATUSES, type Application, type LoadState, type Status } from './types'

export const statusLabels: Record<Status, string> = {
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
}

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' })

// Small helper: make an element, set its properties, add its children.
// append() turns strings into text, never into HTML, so user input is safe.
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children)
  return node
}

function actionButton(action: string, text: string, item: Application): HTMLButtonElement {
  const button = el('button', { type: 'button' }, text)
  button.dataset.action = action
  button.dataset.id = item.id
  button.setAttribute('aria-label', \`\${text} \${item.role} at \${item.company}\`)
  return button
}

export function applicationCard(item: Application): HTMLLIElement {
  const card = el(
    'li',
    { className: 'card' },
    el('h2', {}, item.role),
    el('p', {}, item.company),
    el(
      'p',
      { className: 'meta' },
      el('span', { className: \`badge \${item.status}\` }, statusLabels[item.status]),
      \` Applied \${dateFormat.format(new Date(item.appliedOn))}\`,
    ),
  )
  if (item.notes) card.append(el('p', {}, item.notes))
  if (item.link) {
    card.append(el('p', {}, el('a', { href: item.link, target: '_blank', rel: 'noopener' }, 'View job post')))
  }
  card.append(el('p', { className: 'actions' }, actionButton('edit', 'Edit', item), actionButton('delete', 'Delete', item)))
  return card
}

export function summaryText(list: Application[]): string {
  const counts = countByStatus(list)
  return STATUSES.map((s) => \`\${statusLabels[s]}: \${counts[s]}\`).join(' · ')
}

export function messageFor(state: LoadState, total: number, shown: number): string {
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
}

// ──── src/storage.ts ────
import type { Application } from './types'
import { parseApplications } from './validate'

const KEY = 'job-tracker-v1'

// null means "nothing usable saved", which is different from an empty list.
export function loadSaved(): Application[] | null {
  try {
    const text = localStorage.getItem(KEY)
    return text === null ? null : parseApplications(JSON.parse(text))
  } catch {
    return null
  }
}

export function save(list: Application[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
    return true
  } catch {
    return false // storage is full or blocked
  }
}

// ──── src/main.ts ────
import './style.css'
import { fetchApplications } from './api'
import { filtersFromUrl, filtersToUrl } from './filters'
import { addApplication, removeApplication, updateApplication, visibleApplications } from './list'
import { loadSaved, save } from './storage'
import type { Application, Draft, LoadState } from './types'
import { isStatus, validateDraft } from './validate'
import { applicationCard, messageFor, summaryText } from './view'

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector)
  if (!element) throw new Error(\`Missing element: \${selector}\`)
  return element
}

const list = find<HTMLUListElement>('#list')
const message = find<HTMLParagraphElement>('#message')
const summary = find<HTMLParagraphElement>('#summary')
const retry = find<HTMLButtonElement>('#retry')
const addButton = find<HTMLButtonElement>('#add')
const filterForm = find<HTMLFormElement>('#filters')
const dialog = find<HTMLDialogElement>('#dialog')
const editor = find<HTMLFormElement>('#editor')

// ── state: everything on screen is drawn from these ──
let applications: Application[] = []
let filters = filtersFromUrl(location.search)
let state: LoadState = { kind: 'loading' }
let editingId: string | null = null

function render() {
  const shown = visibleApplications(applications, filters)
  list.replaceChildren(...shown.map(applicationCard))
  message.textContent = messageFor(state, applications.length, shown.length)
  summary.textContent = state.kind === 'ready' ? summaryText(applications) : ''
  retry.hidden = state.kind !== 'error'
  addButton.disabled = state.kind !== 'ready'
}

function change(next: Application[]) {
  applications = next
  render()
  if (!save(applications)) message.textContent = 'Your changes could not be saved in this browser.'
}

// ── loading ──
async function load() {
  const saved = loadSaved()
  if (saved) {
    applications = saved
    state = { kind: 'ready' }
    return render()
  }
  state = { kind: 'loading' }
  render()
  try {
    applications = await fetchApplications(AbortSignal.timeout(8000))
    state = { kind: 'ready' }
  } catch (err) {
    const timedOut = err instanceof DOMException && err.name === 'TimeoutError'
    state = {
      kind: 'error',
      message: timedOut ? 'It took too long.' : 'Check your connection and try again.',
    }
    console.error(err)
  }
  render()
}

retry.addEventListener('click', load)

// ── search and filters, kept in the URL ──
function showFilters() {
  for (const [name, value] of Object.entries(filters)) {
    const field = filterForm.elements.namedItem(name)
    if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) field.value = value
  }
}

filterForm.addEventListener('input', () => {
  const query = new URLSearchParams()
  for (const [name, value] of new FormData(filterForm)) query.set(name, String(value))
  filters = filtersFromUrl(query.toString())
  history.replaceState(null, '', location.pathname + filtersToUrl(filters))
  render()
})

filterForm.addEventListener('submit', (event) => event.preventDefault())

// ── add and edit ──
function today(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return \`\${now.getFullYear()}-\${pad(now.getMonth() + 1)}-\${pad(now.getDate())}\`
}

function showErrors(errors: Partial<Record<string, string>>) {
  for (const box of editor.querySelectorAll('.error')) {
    const name = box.id.replace('-error', '')
    box.textContent = errors[name] ?? ''
    editor.querySelector(\`#\${name}\`)?.setAttribute('aria-invalid', String(name in errors))
  }
  editor.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
}

function openEditor(item?: Application) {
  editingId = item?.id ?? null
  editor.reset()
  showErrors({})
  const values = item ?? { appliedOn: today() }
  for (const [name, value] of Object.entries(values)) {
    const field = editor.elements.namedItem(name)
    if (
      field instanceof HTMLInputElement ||
      field instanceof HTMLSelectElement ||
      field instanceof HTMLTextAreaElement
    ) field.value = value
  }
  find('#dialog-title').textContent = item ? 'Edit application' : 'Add application'
  dialog.showModal()
}

function readDraft(): Draft {
  const data = new FormData(editor)
  const text = (name: string) => String(data.get(name) ?? '').trim()
  const status = text('status')
  return {
    company: text('company'),
    role: text('role'),
    status: isStatus(status) ? status : 'applied',
    appliedOn: text('appliedOn'),
    link: text('link'),
    notes: text('notes'),
  }
}

addButton.addEventListener('click', () => openEditor())
find('#cancel').addEventListener('click', () => dialog.close())

editor.addEventListener('submit', (event) => {
  event.preventDefault()
  const draft = readDraft()
  const errors = validateDraft(draft)
  showErrors(errors)
  if (Object.keys(errors).length > 0) return

  const id = editingId
  dialog.close()
  change(id
    ? updateApplication(applications, id, draft)
    : addApplication(applications, draft, crypto.randomUUID()))
  // render() replaced the button that opened the dialog, so put focus back
  if (id) list.querySelector<HTMLElement>(\`[data-action="edit"][data-id="\${CSS.escape(id)}"]\`)?.focus()
})

// one listener for every card, including ones added later
list.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return
  const button = event.target.closest<HTMLButtonElement>('button[data-action]')
  const item = applications.find((a) => a.id === button?.dataset.id)
  if (!button || !item) return

  if (button.dataset.action === 'edit') openEditor(item)
  if (button.dataset.action === 'delete' && confirm(\`Delete \${item.role} at \${item.company}?\`)) {
    change(removeApplication(applications, item.id))
    addButton.focus()
  }
})

showFilters()
load()

// ──── src/style.css ────
:root {
  color-scheme: light dark;
  --accent: light-dark(#1d4ed8, #93b4ff);
  --line: light-dark(#d4d4d8, #3f3f46);
  --error: light-dark(#b91c1c, #fca5a5);
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}

* { box-sizing: border-box; }

body { max-width: 60rem; margin: 0 auto; padding: 1rem; }

header, #filters, .actions { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: end; }
header { justify-content: space-between; align-items: center; }
#filters label { display: grid; flex: 1 1 10rem; }

button, input, select, textarea {
  font: inherit;
  min-height: 2.75rem; /* big enough for a thumb */
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
}
input, select, textarea { width: 100%; }
button { cursor: pointer; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
[aria-invalid='true'] { border-color: var(--error); }

#list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
  gap: 1rem;
  padding: 0;
  list-style: none;
}
.card { border: 1px solid var(--line); border-radius: 0.75rem; padding: 1rem; overflow-wrap: anywhere; }
.card h2 { margin: 0; font-size: 1.125rem; }
.card p { margin: 0.5rem 0 0; }
.badge { border: 1px solid currentcolor; border-radius: 99rem; padding: 0.1rem 0.6rem; font-size: 0.875rem; }
.badge.offer { color: light-dark(#15803d, #86efac); }
.badge.interview { color: var(--accent); }
.badge.rejected { color: var(--error); }

dialog { width: min(100% - 2rem, 32rem); border: 1px solid var(--line); border-radius: 0.75rem; }
dialog::backdrop { background: rgb(0 0 0 / 0.5); }
dialog label { display: block; margin-top: 0.75rem; }
dialog .actions { margin-top: 1rem; }
.error { margin: 0.25rem 0 0; color: var(--error); }
.error:empty { display: none; }`,
  },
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
    { t: 'h', text: 'Check it yourself' },
    { t: 'list', items: [
      'Do everything with the keyboard only: add, search, edit, delete, and close the dialog with Escape',
      'Set the Network tab to slow, then to offline, and reload in a private window',
      'Make the window 360 pixels wide, then zoom to 200%',
      "Run Lighthouse in Chrome's DevTools and fix what it finds under accessibility",
      'Turn on a screen reader, VoiceOver on a Mac or NVDA on Windows, and add one application',
    ]},
    { t: 'tip', text: 'Write down what you found and fixed in the pull request. "I tested with a screen reader and fixed two problems" is a strong line in an interview.' },
  ],
  exercise: {
    task: 'Load the sample applications on the first visit, with loading, error and empty states and a Try again button. Then go through the five checks above and fix what you find.',
    hint: 'To see the error state, rename applications.json for a moment and reload in a private window, where nothing has been saved yet.',
    solution: `// ──── public/applications.json ────
[
  { "id": "sample-1", "company": "Northwind Studio", "role": "Junior Frontend Developer", "status": "interview", "appliedOn": "2026-11-24", "link": "https://example.com/jobs/1", "notes": "Second call with the team lead." },
  { "id": "sample-2", "company": "Bluebird Health", "role": "Web Developer", "status": "applied", "appliedOn": "2026-12-02", "link": "https://example.com/jobs/2", "notes": "" },
  { "id": "sample-3", "company": "Copperline", "role": "JavaScript Developer", "status": "rejected", "appliedOn": "2026-11-10", "link": "", "notes": "Asked for feedback." },
  { "id": "sample-4", "company": "Tidewater Apps", "role": "Frontend Intern", "status": "offer", "appliedOn": "2026-10-28", "link": "https://example.com/jobs/4", "notes": "Reply by Friday." }
]

// ──── src/api.ts ────
import type { Application } from './types'
import { parseApplications } from './validate'

export async function fetchApplications(signal: AbortSignal): Promise<Application[]> {
  const res = await fetch(\`\${import.meta.env.BASE_URL}applications.json\`, { signal })
  if (!res.ok) throw new Error(\`The server answered with \${res.status}\`)
  return parseApplications(await res.json())
}`,
  },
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
    { t: 'h', text: 'Talk about it' },
    { t: 'p', text: 'Prepare a two-minute answer to "tell me about this project": the problem, one thing that was hard, how you solved it, and what you would do differently. Then practise explaining any function in the repo, because an interviewer may point at one and ask.' },
    { t: 'p', text: 'This track covers a large share of what junior frontend adverts ask for in JavaScript. Most also ask for HTML, CSS, Git and React, so take those tracks next if you have not yet.' },
    { t: 'tip', text: 'Fill the live version with made-up companies. Your real applications stay in your own browser, and they should never be in the repo.' },
  ],
  exercise: {
    task: 'Finish the project: write the main browser test, get the checks green, publish it, write the README and add two features of your own. Then ask one person to use it while you watch in silence, and fix the first thing that confuses them.',
    hint: 'If the tests pass on your computer but fail on GitHub, open the failed run and read the first red step. A missing npx playwright install is the usual cause.',
    solution: `// ──── e2e/tracker.spec.ts ────
import { expect, test } from '@playwright/test'

test('add, find, edit and delete an application with the keyboard', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveText('Showing 4 of 4 applications')

  // add
  await page.getByRole('button', { name: 'Add application' }).press('Enter')
  await page.getByLabel('Company', { exact: true }).fill('Acme <b>Ltd</b>')
  await page.getByLabel('Company', { exact: true }).press('Enter')
  await expect(page.getByText('Enter the job title.')).toBeVisible()
  await expect(page.getByLabel('Job title')).toBeFocused()
  await page.getByLabel('Job title').fill('Frontend Developer')
  await page.getByLabel('Job title').press('Enter')
  await expect(page.getByText('Acme <b>Ltd</b>')).toBeVisible()

  // find: the search is in the URL and survives a reload
  await page.getByLabel('Search').fill('acme')
  await expect(page.getByRole('status')).toHaveText('Showing 1 of 5 applications')
  await page.reload()
  await expect(page.getByLabel('Search')).toHaveValue('acme')
  await expect(page.getByRole('listitem')).toHaveCount(1)

  // edit
  const edit = page.getByRole('button', { name: 'Edit Frontend Developer at Acme' })
  await edit.press('Enter')
  await page.getByLabel('Status', { exact: true }).last().selectOption('interview')
  await page.getByRole('button', { name: 'Save' }).press('Enter')
  await expect(page.getByRole('listitem')).toContainText('Interview')
  await expect(edit).toBeFocused()

  // delete
  page.on('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Delete Frontend Developer at Acme' }).press('Enter')
  await expect(page.getByRole('status')).toHaveText('No applications match your filters.')
})

test('shows an error and recovers when loading fails', async ({ page }) => {
  await page.route('**/applications.json', (route) => route.fulfill({ status: 500 }))
  await page.goto('/')
  await expect(page.getByRole('status')).toContainText('Could not load applications.')

  await page.unroute('**/applications.json')
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(4)
})

// ──── .github/workflows/ci.yml ────
name: CI
on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e`,
  },
}
