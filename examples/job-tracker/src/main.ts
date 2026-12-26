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
  if (!element) throw new Error(`Missing element: ${selector}`)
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
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

function showErrors(errors: Partial<Record<string, string>>) {
  for (const box of editor.querySelectorAll('.error')) {
    const name = box.id.replace('-error', '')
    box.textContent = errors[name] ?? ''
    editor.querySelector(`#${name}`)?.setAttribute('aria-invalid', String(name in errors))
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
  if (id) list.querySelector<HTMLElement>(`[data-action="edit"][data-id="${CSS.escape(id)}"]`)?.focus()
})

// one listener for every card, including ones added later
list.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return
  const button = event.target.closest<HTMLButtonElement>('button[data-action]')
  const item = applications.find((a) => a.id === button?.dataset.id)
  if (!button || !item) return

  if (button.dataset.action === 'edit') openEditor(item)
  if (button.dataset.action === 'delete' && confirm(`Delete ${item.role} at ${item.company}?`)) {
    change(removeApplication(applications, item.id))
    addButton.focus()
  }
})

showFilters()
load()
