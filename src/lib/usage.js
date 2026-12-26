// Anonymous daily totals, so we can see which lessons people leave. Each browser
// counts a thing once and sends nothing about who is counting.
import { API_URL, KEY } from './supabase.js'

const COUNTED = 'immersive-counted'

export function countOnce(event, item) {
  if (!import.meta.env.PROD || navigator.globalPrivacyControl) return
  try {
    const counted = JSON.parse(localStorage.getItem(COUNTED)) ?? []
    const mark = `${event} ${item}`
    if (counted.includes(mark)) return
    localStorage.setItem(COUNTED, JSON.stringify([...counted, mark]))
  } catch { return }
  fetch(`${API_URL}/rest/v1/rpc/count_usage`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, item }),
    keepalive: true,
  }).catch(() => { /* a missed count does not matter */ })
}
