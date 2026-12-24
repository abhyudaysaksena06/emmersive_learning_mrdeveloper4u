import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { trackClasses } from '../lib/colors.js'
import { LESSON_XP, nextReviewDate, passMark } from '../lib/progress.js'
import { formatDay } from '../lib/review.js'
import { shuffleAnswers } from '../lib/shuffle.js'
import QuestionList from './QuestionList.jsx'

export default function Quiz({ questions, color, best, isDone, onResult }) {
  const [options, setOptions] = useState(() => shuffleAnswers(questions))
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
    const missed = questions.filter((q, i) => picked[i] !== q.a[0])
    setScore(questions.length - missed.length)
    onResult(missed)
  }

  const retry = () => {
    setOptions(shuffleAnswers(questions))
    setPicked({})
    setScore(null)
  }

  return (
    <form onSubmit={check} className={`mt-10 rounded-xl border ${tc.border} ${tc.bg} p-6`}>
      <h2 className={`font-mono text-xs font-bold uppercase tracking-widest ${tc.text}`}>🧠 Quick quiz</h2>
      <p className="mt-3 leading-relaxed">
        {isDone
          ? <>You've completed this lesson{best !== undefined && <> · best score {best}/{questions.length}</>}. Retake the quiz any time to practise.</>
          : <>Get {need} of {questions.length} right to complete this lesson and earn {LESSON_XP} XP. You can retry as often as you like.</>}
      </p>

      {/* only give the missed answers away once the quiz is passed */}
      <QuestionList questions={questions} options={options} picked={picked} checked={checked} reveal={passed}
        onPick={(qi, option) => setPicked(p => ({ ...p, [qi]: option }))} />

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
      {checked && score < questions.length && (
        <p className="mt-3 text-sm leading-relaxed">
          {questions.length - score === 1 ? 'The question' : 'The questions'} you missed will come back
          in <Link to="/review" className="text-accent underline">Review</Link> on {formatDay(nextReviewDate())}.
        </p>
      )}
    </form>
  )
}
