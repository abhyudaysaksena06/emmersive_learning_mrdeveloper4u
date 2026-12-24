import { STATUSES, type Application, type Draft, type Status } from './types'

export function isStatus(value: unknown): value is Status {
  return STATUSES.some((status) => status === value)
}

// "2026-02-31" matches the pattern but is not a real day, so check both.
export function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

export function isSafeLink(value: string): boolean {
  if (value === '') return true
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

function isApplication(value: unknown): value is Application {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'string' &&
    typeof item.company === 'string' &&
    typeof item.role === 'string' &&
    isStatus(item.status) &&
    typeof item.appliedOn === 'string' && isRealDate(item.appliedOn) &&
    typeof item.link === 'string' && isSafeLink(item.link) &&
    typeof item.notes === 'string'
  )
}

// Data from an API or from storage is unknown until it has been checked.
export function parseApplications(data: unknown): Application[] {
  if (!Array.isArray(data)) throw new Error('Expected a list of applications')
  return data.filter(isApplication)
}

export type Errors = Partial<Record<keyof Draft, string>>

export function validateDraft(draft: Draft): Errors {
  const errors: Errors = {}
  if (!draft.company.trim()) errors.company = 'Enter the company name.'
  if (!draft.role.trim()) errors.role = 'Enter the job title.'
  if (!isRealDate(draft.appliedOn)) errors.appliedOn = 'Enter the date you applied.'
  if (!isSafeLink(draft.link)) errors.link = 'Enter a full link starting with https://'
  return errors
}
