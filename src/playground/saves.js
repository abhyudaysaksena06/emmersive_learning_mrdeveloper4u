// The learner's code for each mission, challenge and project, kept in localStorage under
// "playground-<id>". Account sync copies these keys, and savedAt tells it which is newer.
//   { files, step, repo, helped, name, savedAt }
//   helped  { "<step key>": true } for steps whose solution was opened before they passed
//   deleted true for a project the learner removed; sync would bring a missing key back
import { initialRepo, upgradeRepo } from './gitEngine.js'

const PREFIX = 'playground-'
const read = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
}

const startingRepo = (item) => structuredClone((typeof item.repo === 'function' ? item.repo() : item.repo) ?? initialRepo())
export const freshState = (item) => ({ files: { ...item.files }, step: 0, repo: startingRepo(item), helped: {} })

export function loadState(item) {
  const saved = read(PREFIX + item.id)
  if (!saved || saved.deleted || !(saved.files || saved.repo)) return freshState(item)
  return {
    helped: {}, ...saved,
    files: saved.files ?? {},
    // a mission can lose steps between visits
    step: Math.min(saved.step ?? 0, Math.max(0, item.steps.length - 1)),
    repo: saved.repo ? upgradeRepo(saved.repo) : startingRepo(item),
  }
}

export function saveState(id, state) {
  localStorage.setItem(PREFIX + id, JSON.stringify({ ...state, savedAt: Date.now() }))
  window.dispatchEvent(new Event('draft-change'))
}

export const deleteProject = (id) => saveState(id, { deleted: true })

const readAll = () => Object.keys(localStorage)
  .filter(k => k.startsWith(PREFIX))
  .map(k => ({ id: k.slice(PREFIX.length), ...read(k) }))
  .filter(s => s.savedAt && !s.deleted)
  .sort((a, b) => b.savedAt - a.savedAt)

// → [{ id, savedAt, … }], the most recent first
export const recentSaves = readAll
export const savedProjects = () => readAll().filter(s => s.id.startsWith('free-'))
