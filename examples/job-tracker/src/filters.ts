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
  return params.size > 0 ? `?${params}` : ''
}
