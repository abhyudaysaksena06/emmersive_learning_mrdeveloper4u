// Connection to the accounts database. Both values are public by design: row
// level security in supabase/migrations decides who can read or write what.
export const API_URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://vlurpapkfpkngdycnjce.supabase.co'
export const KEY = import.meta.env.VITE_SUPABASE_KEY ?? 'sb_publishable_o56kNdAIKqZ9l3d5jsoGww_5BM4QL5F'
const SESSION = 'immersive-auth'

let client

// The library loads only when someone is signed in or opens the account page,
// so guests never download it.
export function getSupabase() {
  client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(API_URL, KEY, { auth: { storageKey: SESSION } }))
  client.catch(() => { client = undefined }) // offline: allow another try
  return client
}

export const hasSession = () => {
  try { return !!localStorage.getItem(SESSION) } catch { return false }
}

// Which sign-in buttons work depends on what is switched on in Supabase.
export async function signInProviders() {
  const res = await fetch(`${API_URL}/auth/v1/settings`, { headers: { apikey: KEY } })
  const { external } = await res.json()
  return ['github', 'google'].filter(p => external?.[p])
}
