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
  button.setAttribute('aria-label', `${text} ${item.role} at ${item.company}`)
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
      el('span', { className: `badge ${item.status}` }, statusLabels[item.status]),
      ` Applied ${dateFormat.format(new Date(item.appliedOn))}`,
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
  return STATUSES.map((s) => `${statusLabels[s]}: ${counts[s]}`).join(' · ')
}

export function messageFor(state: LoadState, total: number, shown: number): string {
  switch (state.kind) {
    case 'loading':
      return 'Loading applications…'
    case 'error':
      return `Could not load applications. ${state.message}`
    case 'ready':
      if (total === 0) return 'No applications yet. Add your first one.'
      if (shown === 0) return 'No applications match your filters.'
      return `Showing ${shown} of ${total} applications`
  }
}
