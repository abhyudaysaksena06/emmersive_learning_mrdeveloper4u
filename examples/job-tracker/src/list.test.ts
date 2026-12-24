import { describe, expect, it } from 'vitest'
import { addApplication, countByStatus, removeApplication, updateApplication, visibleApplications } from './list'
import type { Application, Filters } from './types'

const make = (values: Partial<Application>): Application => ({
  id: '1', company: 'Acme', role: 'Developer', status: 'applied',
  appliedOn: '2026-01-01', link: '', notes: '', ...values,
})

const list = [
  make({ id: 'a', company: 'Zebra', appliedOn: '2026-01-05' }),
  make({ id: 'b', company: 'Acme', appliedOn: '2026-03-01', status: 'offer' }),
  make({ id: 'c', company: 'Mint', role: 'Designer', appliedOn: '2026-02-01' }),
]
const all: Filters = { search: '', status: 'all', sort: 'newest' }
const ids = (filters: Partial<Filters>) =>
  visibleApplications(list, { ...all, ...filters }).map((item) => item.id)

describe('visibleApplications', () => {
  it('puts the newest first by default', () => {
    expect(ids({})).toEqual(['b', 'c', 'a'])
  })

  it('sorts by oldest and by company', () => {
    expect(ids({ sort: 'oldest' })).toEqual(['a', 'c', 'b'])
    expect(ids({ sort: 'company' })).toEqual(['b', 'c', 'a'])
  })

  it('searches company and role, ignoring case and outer spaces', () => {
    expect(ids({ search: '  ZEB ' })).toEqual(['a'])
    expect(ids({ search: 'design' })).toEqual(['c'])
  })

  it('combines search and status', () => {
    expect(ids({ status: 'offer', search: 'acme' })).toEqual(['b'])
    expect(ids({ status: 'offer', search: 'mint' })).toEqual([])
  })

  it('does not change the original list', () => {
    ids({ sort: 'company' })
    expect(list.map((item) => item.id)).toEqual(['a', 'b', 'c'])
  })
})

describe('changing the list', () => {
  it('adds, updates and removes without touching the original', () => {
    const { id: _, ...draft } = make({ company: 'New' })
    expect(addApplication(list, draft, 'd')).toHaveLength(4)
    expect(updateApplication(list, 'a', draft)[0]).toEqual({ ...draft, id: 'a' })
    expect(removeApplication(list, 'a').map((item) => item.id)).toEqual(['b', 'c'])
    expect(list).toHaveLength(3)
  })

  it('counts every status, including the ones with none', () => {
    expect(countByStatus(list)).toEqual({ applied: 2, interview: 0, offer: 1, rejected: 0 })
  })
})
