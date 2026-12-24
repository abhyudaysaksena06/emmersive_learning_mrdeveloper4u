import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../lib/account.js'
import { askTutor } from '../lib/tutor.js'

// The tutor puts names in backticks; everything else is plain text.
const withCode = (hint) => hint.split('`').map((part, i) =>
  i % 2 ? <code key={i} className="rounded bg-panel2 px-1 font-mono text-[0.9em]">{part}</code> : part)

// Hints on the learner's own code. Give it a key per task, so hints from one
// task don't carry over to the next.
// getWork returns { task, files, checks, logs } as they are when asked.
export default function TutorHint({ getWork, passed }) {
  const { ready, user } = useAccount()
  const [hints, setHints] = useState([])
  const [left, setLeft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const ask = async () => {
    setBusy(true)
    setError(null)
    const answer = await askTutor({ ...getWork(), earlier: hints.slice(-3) })
    if (!mounted.current) return
    setBusy(false)
    if (answer.error) return setError(answer.error)
    setHints(h => [...h, answer.hint])
    setLeft(answer.left)
  }

  if (!ready || (passed && !hints.length)) return null

  return (
    <div className="mt-4 rounded-lg border border-line bg-panel p-3 text-[13px] leading-relaxed">
      <div role="status">
        {hints.map((hint, i) => (
          <p key={i} className="mb-3 break-words"><strong>Hint {i + 1}.</strong> {withCode(hint)}</p>
        ))}
        {error && <p className="mb-3 font-semibold">✗ {error}</p>}
      </div>
      {!passed && (user ? (
        <>
          <button type="button" disabled={busy} onClick={ask}
            className="rounded-lg border border-line bg-panel px-4 py-2 font-mono text-xs transition hover:bg-panel2 disabled:opacity-40">
            {busy ? 'reading your code…' : hints.length ? 'give me a bigger hint' : 'ask the AI tutor for a hint'}
          </button>
          <p className="mt-2 text-xs">
            {left !== null && <>{left} AI {left === 1 ? 'hint' : 'hints'} left today. </>}
            Your code for this task is sent to Anthropic's Claude AI. Hints can be wrong.
          </p>
        </>
      ) : (
        <p>Stuck? <Link to="/account" className="font-semibold underline">Sign in</Link> to get AI hints on your own code.</p>
      ))}
    </div>
  )
}
