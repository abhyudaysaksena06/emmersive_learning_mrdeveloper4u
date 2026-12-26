import type { Application } from './types'
import { parseApplications } from './validate'

export async function fetchApplications(signal: AbortSignal): Promise<Application[]> {
  const res = await fetch(`${import.meta.env.BASE_URL}applications.json`, { signal })
  if (!res.ok) throw new Error(`The server answered with ${res.status}`)
  return parseApplications(await res.json())
}
