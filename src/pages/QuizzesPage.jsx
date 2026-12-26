import { Link } from 'react-router-dom'
import { Reveal } from '../components/fx.jsx'
import { courseMap, courses } from '../data/outline.js'
import { funQuizzes, ROUND_SIZE, surprise } from '../data/fun/index.js'
import { TrackLogo } from '../lib/logos.jsx'
import { loadProgress } from '../lib/progress.js'
import { usePageTitle } from '../lib/usePage.js'

function QuizCard({ quiz, best, title: Title = 'h3' }) {
  return (
    <Link to={`/quizzes/${quiz.id}`} className="group flex h-full flex-col rounded-2xl border border-line bg-panel p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-accent/50">
      <span aria-hidden className="text-3xl">{quiz.emoji}</span>
      <Title className="mt-3 font-display text-xl font-bold text-accent">{quiz.title}</Title>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-paper/80">{quiz.about}</p>
      <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
        {quiz.track && (
          <span className="inline-flex items-center gap-2">
            <TrackLogo id={quiz.track} size={14} /> {courseMap[quiz.track].name}
          </span>
        )}
        <span>{best === undefined ? `${ROUND_SIZE} questions` : `best ${best}/${ROUND_SIZE}`}</span>
        <span className="ml-auto text-accent">
          play <span className="inline-block transition-transform duration-300 group-hover:translate-x-1.5">→</span>
        </span>
      </p>
    </Link>
  )
}

export default function QuizzesPage() {
  usePageTitle('Quizzes')
  const { fun } = loadProgress()
  const groups = [
    ['Across the web', funQuizzes.filter(quiz => !quiz.track)],
    ['By track', courses.flatMap(course => funQuizzes.filter(quiz => quiz.track === course.id))],
  ]

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <Reveal>
        <p className="font-mono text-sm text-js">// just for fun</p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">
          Quizzes
        </h1>
      </Reveal>
      <p className="mt-7 max-w-2xl text-lg leading-relaxed">
        Pick one and play. You see the answer after every question, and you can play as often as
        you like. These pay no XP, so there is nothing to lose.
      </p>

      <div className="mt-10"><QuizCard quiz={surprise} best={fun[surprise.id]} title="h2" /></div>

      {groups.map(([title, quizzes]) => (
        <section key={title}>
          <h2 className="mt-14 font-display text-2xl font-bold">{title}</h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {quizzes.map(quiz => <li key={quiz.id}><QuizCard quiz={quiz} best={fun[quiz.id]} /></li>)}
          </ul>
        </section>
      ))}
    </div>
  )
}
