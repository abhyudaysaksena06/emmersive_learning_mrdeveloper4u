import { Link } from 'react-router-dom'
import { courses, flatLessons } from '../data/index.js'
import { trackClasses } from '../lib/colors.js'
import { TrackLogo } from '../lib/logos.jsx'
import { carryOn, doneCount, lessonPath } from '../lib/next.js'
import { reviewQueue } from '../lib/review.js'
import { primary } from '../lib/styles.js'
import { usePageTitle, useProgress } from '../lib/usePage.js'

const hours = (lessons) => {
  const h = Math.round(lessons.reduce((n, l) => n + l.minutes, 0) / 60)
  return h === 1 ? 'about 1 hour' : `about ${h} hours`
}

function CourseCard({ course, index, progress }) {
  const lessons = flatLessons(course)
  const done = doneCount(course, progress)
  const tc = trackClasses[course.color]
  const finished = done === lessons.length
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-panel p-6">
      <div className="flex items-center gap-3">
        <TrackLogo id={course.id} size={26} />
        <h3 className={`font-display text-2xl font-bold ${tc.text}`}>{course.name}</h3>
        <span aria-hidden="true" className="ml-auto font-mono text-sm text-fog">{String(index + 1).padStart(2, '0')}</span>
      </div>
      <p className="mt-3 leading-relaxed">{course.tagline}</p>
      <p className="mt-3 font-mono text-xs leading-relaxed text-fog">
        {course.level}<br />{lessons.length} lessons · {hours(lessons)}
      </p>

      <details className="mt-4 text-sm">
        <summary className="cursor-pointer py-1 text-paper/90">What you will learn</summary>
        <ol className="mt-2 list-decimal space-y-1 pl-6 text-paper/90">
          {course.modules.map(m => <li key={m.title}>{m.title}</li>)}
        </ol>
      </details>

      <div className="mt-auto pt-5">
        {done > 0 && (
          <div className="mb-4">
            <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-panel2">
              <div className={`h-full rounded-full ${tc.bar}`} style={{ width: `${done / lessons.length * 100}%` }} />
            </div>
            <p className="mt-1.5 font-mono text-xs">{finished ? '✓ all' : done} {finished ? lessons.length : `of ${lessons.length}`} lessons completed</p>
          </div>
        )}
        <Link to={`/learn/${course.id}`} aria-label={`${finished ? 'Go over' : done ? 'Continue' : 'Start'} ${course.name}`}
          className="group inline-flex items-center gap-2 rounded-lg border border-accent/60 px-4 py-2 font-display font-semibold text-accent transition-colors hover:bg-accent hover:text-ink">
          {finished ? 'Go over it again' : done ? 'Continue' : 'Start'}
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </Link>
      </div>
    </article>
  )
}

export default function CoursesPage() {
  usePageTitle('Courses')
  const progress = useProgress()
  const next = carryOn(progress)
  const due = reviewQueue(progress).due.length
  const completed = courses.reduce((n, c) => n + doneCount(c, progress), 0)
  const total = courses.reduce((n, c) => n + flatLessons(c).length, 0)

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <p className="font-mono text-sm text-js">// all courses</p>
      <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">Courses</h1>
      <p className="mt-7 max-w-2xl text-lg leading-relaxed">
        New to all of this? Go from top to bottom, because each course builds on the ones before it.
        Know some of it already? Start wherever you like.
      </p>

      {(next || progress.xp > 0) && (
        <section aria-labelledby="yours" className="mt-10 rounded-2xl border border-accent/40 bg-accent/5 p-6">
          <h2 id="yours" className="font-display text-2xl font-bold">
            {next ? 'Pick up where you left off' : completed === total ? 'You finished every course 🎉' : 'Your progress'}
          </h2>
          {next && (
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link to={lessonPath(next.course, next.lesson)} className={primary}>Continue →</Link>
              <p className="min-w-0">
                <span className="block font-semibold">{next.lesson.title}</span>
                <span className="text-sm text-fog">{next.course.name} · about {next.lesson.minutes} minutes</span>
              </p>
            </div>
          )}
          <p className="mt-5 border-t border-line pt-4 font-mono text-sm leading-relaxed">
            {completed} of {total} lessons completed · {progress.xp} XP
            {due > 0 && <> · <Link to="/review" className="text-accent underline">{due === 1 ? '1 question' : `${due} questions`} to review</Link></>}
          </p>
        </section>
      )}

      <h2 className="mt-14 font-display text-2xl font-bold">The path, in order</h2>
      <ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c, i) => <li key={c.id}><CourseCard course={c} index={i} progress={progress} /></li>)}
        <li>
          <article className="flex h-full flex-col rounded-2xl border border-line bg-panel p-6">
            <h3 className="font-display text-2xl font-bold text-ai">AI × Development</h3>
            <p className="mt-3 leading-relaxed">Use AI as a tutor and reviewer without letting it think for you.</p>
            <p className="mt-3 font-mono text-xs text-fog">Bonus guide · read it any time</p>
            <div className="mt-auto pt-5">
              <Link to="/ai" className="group inline-flex items-center gap-2 rounded-lg border border-accent/60 px-4 py-2 font-display font-semibold text-accent transition-colors hover:bg-accent hover:text-ink">
                Read the guide <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </article>
        </li>
      </ol>

      <p className="mt-10 max-w-2xl text-sm leading-relaxed text-fog">
        XP counts checked work: every lesson quiz you pass, and every exercise or playground step whose checks pass.
      </p>
    </div>
  )
}
