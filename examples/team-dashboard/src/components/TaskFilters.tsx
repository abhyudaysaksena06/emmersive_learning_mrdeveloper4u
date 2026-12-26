import type { Filters } from '../lib/tasks'
import { STATUS_LABELS, STATUSES, type Member } from '../types'

type Props = {
  filters: Filters
  members: Member[]
  onChange: (name: keyof Filters, value: string) => void
}

export function TaskFilters({ filters, members, onChange }: Props) {
  return (
    <search className="filters">
      <label>
        Search
        <input type="search" value={filters.search} onChange={(e) => onChange('search', e.target.value)} />
      </label>
      <label>
        Status
        <select value={filters.status} onChange={(e) => onChange('status', e.target.value)}>
          <option value="all">All</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
      </label>
      <label>
        Person
        <select value={filters.member} onChange={(e) => onChange('member', e.target.value)}>
          <option value="all">Everyone</option>
          <option value="nobody">Nobody yet</option>
          {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </label>
      <label>
        Sort by
        <select value={filters.sort} onChange={(e) => onChange('sort', e.target.value)}>
          <option value="due">Due date</option>
          <option value="title">Title</option>
        </select>
      </label>
    </search>
  )
}
