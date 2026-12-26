import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import QuestionList from '../components/QuestionList.jsx'
import { courseMap, flatLessons } from '../data/outline.js'
import { funQuizzes, ROUND_SIZE, surprise } from '../data/fun/index.js'
import { loadProgress, recordFun } from '../lib/progress.js'
import { shuffle, shuffleAnswers } from '../lib/shuffle.js'
import { usePageTitle } from '../lib/usePage.js'

const quizMap = Object.fromEntries([surprise, ...funQuizzes].map(quiz => [quiz.id, quiz]))

function LessonLink({ path }) {
  const [courseId, lessonId] = path.split('/')
  const course = courseMap[courseId]
  return (
    <p className="mt-2 text-sm">
      <Link to={`/learn/${path}`} className="text-accent underline">
        Related lesson in {course.name}: {flatLessons(course).find(l => l.id === lessonId).title}
      </Link>
    </p>
  )
}

function verdict(score) {
  if (score === ROUND_SIZE) return '🏆 Flawless! Nobody can teach you anything here.'
  if (score >= 8) return '🔥 So close to perfect. Very impressive!'
  if (score >= 5) return '👏 Nicely done. One more round and you own this.'
  return '🌱 Tricky one! Now you know the answers, so try it again.'
}

function Round({ quiz, onReplay }) {
  const [questions] = useState(() => shuffle(quiz.questions).slice(0, ROUND_SIZE))
  const [options] = useState(() => shuffleAnswers(questions))
  const [oldBest] = useState(() => loadProgress().fun[quiz.id])
  const [at, setAt] = useState(0)
  const [picked, setPicked] = useState(null)
  const [results, setResults] = useState([]) // was each checked question right?
  const resultRef = useRef(null)
  const questionRef = useRef(null)

  const question = questions[at]
  const checked = results.length > at
  const finished = at === questions.length
  const score = results.filter(Boolean).length
  const streak = results.length - 1 - results.lastIndexOf(false)

  // Move the focus along with the game, but leave it alone when the page opens.
  // The scroll margins keep the focused headings clear of the sticky menu.
  useEffect(() => { if (checked || finished) resultRef.current?.focus() }, [checked, finished])
  useEffect(() => { if (at > 0) questionRef.current?.focus() }, [at])

  const check = (e) => {
    e.preventDefault()
    const next = [...results, picked === question.a[0]]
    setResults(next)
    if (next.length === questions.length) recordFun(quiz.id, next.filter(Boolean).length)
  }

  const goOn = () => {
    setPicked(null)
    setAt(at + 1)
  }

  if (finished) return (
    <div className="lesson-enter mt-10 rounded-xl border border-js/30 bg-js/5 p-6">
      <h2 ref={resultRef} tabIndex={-1} className="scroll-mt-32 font-display text-5xl font-bold text-accent outline-none">
        {score}/{questions.length}
      </h2>
      <p className="mt-4 text-lg leading-relaxed">{verdict(score)}</p>
      <p className="mt-2 font-mono text-xs">
        {oldBest === undefined ? 'Your first score on this quiz.'
          : score > oldBest ? `New best score! It was ${oldBest}/${questions.length}.`
          : `Your best score is ${oldBest}/${questions.length}.`}
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="button" onClick={onReplay}
          className="rounded-lg bg-js px-5 py-2.5 font-display font-semibold text-ink transition hover:scale-105">
          Play again
        </button>
        <Link to="/quizzes" className="text-accent underline">Pick another quiz</Link>
      </div>
    </div>
  )

  return (
    <form onSubmit={check} className="mt-10 rounded-xl border border-js/30 bg-js/5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
        <h2 ref={questionRef} tabIndex={-1} className="scroll-mt-32 font-bold uppercase tracking-widest text-js outline-none">
          Question {at + 1} of {questions.length}
        </h2>
        <span>{streak >= 2 ? `🔥 ${streak} in a row` : `${score} right so far`}</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-panel2">
        <div className="h-full rounded-full bg-js transition-all duration-500" style={{ width: `${results.length / questions.length * 100}%` }} />
      </div>

      <div key={at} className="lesson-enter">
        <QuestionList questions={[question]} options={[options[at]]} picked={{ 0: picked }} checked={checked} reveal
          first={at + 1} onPick={(_, option) => setPicked(option)}
          renderNote={(q) => checked && q.lesson && <LessonLink path={q.lesson} />} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        {checked ? (
          <>
            <p ref={resultRef} tabIndex={-1} className="font-display font-semibold outline-none">
              {results[at] ? <span className="text-good">✓ Correct!</span> : '✗ Not this time.'}
            </p>
            <button type="button" onClick={goOn}
              className="rounded-lg bg-js px-5 py-2.5 font-display font-semibold text-ink transition hover:scale-105">
              {at + 1 < questions.length ? 'Next question' : 'See your score'}
            </button>
          </>
        ) : (
          <button type="submit" disabled={picked === null}
            className="rounded-lg bg-js px-5 py-2.5 font-display font-semibold text-ink transition hover:scale-105 disabled:opacity-40 disabled:hover:scale-100">
            Check answer
          </button>
        )}
      </div>
    </form>
  )
}

export default function FunQuizPage() {
  const { quizId } = useParams()
  const [round, setRound] = useState(0)
  const quiz = quizMap[quizId]
  usePageTitle(quiz ? `${quiz.title} quiz` : 'Quizzes')
  if (!quiz) return <Navigate to="/quizzes" replace />

  const replay = () => {
    setRound(round + 1)
    window.scrollTo(0, 0)
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <Link to="/quizzes" className="font-mono text-sm text-js underline">← All quizzes</Link>
      <h1 className="mt-3 font-display text-4xl font-bold leading-[1.02] tracking-tight sm:text-5xl">
        <span aria-hidden>{quiz.emoji}</span> {quiz.title}
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed">{quiz.about}</p>
      <Round key={`${quiz.id}-${round}`} quiz={quiz} onReplay={replay} />
    </div>
  )
}
