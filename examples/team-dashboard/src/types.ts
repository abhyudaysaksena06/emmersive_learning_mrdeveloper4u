export const STATUSES = ['todo', 'doing', 'done'] as const
export type Status = (typeof STATUSES)[number]

export const STATUS_LABELS: Record<Status, string> = {
  todo: 'To do',
  doing: 'In progress',
  done: 'Done',
}

export type Member = { id: string; name: string }

export type Task = {
  id: string
  title: string
  notes: string
  status: Status
  memberId: string // '' when nobody has it yet
  due: string // YYYY-MM-DD, or '' without a date
}

export type TaskInput = Omit<Task, 'id'>
