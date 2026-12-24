import { useEffect, useRef, useState } from 'react'
import { trackClasses } from '../lib/colors.js'
import { passMark } from '../lib/progress.js'

// In the data the first answer is always the correct one, so shuffle for display.
function shuffle(items) {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

const shuffleAll = (questions) => questions.map(q => shuffle(q.a))

// `text in backticks` renders as inline code
function Rich({ text }) {
  return text.split('`').map((part, i) => i % 2
    ? <code key={i} className="rounded bg-panel2 px-1.5 py-0.5 font-mono text-[0.85em]">{part}</code>
    : part)
}

export default function Quiz({ questions, color, best, isDone, onResult }) {
  const [options, setOptions] = useState(() => shuffleAll(questions))
  const [picked, setPicked] = useState({})
  const [score, setScore] = useState(null)
  const resultRef = useRef(null)
  const tc = trackClasses[color]

  const checked = score !== null
  const need = passMark(questions.length)
  const passed = checked && score >= need
  const answered = Object.keys(picked).length

  useEffect(() => { if (checked) resultRef.current?.focus() }, [checked])

  const check = (e) => {
    e.preventDefault()
    const right = questions.filter((q, i) => picked[i] === q.a[0]).length
    setScore(right)
    onResult(right)
  }

  const retry = () => {
    setOptions(shuffleAll(questions))
    setPicked({})
    setScore(null)
  }

  return (
    <form onSubmit={check} className={`mt-10 rounded-xl border ${tc.border} ${tc.bg} p-6`}>
      <h2 className={`font-mono text-xs font-bold uppercase tracking-widest ${tc.text}`}>🧠 Quick quiz</h2>
      <p className="mt-3 leading-relaxed">
        {isDone
          ? <>You've completed this lesson{best !== undefined && <> · best score {best}/{questions.length}</>}. Retake the quiz any time to practise.</>
          : <>Get {need} of {questions.length} right to complete this lesson and earn 25 XP. You can retry as often as you like.</>}
      </p>

      {questions.map((q, qi) => {
        const right = picked[qi] === q.a[0]
        return (
          <fieldset key={qi} className="mt-6 min-w-0">
            <legend className="font-semibold leading-relaxed">{qi + 1}. <Rich text={q.q} /></legend>
            <div className="mt-3 space-y-2">
              {options[qi].map(option => {
                const chosen = picked[qi] === option
                // only give the answer away once the quiz is passed
                const mark = !checked ? null
                  : option === q.a[0] && (chosen || passed) ? '✓'
                  : chosen ? '✗' : null
                return (
                  <label key={option}
                    className={`flex items-start gap-3 rounded-lg border bg-panel px-4 py-3 text-sm leading-relaxed transition has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${chosen || mark ? 'border-paper/60' : 'border-line'} ${checked ? '' : 'cursor-pointer hover:bg-panel2'}`}>
                    <input type="radio" name={`quiz-${qi}`} checked={chosen} disabled={checked}
                      onChange={() => setPicked(p => ({ ...p, [qi]: option }))}
                      className="mt-1 shrink-0 accent-accent" />
                    <span className="min-w-0 flex-1 break-words"><Rich text={option} /></span>
                    {mark && (
                      <span className="shrink-0 font-mono text-xs font-bold">
                        {mark} {mark === '✓' ? 'correct' : 'not quite'}
                      </span>
                    )}
                  </label>
                )
              })}
            </div>
            {checked && (right || passed) && (
              <p className="mt-3 text-sm leading-relaxed text-paper/90">💡 <Rich text={q.why} /></p>
            )}
          </fieldset>
        )
      })}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        {checked ? (
          <>
            <p ref={resultRef} tabIndex={-1} className="font-display font-semibold outline-none">
              {score}/{questions.length} right. {passed
                ? (score === questions.length ? 'Perfect score!' : 'You passed!')
                : `You need ${need}. Look back at the lesson, then try again.`}
            </p>
            <button type="button" onClick={retry} className="rounded-lg border border-line bg-panel px-4 py-2 font-mono text-xs transition hover:bg-panel2">
              {passed ? 'retake quiz' : 'try again'}
            </button>
          </>
        ) : (
          <>
            <button type="submit" disabled={answered < questions.length}
              className={`rounded-lg px-5 py-2.5 font-display font-semibold text-ink transition hover:scale-105 disabled:opacity-40 disabled:hover:scale-100 ${tc.bar}`}>
              Check answers
            </button>
            <span className="font-mono text-xs">{answered}/{questions.length} answered</span>
          </>
        )}
      </div>
    </form>
  )
}
