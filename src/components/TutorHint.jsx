import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../lib/account.js'
import { askTutor, writtenHint } from '../lib/tutor.js'

const button = 'rounded-lg border border-line bg-panel px-4 py-2 font-mono text-xs transition hover:bg-panel2 disabled:opacity-40'

// The tutor puts names in backticks; everything else is plain text.
const withCode = (hint) => hint.split('`').map((part, i) =>
  i % 2 ? <code key={i} className="rounded bg-panel2 px-1 font-mono text-[0.9em]">{part}</code> : part)

// AI hints on the learner's own code, with the task's written hint as the
// backup whenever the AI can't answer. Give it a key per task, so hints from
// one task don't carry over to the next.
// getWork returns { task, files, checks, logs } as they are when asked.
// offerWritten lets guests open the written hint here; lessons have their own button for it.
export default function TutorHint({ getWork, passed, written, offerWritten }) {
  const { ready, user } = useAccount()
  const [hints, setHints] = useState([])
  const [usedWritten, setUsedWritten] = useState(false)
  const [left, setLeft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState(null)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const showWritten = () => {
    setUsedWritten(true)
    setHints(h => [...h, writtenHint(written, getWork().checks)])
  }

  const ask = async () => {
    setBusy(true)
    setNote(null)
    const answer = await askTutor({ ...getWork(), earlier: hints.slice(-3) })
    if (!mounted.current) return
    setBusy(false)
    if (answer.hint) {
      setHints(h => [...h, answer.hint])
      setLeft(answer.left)
      return
    }
    setNote(`${answer.error} ${usedWritten ? 'Try the hints above, or ask again later.' : 'Here is a ready-made hint for this task instead.'}`)
    if (!usedWritten) showWritten()
  }

  if (!ready || (passed && !hints.length)) return null

  return (
    <div className="mt-4 rounded-lg border border-line bg-panel p-3 text-[13px] leading-relaxed">
      <div role="status">
        {hints.map((hint, i) => (
          <p key={i} className="mb-3 break-words"><strong>Hint {i + 1}.</strong> {withCode(hint)}</p>
        ))}
        {note && <p className="mb-3">{note}</p>}
      </div>
      {!passed && (user ? (
        <>
          <button type="button" disabled={busy} onClick={ask} className={button}>
            {busy ? 'reading your code…' : hints.length ? 'give me a bigger hint' : 'ask the AI tutor for a hint'}
          </button>
          <p className="mt-2 text-xs">
            {left !== null && <>{left} AI {left === 1 ? 'hint' : 'hints'} left today. </>}
            Your code for this task is sent to Groq, the company that runs the AI. Hints can be wrong.
          </p>
        </>
      ) : (
        <>
          {offerWritten && !usedWritten && (
            <button type="button" onClick={showWritten} className={`mb-3 ${button}`}>show a hint</button>
          )}
          <p>{!hints.length && 'Stuck? '}<Link to="/account" className="font-semibold underline">Sign in</Link> to get AI hints on your own code.</p>
        </>
      ))}
    </div>
  )
}
