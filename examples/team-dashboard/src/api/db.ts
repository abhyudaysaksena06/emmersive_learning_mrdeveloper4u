// Stands in for a server: answers after a moment, can fail, and keeps the data in this browser.
// To use a real one, give these five functions a fetch call each. Nothing else has to change.
import { toISODate } from '../lib/tasks'
import type { Member, Task, TaskInput } from '../types'

const KEY = 'team-dashboard'
const DELAY = Number(import.meta.env.VITE_API_DELAY ?? 400)

const members: Member[] = [
  { id: 'ada', name: 'Ada Obi' },
  { id: 'kim', name: 'Kim Lund' },
  { id: 'sam', name: 'Sam Rao' },
]

async function respond<T>(work: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, DELAY))
  if (localStorage.getItem(`${KEY}-offline`)) throw new Error('The server did not answer.')
  return work()
}

function read(): Task[] {
  const saved = localStorage.getItem(KEY)
  return saved ? JSON.parse(saved) : sampleTasks()
}

function write(tasks: Task[]) {
  localStorage.setItem(KEY, JSON.stringify(tasks))
}

export const db = {
  getMembers: () => respond(() => members),
  getTasks: () => respond(read),

  createTask: (input: TaskInput) =>
    respond(() => {
      const task = { ...input, id: crypto.randomUUID() }
      write([...read(), task])
      return task
    }),

  updateTask: (id: string, changes: Partial<TaskInput>) =>
    respond(() => {
      const tasks = read()
      if (!tasks.some((t) => t.id === id)) throw new Error('This task no longer exists.')
      write(tasks.map((t) => (t.id === id ? { ...t, ...changes } : t)))
    }),

  deleteTask: (id: string) => respond(() => write(read().filter((t) => t.id !== id))),
}

function sampleTasks(): Task[] {
  const inDays = (days: number) => {
    const date = new Date()
    date.setDate(date.getDate() + days)
    return toISODate(date)
  }
  return [
    { id: '1', title: 'Fix login on Safari', notes: 'Only on version 18.', status: 'doing', memberId: 'ada', due: inDays(-2) },
    { id: '2', title: 'Write the release notes', notes: '', status: 'todo', memberId: 'kim', due: inDays(3) },
    { id: '3', title: 'Update the price page', notes: 'New prices start next month.', status: 'todo', memberId: 'ada', due: inDays(7) },
    { id: '4', title: 'Answer the accessibility report', notes: '', status: 'todo', memberId: '', due: inDays(-1) },
    { id: '5', title: 'Interview two customers', notes: 'Ask about the export.', status: 'doing', memberId: 'sam', due: inDays(1) },
    { id: '6', title: 'Make the images smaller', notes: '', status: 'done', memberId: 'sam', due: inDays(-5) },
    { id: '7', title: 'Plan the team day', notes: '', status: 'todo', memberId: '', due: '' },
  ]
}
