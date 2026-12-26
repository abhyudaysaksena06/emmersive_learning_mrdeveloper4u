// The final project's app, as the lesson exercises run it. Each file is a copy from
// examples/job-tracker, and `npm test` fails when the two differ.
export const appFiles = {
  'types.ts': `export const STATUSES = ['applied', 'interview', 'offer', 'rejected'] as const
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

  'validate.ts': `import { STATUSES, type Application, type Draft, type Status } from './types'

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
}`,

  'list.ts': `import { STATUSES, type Application, type Draft, type Filters, type Status } from './types'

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
}`,

  'filters.ts': `import type { Filters } from './types'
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
}`,

  'storage.ts': `import type { Application } from './types'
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
}`,

  'api.ts': `import type { Application } from './types'
import { parseApplications } from './validate'

export async function fetchApplications(signal: AbortSignal): Promise<Application[]> {
  const res = await fetch(\`\${import.meta.env.BASE_URL}applications.json\`, { signal })
  if (!res.ok) throw new Error(\`The server answered with \${res.status}\`)
  return parseApplications(await res.json())
}`,

  'view.ts': `import { countByStatus } from './list'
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
}`,

  'main.ts': `import './style.css'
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
load()`,

  'styles.css': `:root {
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
}

export const browserTest = `import { expect, test } from '@playwright/test'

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
})`

// everything inside <body>, without the script tag
export const appHtml = `<header>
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
</dialog>`

// what the server answers
export const server = {
  '/applications.json': [
    { id: 'sample-1', company: 'Northwind Studio', role: 'Junior Frontend Developer', status: 'interview', appliedOn: '2026-11-24', link: 'https://example.com/jobs/1', notes: 'Second call with the team lead.' },
    { id: 'sample-2', company: 'Bluebird Health', role: 'Web Developer', status: 'applied', appliedOn: '2026-12-02', link: 'https://example.com/jobs/2', notes: '' },
    { id: 'sample-3', company: 'Copperline', role: 'JavaScript Developer', status: 'rejected', appliedOn: '2026-11-10', link: '', notes: 'Asked for feedback.' },
    { id: 'sample-4', company: 'Tidewater Apps', role: 'Frontend Intern', status: 'offer', appliedOn: '2026-10-28', link: 'https://example.com/jobs/4', notes: 'Reply by Friday.' }
  ],
}
