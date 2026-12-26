import type { Application } from './types'
import { parseApplications } from './validate'

const KEY = 'job-tracker-v1'

// null means "nothing usable saved", which is different from an empty list.
export function loadSaved(): Application[] | null {
  try {
    const text = localStorage.getItem(KEY)
    return text === null ? null : parseApplications(JSON.parse(text))
  } catch {
    return null
  }
}

export function save(list: Application[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
    return true
  } catch {
    return false // storage is full or blocked
  }
}
