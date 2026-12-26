// Copies progress and code drafts between this browser and the learner's
// account. localStorage stays the working copy, so the site works offline and
// for guests; each sync merges it with the account and saves the result to both.
import { forgetPlace } from './next.js'
import { loadProgress, mergeProgress, replaceProgress } from './progress.js'

const OWNER = 'immersive-owner' // whose progress this browser holds; unset for a guest
const PROGRESS = 'progress'
// code saved by the playground and by lesson exercises, as { savedAt, … }
const DRAFT_KEY = /^(playground-[a-z0-9-]{1,80}|exercise-[a-z0-9-]{1,40}\/[a-z0-9-]{1,80})$/
const MAX_BYTES = 400_000 // the database refuses anything much larger

function readJson(key) {
  try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
}

// The database does not keep the order of object keys, so ignore it here.
function stable(value) {
  if (Array.isArray(value)) return value.map(stable)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(k => [k, stable(value[k])]))
  }
  return value
}
const same = (a, b) => JSON.stringify(stable(a)) === JSON.stringify(stable(b))

const localDrafts = () => Object.fromEntries(
  Object.keys(localStorage).filter(k => DRAFT_KEY.test(k)).map(k => [k, readJson(k)]).filter(([, v]) => v))

export function clearLocalCopy() {
  Object.keys(localStorage).filter(k => DRAFT_KEY.test(k)).forEach(k => localStorage.removeItem(k))
  localStorage.removeItem(OWNER)
  forgetPlace()
  replaceProgress(mergeProgress({}, {}))
  window.dispatchEvent(new Event('drafts-synced'))
}

// The newer copy of a draft wins. Work done as a guest is the exception: in a
// playground mission, whichever copy got further wins first.
function pickDraft(local, remote, wasGuest) {
  if (!local || !remote) return local ?? remote
  if (wasGuest && local.step !== remote.step) return (local.step ?? 0) > (remote.step ?? 0) ? local : remote
  return (local.savedAt ?? 0) > (remote.savedAt ?? 0) ? local : remote
}

export async function syncAccount(supabase, userId) {
  const { data: rows, error } = await supabase.from('user_saves').select('key,data').eq('user_id', userId)
  if (error) throw error

  // From here to the upload nothing awaits, so no edit can slip in between.
  const owner = localStorage.getItem(OWNER)
  if (owner && owner !== userId) clearLocalCopy() // someone else's progress; theirs is in their account
  localStorage.setItem(OWNER, userId)

  const remote = Object.fromEntries(rows.map(r => [r.key, r.data]))
  const uploads = []

  const local = loadProgress()
  const progress = mergeProgress(local, remote[PROGRESS] ?? {})
  if (!same(progress, mergeProgress(local, {}))) replaceProgress(progress)
  if (!same(progress, remote[PROGRESS])) uploads.push([PROGRESS, progress])

  const drafts = localDrafts()
  const keys = new Set([...Object.keys(drafts), ...Object.keys(remote).filter(k => DRAFT_KEY.test(k))])
  let pulled = false
  for (const key of keys) {
    const best = pickDraft(drafts[key], remote[key], !owner)
    if (!same(best, drafts[key])) { localStorage.setItem(key, JSON.stringify(best)); pulled = true }
    if (!same(best, remote[key])) uploads.push([key, best])
  }
  if (pulled) window.dispatchEvent(new Event('drafts-synced'))

  const rowsToSave = uploads
    .filter(([, data]) => new Blob([JSON.stringify(data)]).size < MAX_BYTES)
    .map(([key, data]) => ({ user_id: userId, key, data, updated_at: new Date().toISOString() }))
  if (rowsToSave.length) {
    const { error: saveError } = await supabase.from('user_saves').upsert(rowsToSave)
    if (saveError) throw saveError
  }
}
