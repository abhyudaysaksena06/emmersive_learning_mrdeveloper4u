// Who is signed in, and when their progress is synced.
import { useSyncExternalStore } from 'react'
import { getSupabase, hasSession } from './supabase.js'
import { clearLocalCopy, syncAccount } from './sync.js'

const SAVE_DELAY = 1500
const PAID = 'immersive-paid' // id of the learner last seen with full access, so it also works offline

const savedPaid = () => { try { return localStorage.getItem(PAID) } catch { return null } }

// sync: 'idle' | 'saving' | 'saved' | 'error'
// paid: whether the learner has full access; null until we know
let state = { ready: !hasSession(), user: null, sync: 'idle', recovering: false, paid: hasSession() ? (savedPaid() ? true : null) : false }
const listeners = new Set()
const set = (patch) => { state = { ...state, ...patch }; listeners.forEach(l => l()) }

export const useAccount = () => useSyncExternalStore(
  (l) => { listeners.add(l); return () => listeners.delete(l) },
  () => state,
)

let timer
let running = null
let again = false

export function syncNow() {
  clearTimeout(timer)
  timer = undefined
  if (!state.user) return Promise.resolve(false)
  if (running) { again = true; return running }
  const userId = state.user.id
  set({ sync: 'saving' })
  running = (async () => {
    let ok = true
    try {
      const supabase = await getSupabase()
      do {
        again = false
        await syncAccount(supabase, userId)
      } while (again && state.user?.id === userId)
    } catch (e) {
      console.warn('Could not sync progress', e)
      ok = false
    }
    running = null
    if (state.user?.id === userId) set({ sync: ok ? 'saved' : 'error' })
    return ok
  })()
  return running
}

function onLocalChange() {
  if (!state.user) return
  clearTimeout(timer)
  timer = setTimeout(syncNow, SAVE_DELAY)
}

export async function loadPaid() {
  const userId = state.user.id
  try {
    const { data, error } = await (await getSupabase()).from('purchases').select('id').eq('status', 'paid').limit(1)
    if (error) throw error
    if (state.user?.id !== userId) return
    if (data.length) localStorage.setItem(PAID, userId)
    else localStorage.removeItem(PAID)
    set({ paid: data.length > 0 })
  } catch (e) {
    console.warn('Could not check the plan', e)
    if (state.user?.id === userId) set({ paid: savedPaid() === userId })
  }
}

let connecting
// Connects to the account service. Safe to call more than once.
export function connect() {
  connecting ??= getSupabase().then((supabase) => {
    supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user ?? null
      const changed = user?.id !== state.user?.id
      // known at once for a learner we saw paying before; loadPaid confirms it
      const paid = !user ? false : !changed ? state.paid : savedPaid() === user.id ? true : null
      set({ ready: true, user, paid, ...(event === 'PASSWORD_RECOVERY' && { recovering: true }), ...(!user && { sync: 'idle', recovering: false }) })
      // Supabase holds a lock while this callback runs, so sync after it returns.
      if (user && changed) setTimeout(() => { syncNow(); loadPaid() })
    })
    return supabase
  }).catch((e) => { connecting = undefined; set({ ready: true, paid: state.paid ?? false }); throw e })
  return connecting
}

let started = false
export function startAccount() {
  if (started) return
  started = true
  window.addEventListener('progress-change', onLocalChange)
  window.addEventListener('draft-change', onLocalChange)
  window.addEventListener('online', () => syncNow())
  document.addEventListener('visibilitychange', () => {
    // coming back: fetch what other devices saved; leaving: save what is waiting
    if (document.visibilityState === 'visible' || timer) syncNow()
  })
  if (hasSession()) connect().catch(() => { /* offline: the next page load tries again */ })
}

// Every action below resolves to an error message, or null when it worked.
const MESSAGES = {
  invalid_credentials: 'That email and password do not match an account.',
  email_not_confirmed: 'Confirm your email first. The link is in the message we sent you.',
  user_already_exists: 'There is already an account with that email. Sign in instead.',
  weak_password: 'That password is too easy to guess. Try a longer one.',
  same_password: 'That is already your password. Choose a new one.',
  email_address_invalid: 'That email address does not look right.',
  email_address_not_authorized: 'We cannot send email to that address yet. Please try again later.',
  over_email_send_rate_limit: 'Too many emails were sent just now. Wait a while, then try again.',
  over_request_rate_limit: 'Too many tries. Wait a few minutes, then try again.',
}
const FALLBACK = 'Something went wrong. Check your connection and try again.'

async function attempt(action) {
  try {
    const { error } = await action(await connect())
    if (error) console.warn('Account action failed', error)
    return error ? MESSAGES[error.code] ?? FALLBACK : null
  } catch (e) {
    console.warn('Account action failed', e)
    return FALLBACK
  }
}

const returnTo = () => `${window.location.origin}/account`

export const signIn = (email, password) =>
  attempt(s => s.auth.signInWithPassword({ email, password }))
export const signUp = (email, password) =>
  attempt(s => s.auth.signUp({ email, password, options: { emailRedirectTo: returnTo() } }))
export const signInWith = (provider) =>
  attempt(s => s.auth.signInWithOAuth({ provider, options: { redirectTo: returnTo() } }))
export const sendReset = (email) =>
  attempt(s => s.auth.resetPasswordForEmail(email, { redirectTo: returnTo() }))
export const changePassword = async (password) => {
  const message = await attempt(s => s.auth.updateUser({ password }))
  if (!message) set({ recovering: false })
  return message
}

// Saves first, then leaves this browser empty for whoever uses it next.
export async function signOut() {
  if (!await syncNow()) return 'Your latest progress is not saved yet, so you are still signed in. Check your connection and try again.'
  const message = await attempt(s => s.auth.signOut({ scope: 'local' }))
  if (!message) clearLocalCopy()
  return message
}

export async function deleteAccount() {
  clearTimeout(timer)
  if (running) await running
  const message = await attempt(s => s.rpc('delete_my_account'))
  if (message) return message
  await attempt(s => s.auth.signOut({ scope: 'local' }))
  clearLocalCopy()
  return null
}
