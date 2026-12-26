// Asks the AI tutor (supabase/functions/tutor) for a hint.
import { getSupabase } from './supabase.js'

const MESSAGES = {
  too_long: 'Your code is too long for the AI tutor to read.',
  daily: 'You have used all your AI hints for now. More unlock within 24 hours.',
}
const FALLBACK = 'The AI tutor is not available right now.'

// work: { task, files: [{ name, code }], checks: [{ label, pass }], logs, earlier }
// Resolves to { hint, left } or { error: message }.
export async function askTutor(work) {
  try {
    const supabase = await getSupabase()
    const { data, error } = await supabase.functions.invoke('tutor', { body: work })
    if (!error && data?.hint) return data
    const reason = await error?.context?.json?.().catch(() => null)
    console.warn('No hint from the tutor', reason ?? error)
    return { error: MESSAGES[reason?.error] ?? FALLBACK }
  } catch (e) {
    console.warn('No hint from the tutor', e)
    return { error: FALLBACK }
  }
}

// The hint that needs no AI: where to look first, then the one written for the task.
export function writtenHint(written, checks) {
  const next = checks.find(c => c.pass !== true)
  return [next && `Start with this check: “${next.label}”.`, written ?? 'Which part of your code should make it pass?']
    .filter(Boolean).join(' ')
}
