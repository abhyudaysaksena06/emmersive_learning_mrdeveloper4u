import { useCallback, useEffect, useState } from 'react'
import { RepoStateViz, Terminal } from './GitTerminal.jsx'
import { STEP_XP } from '../lib/progress.js'

const storeKey = (lessonKey) => `exercise-${lessonKey}`
const loadRepo = (lessonKey, ex) => {
  try {
    const { repo } = JSON.parse(localStorage.getItem(storeKey(lessonKey)))
    if (repo?.version === 3) return repo
  } catch { /* nothing saved */ }
  return ex.sim()
}
const passes = (test, repo) => { try { return !!test.check(repo) } catch { return false } }

// Terminal and automatic checks for a lesson exercise that has `sim`, a
// function that builds its starting repository.
export default function GitExercise({ ex, lessonKey, isPassed, onPass }) {
  const [repo, setRepo] = useState(() => loadRepo(lessonKey, ex))
  const [round, setRound] = useState(0) // a reset also clears the terminal
  const results = ex.tests.map(t => passes(t, repo))
  const passedNow = results.every(Boolean)

  const change = useCallback((next) => {
    setRepo(next)
    // savedAt lets account sync tell which device has the newer copy
    localStorage.setItem(storeKey(lessonKey), JSON.stringify({ repo: next, savedAt: Date.now() }))
    window.dispatchEvent(new Event('draft-change'))
    if (ex.tests.every(t => passes(t, next))) onPass()
  }, [ex, lessonKey, onPass])

  // a newer draft arrived from the learner's account
  useEffect(() => {
    const onSynced = () => setRepo(loadRepo(lessonKey, ex))
    window.addEventListener('drafts-synced', onSynced)
    return () => window.removeEventListener('drafts-synced', onSynced)
  }, [lessonKey, ex])

  return (
    <div className="mt-5">
      <div className="grid overflow-hidden rounded-lg border border-[#3a2f27] xl:h-[30rem] xl:grid-cols-[3fr_2fr]">
        <div className="h-96 min-w-0 xl:h-auto xl:min-h-0">
          <Terminal key={round} repo={repo} onRepo={change} autoFocus={false}
            intro={'This is a safe copy: nothing here touches your computer.\nType "help" for commands. You can edit a file with nano, or by clicking it in the x-ray.'} />
        </div>
        <div className="max-h-96 min-w-0 overflow-y-auto border-t border-[#3a2f27] bg-panel xl:max-h-none xl:min-h-0 xl:border-l xl:border-t-0">
          <RepoStateViz repo={repo} onRepo={change} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <span role="status" className="font-display font-semibold">
          {passedNow ? '✓ all checks passed!'
            : isPassed ? `✓ passed · ${STEP_XP} XP earned` : `Pass every check to earn ${STEP_XP} XP`}
        </span>
        <button type="button" onClick={() => { change(ex.sim()); setRound(n => n + 1) }}
          className="rounded-lg border border-line bg-panel px-4 py-2 font-mono text-xs transition hover:bg-panel2">
          ↺ start over
        </button>
      </div>

      <ul className="mt-4 space-y-1">
        {ex.tests.map((t, i) => (
          <li key={t.id} className="font-mono text-xs">{results[i] ? '✓' : '○'} {t.label}</li>
        ))}
      </ul>
      <p className="mt-3 font-mono text-[11px] text-fog">checks run after every command</p>
    </div>
  )
}
