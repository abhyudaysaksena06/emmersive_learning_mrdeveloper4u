import { describe, expect, it } from 'vitest'
import { filtersFromUrl, filtersToUrl } from './filters'
import type { Draft } from './types'
import { isRealDate, isSafeLink, parseApplications, validateDraft } from './validate'

const good: Draft = {
  company: 'Acme', role: 'Developer', status: 'applied',
  appliedOn: '2026-01-31', link: 'https://example.com', notes: '',
}

describe('validateDraft', () => {
  it('accepts a complete application', () => {
    expect(validateDraft(good)).toEqual({})
  })

  it('names each field that is wrong', () => {
    const errors = validateDraft({ ...good, company: '  ', role: '', appliedOn: '', link: 'acme' })
    expect(Object.keys(errors)).toEqual(['company', 'role', 'appliedOn', 'link'])
  })
})

it('rejects days that do not exist', () => {
  expect(isRealDate('2026-02-28')).toBe(true)
  expect(isRealDate('2026-02-31')).toBe(false)
  expect(isRealDate('yesterday')).toBe(false)
})

it('only allows web links', () => {
  expect(isSafeLink('')).toBe(true)
  expect(isSafeLink('https://example.com')).toBe(true)
  expect(isSafeLink('javascript:alert(1)')).toBe(false)
})

describe('parseApplications', () => {
  it('drops broken items and keeps good ones', () => {
    const item = { ...good, id: '1' }
    expect(parseApplications([item, null, { ...item, status: 'ghosted' }])).toEqual([item])
  })

  it('throws when the data is not a list', () => {
    expect(() => parseApplications({ error: 'nope' })).toThrow('Expected a list')
  })
})

describe('filters in the URL', () => {
  it('survives a round trip', () => {
    const filters = { search: 'c++ & co', status: 'offer', sort: 'company' } as const
    expect(filtersFromUrl(filtersToUrl(filters))).toEqual(filters)
  })

  it('leaves defaults out and ignores unknown values', () => {
    expect(filtersToUrl({ search: '', status: 'all', sort: 'newest' })).toBe('')
    expect(filtersFromUrl('?status=ghosted&sort=size')).toEqual({ search: '', status: 'all', sort: 'newest' })
  })
})
