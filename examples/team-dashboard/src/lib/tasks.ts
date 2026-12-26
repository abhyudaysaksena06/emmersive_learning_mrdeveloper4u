import type { Member, Task, TaskInput } from '../types'

export type Filters = {
  search: string
  status: string // 'all' or a status
  member: string // 'all', 'nobody' or a member's id
  sort: string // 'due' or 'title'
}

export function readFilters(params: URLSearchParams): Filters {
  return {
    search: params.get('search') ?? '',
    status: params.get('status') ?? 'all',
    member: params.get('member') ?? 'all',
    sort: params.get('sort') ?? 'due',
  }
}

export function filterTasks(tasks: Task[], { search, status, member, sort }: Filters): Task[] {
  const wanted = search.trim().toLowerCase()
  const memberId = member === 'nobody' ? '' : member
  return tasks
    .filter((t) => `${t.title} ${t.notes}`.toLowerCase().includes(wanted))
    .filter((t) => status === 'all' || t.status === status)
    .filter((t) => member === 'all' || t.memberId === memberId)
    .toSorted((a, b) => (sort === 'due' && compareDue(a.due, b.due)) || a.title.localeCompare(b.title))
}

// earliest first, tasks without a date last
function compareDue(a: string, b: string): number {
  if (a === b) return 0
  if (!a) return 1
  if (!b) return -1
  return a < b ? -1 : 1
}

export function toISODate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const today = () => toISODate(new Date())

export function isOverdue(task: Task, day: string): boolean {
  return task.status !== 'done' && task.due !== '' && task.due < day
}

export function summarize(tasks: Task[], members: Member[], day: string) {
  const open = tasks.filter((t) => t.status !== 'done')
  return {
    open: open.length,
    done: tasks.length - open.length,
    overdue: open.filter((t) => isOverdue(t, day)),
    unassigned: open.filter((t) => t.memberId === '').length,
    workload: members
      .map((member) => ({ member, count: open.filter((t) => t.memberId === member.id).length }))
      .toSorted((a, b) => b.count - a.count),
  }
}

export type TaskErrors = Partial<Record<keyof TaskInput, string>>

export function validateTask(task: TaskInput): TaskErrors {
  const errors: TaskErrors = {}
  if (!task.title.trim()) errors.title = 'Enter a title.'
  else if (task.title.trim().length > 80) errors.title = 'Use 80 characters or fewer.'
  if (task.status === 'doing' && !task.memberId) errors.memberId = 'Choose who is working on it.'
  return errors
}
