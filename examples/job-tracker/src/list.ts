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
    .filter((item) => `${item.company} ${item.role}`.toLowerCase().includes(search))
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
