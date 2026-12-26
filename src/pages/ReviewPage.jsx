import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import QuestionList from '../components/QuestionList.jsx'
import { Reveal } from '../components/fx.jsx'
import { nextReviewDate, recordReview } from '../lib/progress.js'
import { formatDay } from '../lib/formatDay.js'
import { reviewQueue } from '../lib/review.js'
import { shuffleAnswers } from '../lib/shuffle.js'
import { usePageTitle } from '../lib/usePage.js'

const ROUND_SIZE = 10

function ReviewRound({ questions, onNext }) {
  const [options] = useState(() => shuffleAnswers(questions))
  const [picked, setPicked] = useState({})
  const [result, setResult] = useState(null)
  const resultRef = useRef(null)

  const checked = result !== null
  const answered = Object.keys(picked).length

  useEffect(() => { if (checked) resultRef.current?.focus() }, [checked])

  const check = (e) => {
    e.preventDefault()
    const answers = Object.fromEntries(questions.map((q, i) => [q.key, picked[i] === q.a[0]]))
    const progress = recordReview(answers)
    setResult({
      right: Object.values(answers).filter(Boolean).length,
      left: reviewQueue(progress).due.length,
    })
  }

  const missed = checked ? questions.length - result.right : 0

  return (
    <form onSubmit={check} className="mt-10 rounded-xl border border-js/30 bg-js/5 p-6">
      <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-js">🧠 Ready to review</h2>
      <QuestionList questions={questions} options={options} picked={picked} checked={checked} reveal
        onPick={(qi, option) => setPicked(p => ({ ...p, [qi]: option }))}
        renderNote={(q, right) => checked && !right && (
          <p className="mt-2 text-sm">
            <Link to={q.path} className="text-accent underline">Reread {q.course.name}: {q.lesson.title}</Link>
          </p>
        )} />

      <div className="mt-6 flex flex-wrap items-center gap-4">
        {checked ? (
          <>
            <p ref={resultRef} tabIndex={-1} className="font-display font-semibold outline-none">
              {result.right}/{questions.length} right. {missed
                ? `The ${missed === 1 ? 'one' : missed} you missed will come back on ${formatDay(nextReviewDate())}.`
                : 'All cleared!'}
            </p>
            {result.left > 0 && (
              <button type="button" onClick={onNext} className="rounded-lg border border-line bg-panel px-4 py-2 font-mono text-xs transition hover:bg-panel2">
                keep going ({result.left} left)
              </button>
            )}
          </>
        ) : (
          <>
            <button type="submit" disabled={answered < questions.length}
              className="rounded-lg bg-js px-5 py-2.5 font-display font-semibold text-ink transition hover:scale-105 disabled:opacity-40 disabled:hover:scale-100">
              Check answers
            </button>
            <span className="font-mono text-xs">{answered}/{questions.length} answered</span>
          </>
        )}
      </div>
    </form>
  )
}

export default function ReviewPage() {
  usePageTitle('Review')
  // The queue is read once per round, so answered questions stay on screen.
  const [round, setRound] = useState(() => ({ id: 0, ...reviewQueue() }))
  const nextRound = () => {
    setRound({ id: round.id + 1, ...reviewQueue() })
    window.scrollTo(0, 0)
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <Reveal>
        <p className="font-mono text-sm text-js">// missed questions</p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">
          Review
        </h1>
      </Reveal>
      <p className="mt-7 max-w-2xl text-lg leading-relaxed">
        Questions you miss in a lesson quiz come back here three days later. Get one right
        and it's cleared. Miss it again and it returns in another three days.
      </p>

      {round.due.length > 0 ? (
        <ReviewRound key={round.id} questions={round.due.slice(0, ROUND_SIZE)} onNext={nextRound} />
      ) : (
        <div className="mt-10 rounded-xl border border-line bg-panel p-6">
          <h2 className="font-display text-xl font-bold">Nothing to review today</h2>
          <p className="mt-3 leading-relaxed">
            {round.next
              ? `Your next question comes back on ${formatDay(round.next)}.`
              : 'You have no missed questions waiting.'}
          </p>
          <Link to="/learn" className="mt-4 inline-block text-accent underline">Go to the courses</Link>
        </div>
      )}
    </div>
  )
}
