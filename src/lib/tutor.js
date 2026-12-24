// Asks the AI tutor (supabase/functions/tutor) for a hint.
import { getSupabase } from './supabase.js'

const MESSAGES = {
  off: 'The AI tutor is not switched on yet. Please check back soon.',
  too_long: 'Your code is too long for the tutor to read. Remove what this task does not need, then try again.',
  daily: 'You have used all your AI hints for now. More unlock within 24 hours.',
  monthly: 'The AI tutor has reached its limit for this month. It is back on the 1st.',
  no_hint: 'The tutor could not find a hint that keeps the answer secret. Change your code a little, then ask again.',
}
const FALLBACK = 'The tutor did not answer. Check your connection and try again.'

// work: { task, files: [{ name, code }], checks: [{ label, pass }], logs, earlier }
// Resolves to { hint, left } or { error: message }.
export async function askTutor(work) {
  try {
    const supabase = await getSupabase()
    const { data, error } = await supabase.functions.invoke('tutor', { body: work })
    if (!error) return data
    const reason = await error.context?.json?.().catch(() => null)
    console.warn('No hint from the tutor', reason ?? error)
    return { error: MESSAGES[reason?.error] ?? FALLBACK }
  } catch (e) {
    console.warn('No hint from the tutor', e)
    return { error: FALLBACK }
  }
}
