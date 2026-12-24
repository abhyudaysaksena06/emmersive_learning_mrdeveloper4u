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
  | { kind: 'ready' }
