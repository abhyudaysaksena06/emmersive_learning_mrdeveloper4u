import { useParams, Link } from 'react-router-dom'
import { use, useCallback, useEffect, useRef, useState } from 'react'
import { courses, courseMap } from '../data/outline.js'
import { loadLessons } from '../data/load.js'
import { trackClasses } from '../lib/colors.js'
import { LESSON_XP, STEP_XP, recordQuiz, recordSteps } from '../lib/progress.js'
import { doneCount, lessonPath, rememberPlace, resumeLesson } from '../lib/next.js'
import { useDueCount } from '../lib/useDueCount.js'
import { usePageTitle, useProgress } from '../lib/usePage.js'
import CodeBlock from '../components/CodeBlock.jsx'
import Demo from '../components/Demo.jsx'
import ExerciseRunner from '../components/ExerciseRunner.jsx'
import LessonMenu from '../components/LessonMenu.jsx'
import LessonResources from '../components/LessonResources.jsx'
import LockedTrack from '../components/LockedTrack.jsx'
import GitExercise from '../components/GitExercise.jsx'
import Quiz from '../components/Quiz.jsx'
import Rich from '../components/Rich.jsx'
import { useAccount } from '../lib/account.js'
import { countOnce } from '../lib/usage.js'
import { isPaidTrack, plan } from '../../supabase/functions/_shared/plan.js'
import NotFoundPage from './NotFoundPage.jsx'

// what a solution is written in, for its colors
const SOLUTION_LANG = { git: 'bash', html: 'html', css: 'css', javascript: 'js', react: 'jsx', tailwind: 'html', threejs: 'js' }

function Explain({ items }) {
  return (
    <details open className="group -mt-2 mb-4 rounded-b-lg border border-t-0 border-line bg-panel/60">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 font-mono text-xs text-react [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="inline-block transition-transform group-open:rotate-90">▸</span>
        line by line: what's happening here
      </summary>
      <ul className="space-y-2.5 px-4 pb-4">
        {items.map((it, i) => {
          const [code, ...rest] = it.split(' — ')
          return (
            <li key={i} className="flex flex-col gap-0.5 text-[15px] leading-relaxed sm:flex-row sm:gap-4">
              <code className="min-w-0 shrink-0 break-words font-mono text-[13px] leading-6 text-js sm:w-60">{code}</code>
              <span className="min-w-0 text-paper/90"><Rich text={rest.join(' — ')} /></span>
            </li>
          )
        })}
      </ul>
    </details>
  )
}

// The result of a code block. `html` and `css` default to the block's own code, so a
// lesson only supplies the other half. No scripts run in here, so the frame cannot size
// itself: `height` is for wide screens and `phone` for narrow ones, where text wraps more.
// The base keeps "#" links inside the demo instead of loading this app in the frame.
function LiveResult({ b }) {
  const { html = b.code, css = b.lang === 'css' ? b.code : '', height = 160, phone = height } = b.demo
  return (
    <figure className="my-4">
      <figcaption className="mb-1.5 font-mono text-xs text-fog">live result, try it</figcaption>
      <iframe title="Live result of the code above" sandbox="allow-forms" loading="lazy"
        className="h-(--phone) w-full rounded-lg border border-line bg-white sm:h-(--wide)" style={{ '--phone': `${phone}px`, '--wide': `${height}px` }}
        srcDoc={`<!DOCTYPE html><html lang="en"><base href="about:srcdoc"><meta name="viewport" content="width=device-width"><style>body{font-family:system-ui,sans-serif;margin:16px;color:#1e293b}</style><style>${css}</style>${html}`} />
    </figure>
  )
}

// "Commit — a saved snapshot": the term being explained stands out
function ListItem({ text }) {
  const at = text.indexOf(' — ')
  if (at < 1 || at > 40) return <Rich text={text} />
  return <><strong className="font-semibold text-paper"><Rich text={text.slice(0, at)} /></strong><Rich text={text.slice(at)} /></>
}

// text keeps to about 70 characters a line, code can use the full width
function Block({ b, color }) {
  switch (b.t) {
    case 'h': return <h2 className="mt-10 max-w-[70ch] font-display text-2xl font-bold">{b.text}</h2>
    case 'p': return <p className="mt-4 max-w-[70ch] text-[17px] leading-[1.7]"><Rich text={b.text} /></p>
    case 'link': return (
      <p className="mt-4 text-[17px]"><a href={b.href} download={b.download} target={b.download ? undefined : '_blank'} rel="noreferrer" className="text-accent underline">{b.text}</a></p>
    )
    case 'code': return (
      <>
        <CodeBlock code={b.code} lang={b.lang} file={b.file} />
        {b.explain && <Explain items={b.explain} />}
        {b.demo && <LiveResult b={b} />}
      </>
    )
    case 'img': return (
      <figure className="my-4">
        <a href={b.src} target="_blank" rel="noreferrer" aria-label={`${b.alt} (opens full size in a new tab)`}>
          <img src={b.src} alt={b.alt} width={b.width} height={b.height} loading="lazy" className="h-auto rounded-lg border border-line" />
        </a>
        <figcaption className="mt-1.5 font-mono text-xs text-fog">{b.caption}</figcaption>
      </figure>
    )
    case 'demo': return <Demo {...b} color={color} />
    case 'list': return (
      <ul className="mt-4 max-w-[70ch] space-y-2.5">
        {b.items.map((it, i) => (
          <li key={i} className="flex gap-3 text-[17px] leading-relaxed text-paper/90">
            <span aria-hidden="true" className="text-js">▸</span><span className="min-w-0"><ListItem text={it} /></span>
          </li>
        ))}
      </ul>
    )
    case 'tip': return (
      <div className="mt-6 max-w-[74ch] rounded-lg border border-js/30 bg-js/5 p-4 leading-relaxed">
        <span className="font-mono text-xs font-bold text-js"><span aria-hidden="true">💡</span> PRO TIP </span>
        <span><Rich text={b.text} /></span>
      </div>
    )
    default: return null
  }
}

function Exercise({ ex, course, lessonKey, isPassed, onPass }) {
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const tc = trackClasses[course.color]
  const toggleSolution = () => {
    if (!showSolution) countOnce('solution_opened', lessonKey)
    setShowSolution(!showSolution)
  }
  const small = 'rounded-lg border border-line bg-panel px-4 py-2.5 font-mono text-xs transition hover:bg-panel2'
  return (
    <section id="exercise" aria-labelledby="exercise-title" className={`mt-10 scroll-mt-32 rounded-xl border ${tc.border} ${tc.bg} p-4 sm:p-6`}>
      <h2 id="exercise-title" className={`font-mono text-xs font-bold uppercase tracking-widest ${tc.text}`}><span aria-hidden="true">⌨️</span> Exercise</h2>
      <p className="mt-3 max-w-[70ch] text-[17px] leading-relaxed"><Rich text={ex.task} /></p>
      {ex.sim && <GitExercise ex={ex} lessonKey={lessonKey} isPassed={isPassed} onPass={onPass} />}
      {ex.tests && !ex.sim && <ExerciseRunner ex={ex} lessonKey={lessonKey} color={course.color} isPassed={isPassed} onPass={onPass} />}
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" aria-expanded={showHint} onClick={() => setShowHint(v => !v)} className={small}>
          {showHint ? 'hide hint' : 'need a hint?'}
        </button>
        <button type="button" aria-expanded={showSolution} onClick={toggleSolution} className={small}>
          {showSolution ? 'hide solution' : 'reveal solution'}
        </button>
      </div>
      {showHint && <p className="mt-4 max-w-[70ch] leading-relaxed"><span aria-hidden="true">💭</span> <Rich text={ex.hint} /></p>}
      {showSolution && <CodeBlock code={ex.solution} lang={ex.file?.split('.').pop() ?? SOLUTION_LANG[course.id]} label="solution" />}
    </section>
  )
}

// What this lesson asks for, how far along it is, and a jump to each part.
function LessonParts({ lesson, exercisePassed, isDone }) {
  const parts = [
    lesson.exercise && { to: '#exercise', name: 'Exercise', note: lesson.exercise.tests && `+${STEP_XP} XP`, done: exercisePassed },
    lesson.quiz && { to: '#quiz', name: 'Quiz', note: `+${LESSON_XP} XP`, done: isDone },
  ].filter(Boolean)
  return (
    <ul aria-label="In this lesson" className="mt-5 flex flex-wrap gap-2 text-sm">
      <li className="rounded-full border border-line px-3.5 py-1.5"><span aria-hidden="true">📖</span> Read and do · about {lesson.minutes} min</li>
      {parts.map(p => (
        <li key={p.to}>
          <a href={p.to} className={`inline-block rounded-full border px-3.5 py-1.5 transition-colors hover:border-accent hover:text-accent ${p.done ? 'border-good/60 bg-good/10' : 'border-line bg-panel'}`}>
            {p.done && <span className="font-bold text-good">✓ </span>}
            <span className="font-semibold">{p.name}</span>{p.done ? ' passed' : p.note && ` · ${p.note}`}
          </a>
        </li>
      ))}
    </ul>
  )
}

function StepLink({ to, label, title, end }) {
  return (
    <Link to={to} className={`group block h-full rounded-xl border border-line bg-panel p-4 transition-colors hover:border-accent/60 ${end ? 'sm:text-right' : ''}`}>
      <span className="font-mono text-xs text-accent">{!end && '← '}{label}{end && ' →'}</span>
      <span className="mt-1 block font-display font-semibold leading-snug">{title}</span>
    </Link>
  )
}

// Where "next" leads: the following lesson, then whatever was skipped, then the next course.
function nextStep(course, lessons, idx, progress) {
  if (idx < lessons.length - 1) return { to: lessonPath(course, lessons[idx + 1]), label: 'Next lesson', title: lessons[idx + 1].title }
  const left = lessons.length - doneCount(course, progress)
  const skipped = resumeLesson(course, progress)
  if (left > 0 && skipped.id !== lessons[idx].id) {
    return { to: lessonPath(course, skipped), label: left === 1 ? '1 lesson left' : `${left} lessons left`, title: skipped.title }
  }
  const following = courses[courses.indexOf(course) + 1]
  return following
    ? { to: `/learn/${following.id}`, label: 'Next course', title: following.name }
    : { to: '/learn', label: 'End of the last course', title: 'See your progress' }
}

export default function CoursePage() {
  const { courseId, lessonId } = useParams()
  const course = courseMap[courseId]
  const progress = useProgress()
  const dueCount = useDueCount(progress)
  const dialogRef = useRef(null)

  const lessons = course ? use(loadLessons(course.id)) : []
  const current = lessons.find(l => l.id === lessonId) ?? lessons[0]
  const lessonKey = course && `${course.id}/${current.id}`
  const exerciseKey = `lesson/${lessonKey}`

  usePageTitle(course ? `${current.title} · ${course.name}` : 'Page not found')
  useEffect(() => { if (lessonKey) rememberPlace(lessonKey) }, [lessonKey])
  const { paid } = useAccount()
  const locked = !!course && isPaidTrack(course.id) && !paid
  useEffect(() => { if (lessonKey && !locked) countOnce('lesson_opened', lessonKey) }, [lessonKey, locked])
  const onPass = useCallback(() => {
    recordSteps([exerciseKey])
    countOnce('exercise_passed', lessonKey)
  }, [exerciseKey, lessonKey])

  if (!course) return <NotFoundPage />

  const idx = lessons.indexOf(current)
  const tc = trackClasses[course.color]
  const isDone = !!progress.done[lessonKey]
  const exercisePassed = !!progress.steps[exerciseKey]
  const finished = doneCount(course, progress) === lessons.length
  const next = nextStep(course, lessons, idx, progress)
  const onQuizResult = (missed) => {
    const after = recordQuiz(lessonKey, current.quiz, missed)
    countOnce(after.done[lessonKey] ? 'lesson_completed' : 'quiz_failed', lessonKey)
  }
  const closeMenu = () => dialogRef.current?.close()

  return (
    <div className="mx-auto max-w-7xl lg:flex">
      {/* ── lesson menu: beside the lesson, or in a dialog on small screens ── */}
      <aside aria-label="Lessons" className="sticky top-16 hidden h-[calc(100vh-4rem)] w-80 shrink-0 self-start border-r border-line lg:block">
        <LessonMenu course={course} current={current} progress={progress} locked={locked} />
      </aside>
      <div className="sticky top-14 z-30 border-b border-line bg-ink/95 backdrop-blur lg:hidden">
        <button type="button" onClick={() => dialogRef.current.showModal()} aria-haspopup="dialog"
          className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm sm:px-6">
          <span className="shrink-0 font-mono text-xs text-accent">☰ Lessons</span>
          <span className="min-w-0 flex-1 truncate font-semibold">{course.name}</span>
          <span className="shrink-0 font-mono text-xs">{idx + 1} of {lessons.length}</span>
        </button>
        <div aria-hidden="true" className={`h-0.5 ${tc.bar}`} style={{ width: `${(idx + 1) / lessons.length * 100}%` }} />
      </div>
      {/* a click on the dialog itself is a click beside its content */}
      <dialog ref={dialogRef} aria-label="Lessons" onClick={e => { if (e.target === e.currentTarget) closeMenu() }}
        className="m-0 h-dvh max-h-none w-[min(22rem,88vw)] max-w-none border-r border-line bg-ink text-paper backdrop:bg-black/50 lg:hidden">
        <div className="flex h-full flex-col">
          <button type="button" onClick={closeMenu} className="self-end px-4 pt-4 font-mono text-sm text-accent">✕ close</button>
          <div className="min-h-0 flex-1"><LessonMenu course={course} current={current} progress={progress} locked={locked} onPick={closeMenu} /></div>
        </div>
      </dialog>

      {/* ── lesson ── */}
      <article key={current.id} className="lesson-enter min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-12 lg:py-10">
        {dueCount > 0 && (
          <Link to="/review" className="mb-6 block rounded-lg border border-js/30 bg-js/5 p-4 text-sm leading-relaxed transition hover:bg-js/10">
            <span aria-hidden="true">🧠</span> {dueCount === 1 ? '1 question you missed is' : `${dueCount} questions you missed are`} ready to review <span aria-hidden="true" className="text-accent">→</span>
          </Link>
        )}
        <p className="font-mono text-xs leading-relaxed text-fog">
          {course.name} / {current.moduleTitle} · lesson {idx + 1} of {lessons.length}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-5xl">{current.title}</h1>
        {locked ? <LockedTrack course={course} total={lessons.length} /> : <>
        <LessonParts lesson={current} exercisePassed={exercisePassed} isDone={isDone} />

        <div className="mt-6">
          {current.blocks.map((b, i) => <Block key={i} b={b} color={course.color} />)}
        </div>

        {current.exercise && (
          <Exercise ex={current.exercise} course={course} lessonKey={lessonKey} isPassed={exercisePassed} onPass={onPass} />
        )}

        {current.quiz && (
          <Quiz key={lessonKey} questions={current.quiz} color={course.color} best={progress.quiz?.[lessonKey]} isDone={isDone}
            onResult={onQuizResult} next={next} />
        )}

        <LessonResources course={course} lessonId={current.id} />
        </>}

        {/* ── footer nav ── */}
        <nav aria-label="Previous and next lesson" className="mt-10 border-t border-line pt-6">
          <p className="font-display text-lg font-semibold">
            {finished ? `🎉 You completed all of ${course.name}`
              : isDone ? <span className="text-good">✓ completed</span>
              : locked ? <>🔒 This lesson needs full access</>
              : <>Pass the <a href="#quiz" className="text-accent underline">quiz</a> to complete this lesson · +{LESSON_XP} XP</>}
          </p>
          {plan.onSale && !locked && finished && <Link to="/account" className="mt-2 inline-block text-accent underline">Get your certificate</Link>}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {idx > 0 ? <StepLink to={lessonPath(course, lessons[idx - 1])} label="Previous lesson" title={lessons[idx - 1].title} /> : <span className="hidden sm:block" />}
            <StepLink {...next} end />
          </div>
        </nav>
      </article>
    </div>
  )
}
