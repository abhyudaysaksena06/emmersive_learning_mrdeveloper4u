import { useParams, useNavigate, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { courses, courseMap, flatLessons, lessonCount } from '../data/index.js'
import { trackClasses } from '../lib/colors.js'
import { LESSON_XP, loadProgress, recordQuiz, recordSteps, courseCompletion } from '../lib/progress.js'
import { reviewQueue } from '../lib/review.js'
import CodeBlock from '../components/CodeBlock.jsx'
import ExerciseRunner from '../components/ExerciseRunner.jsx'
import Quiz from '../components/Quiz.jsx'
import { TrackLogo } from '../lib/logos.jsx'

function Explain({ items }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="-mt-2 mb-4 rounded-b-lg border border-t-0 border-line bg-panel/60">
      <button onClick={() => setOpen(v => !v)} className="flex w-full items-center gap-2 px-4 py-2 font-mono text-[11px] text-react">
        <span className={`inline-block transition-transform ${open ? 'rotate-90' : ''}`}>▸</span>
        line by line — what's happening here
      </button>
      {open && (
        <ul className="space-y-2 px-4 pb-4">
          {items.map((it, i) => {
            const [code, ...rest] = it.split(' — ')
            return (
              <li key={i} className="flex flex-col gap-0.5 text-[13px] leading-relaxed sm:flex-row sm:gap-3">
                <code className="shrink-0 font-mono text-[12px] text-js sm:w-56">{code}</code>
                <span className="text-paper/80">{rest.join(' — ')}</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

// The result of a code block. `html` and `css` default to the block's own code, so a
// lesson only supplies the other half. No scripts run in here, so the frame cannot size
// itself: `height` is for wide screens and `phone` for narrow ones, where text wraps more.
// The base keeps "#" links inside the demo instead of loading this app in the frame.
function Demo({ b }) {
  const { html = b.code, css = b.lang === 'css' ? b.code : '', height = 160, phone = height } = b.demo
  return (
    <figure className="my-4">
      <figcaption className="mb-1.5 font-mono text-[11px] text-fog">live result, try it</figcaption>
      <iframe title="Live result of the code above" sandbox="allow-forms" loading="lazy"
        className="h-(--phone) w-full rounded-lg border border-line bg-white sm:h-(--wide)" style={{ '--phone': `${phone}px`, '--wide': `${height}px` }}
        srcDoc={`<!DOCTYPE html><html lang="en"><base href="about:srcdoc"><meta name="viewport" content="width=device-width"><style>body{font-family:system-ui,sans-serif;margin:16px;color:#1e293b}</style><style>${css}</style>${html}`} />
    </figure>
  )
}

function Block({ b }) {
  switch (b.t) {
    case 'h': return <h3 className="mt-8 font-display text-xl font-bold">{b.text}</h3>
    case 'p': return <p className="mt-4 leading-relaxed text-paper/90">{b.text}</p>
    case 'code': return (
      <>
        <CodeBlock code={b.code} lang={b.lang} file={b.file} />
        {b.explain && <Explain items={b.explain} />}
        {b.demo && <Demo b={b} />}
      </>
    )
    case 'img': return (
      <figure className="my-4">
        <a href={b.src} target="_blank" rel="noreferrer" aria-label={`${b.alt} (opens full size in a new tab)`}>
          <img src={b.src} alt={b.alt} width={b.width} height={b.height} loading="lazy" className="h-auto rounded-lg border border-line" />
        </a>
        <figcaption className="mt-1.5 font-mono text-[11px] text-fog">{b.caption}</figcaption>
      </figure>
    )
    case 'list': return (
      <ul className="mt-4 space-y-2">
        {b.items.map((it, i) => (
          <li key={i} className="flex gap-3 text-paper/90">
            <span className="mt-1 text-js">▸</span><span>{it}</span>
          </li>
        ))}
      </ul>
    )
    case 'tip': return (
      <div className="mt-5 rounded-lg border border-js/30 bg-js/5 p-4 text-sm leading-relaxed">
        <span className="font-mono text-xs font-bold text-js">💡 PRO TIP </span>
        <span className="text-paper/90">{b.text}</span>
      </div>
    )
    default: return null
  }
}

function Exercise({ ex, color, lessonKey, isPassed, onPass }) {
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const tc = trackClasses[color]
  return (
    <div className={`mt-10 rounded-xl border ${tc.border} ${tc.bg} p-6`}>
      <p className={`font-mono text-xs font-bold uppercase tracking-widest ${tc.text}`}>⌨️ Exercise</p>
      <p className="mt-3 leading-relaxed">{ex.task}</p>
      {ex.tests && <ExerciseRunner ex={ex} lessonKey={lessonKey} color={color} isPassed={isPassed} onPass={onPass} />}
      <div className="mt-5 flex flex-wrap gap-3">
        <button onClick={() => setShowHint(v => !v)} className="rounded-lg border border-line bg-panel px-4 py-2 font-mono text-xs transition hover:bg-panel2">
          {showHint ? 'hide hint' : 'need a hint?'}
        </button>
        <button onClick={() => setShowSolution(v => !v)} className="rounded-lg border border-line bg-panel px-4 py-2 font-mono text-xs transition hover:bg-panel2">
          {showSolution ? 'hide solution' : 'reveal solution'}
        </button>
      </div>
      {showHint && <p className="mt-4 text-sm text-fog">💭 {ex.hint}</p>}
      {showSolution && <CodeBlock code={ex.solution} lang="solution" />}
    </div>
  )
}

export default function CoursePage() {
  const { courseId, lessonId } = useParams()
  const navigate = useNavigate()
  const course = courseMap[courseId]
  const [progress, setProgress] = useState(loadProgress)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => { setProgress(loadProgress()) }, [courseId])
  // progress can also arrive from the learner's account
  useEffect(() => {
    const refresh = () => setProgress(loadProgress())
    window.addEventListener('progress-change', refresh)
    return () => window.removeEventListener('progress-change', refresh)
  }, [])

  if (!course) return <div className="p-20 text-center font-mono">404 — course not found. <Link className="text-css underline" to="/">go home</Link></div>

  const lessons = flatLessons(course)
  const current = lessons.find(l => l.id === lessonId) ?? lessons[0]
  const idx = lessons.indexOf(current)
  const tc = trackClasses[course.color]
  const total = lessonCount(course)
  const pct = courseCompletion(course.id, total)
  const lessonKey = `${course.id}/${current.id}`
  const isDone = !!progress.done[lessonKey]
  const exerciseKey = `lesson/${lessonKey}`

  const dueCount = reviewQueue(progress).due.length

  const onQuizResult = (missed) => setProgress(recordQuiz(lessonKey, current.quiz, missed))

  const go = (l) => { navigate(`/learn/${course.id}/${l.id}`); setSidebarOpen(false) }

  return (
    <div className="mx-auto flex max-w-7xl">
      {/* ── sidebar ── */}
      <aside className={`${sidebarOpen ? 'block' : 'hidden'} fixed inset-0 z-30 bg-ink/95 p-6 pt-20 lg:static lg:z-auto lg:block lg:w-80 lg:shrink-0 lg:bg-transparent lg:p-0`}>
        <div className="slim-scroll h-full overflow-y-auto border-r border-line px-4 py-6 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)]">
          <div className="mb-3 flex flex-wrap gap-1">
            {courses.map(c => (
              <Link key={c.id} to={`/learn/${c.id}`} title={c.name}
                className={`rounded-md px-1.5 py-1.5 transition hover:bg-panel2 ${c.id === course.id ? 'bg-panel2' : 'opacity-55 hover:opacity-100'}`}>
                <TrackLogo id={c.id} size={16} />
              </Link>
            ))}
          </div>
          <h2 className={`flex items-center gap-2.5 font-display text-lg font-bold ${tc.text}`}>
            <TrackLogo id={course.id} size={22} /> {course.name}
          </h2>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-panel2">
            <div className={`h-full ${tc.bar}`} style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 font-mono text-[11px] text-fog">{pct}% · {total} lessons</p>
          {course.modules.map((m, mi) => (
            <div key={mi} className="mt-5">
              <p className="font-mono text-[11px] uppercase tracking-widest text-fog">{String(mi + 1).padStart(2, '0')} · {m.title}</p>
              <ul className="mt-2 space-y-1">
                {m.lessons.map(l => {
                  const done = !!progress.done[`${course.id}/${l.id}`]
                  const active = l.id === current.id
                  return (
                    <li key={l.id}>
                      <button onClick={() => go(l)}
                        className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${active ? `${tc.bg} ${tc.text}` : 'text-paper/80 hover:bg-panel2'}`}>
                        <span className="mr-2 font-mono text-xs">{done ? '✓' : '○'}</span>
                        {l.title}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      {/* mobile sidebar toggle */}
      <button onClick={() => setSidebarOpen(v => !v)}
        className="fixed bottom-5 right-5 z-40 rounded-full border border-line bg-panel px-4 py-3 font-mono text-sm shadow-lg lg:hidden">
        {sidebarOpen ? '✕ close' : '☰ lessons'}
      </button>

      {/* ── lesson ── */}
      <article key={current.id} className="lesson-enter min-w-0 flex-1 px-6 py-10 lg:px-12">
        {dueCount > 0 && (
          <Link to="/review" className="mb-6 block rounded-lg border border-js/30 bg-js/5 p-4 text-sm leading-relaxed transition hover:bg-js/10">
            🧠 {dueCount === 1 ? '1 question you missed is' : `${dueCount} questions you missed are`} ready to review <span className="text-accent">→</span>
          </Link>
        )}
        <p className="font-mono text-xs text-fog">
          {course.name} / {current.moduleTitle} · ⏱ ~{current.minutes} min
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{current.title}</h1>

        <div className="mt-4">
          {current.blocks.map((b, i) => <Block key={i} b={b} />)}
        </div>

        {current.exercise && (
          <Exercise ex={current.exercise} color={course.color} lessonKey={lessonKey}
            isPassed={!!progress.steps[exerciseKey]} onPass={() => setProgress(recordSteps([exerciseKey]))} />
        )}

        {current.quiz && (
          <Quiz key={lessonKey} questions={current.quiz} color={course.color}
            best={progress.quiz?.[lessonKey]} isDone={isDone} onResult={onQuizResult} />
        )}

        {/* ── footer nav ── */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <button
            onClick={() => idx > 0 && go(lessons[idx - 1])}
            disabled={idx === 0}
            className="rounded-lg border border-line px-4 py-2 font-mono text-sm transition hover:bg-panel2 disabled:opacity-30">
            ← prev
          </button>
          <span className="font-display font-semibold">
            {isDone ? '✓ completed' : `Pass the quiz to complete · +${LESSON_XP} XP`}
          </span>
          {idx < lessons.length - 1 ? (
            <button onClick={() => go(lessons[idx + 1])}
              className="rounded-lg border border-line px-4 py-2 font-mono text-sm transition hover:bg-panel2">
              next →
            </button>
          ) : (
            <Link to="/" className="rounded-lg border border-line px-4 py-2 font-mono text-sm transition hover:bg-panel2">
              finish course 🎉
            </Link>
          )}
        </div>
      </article>
    </div>
  )
}
