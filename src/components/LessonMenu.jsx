import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { trackClasses } from '../lib/colors.js'
import { TrackLogo } from '../lib/logos.jsx'

const LONG = 15 // from here on, modules fold away and a search box appears

// The lessons of a course, module by module. Shown beside the lesson on wide screens and
// in a dialog on small ones.
export default function LessonMenu({ course, current, progress, locked, onPick }) {
  const [search, setSearch] = useState('')
  const boxRef = useRef(null)
  const activeRef = useRef(null)
  const searchId = useId()
  const tc = trackClasses[course.color]
  const isDone = (l) => !!progress.done[`${course.id}/${l.id}`]
  const all = course.modules.flatMap(m => m.lessons)
  const done = all.filter(isDone).length
  const long = all.length >= LONG
  const words = search.trim().toLowerCase()
  const modules = course.modules
    .map((m, i) => ({ ...m, number: i + 1, shown: m.lessons.filter(l => l.title.toLowerCase().includes(words)) }))
    .filter(m => m.shown.length)

  // Bring the open lesson into view by scrolling only this box, never the page.
  useEffect(() => {
    const box = boxRef.current, active = activeRef.current
    if (!box || !active) return
    const gap = active.getBoundingClientRect().top - box.getBoundingClientRect().top
    if (gap < 0 || gap > box.clientHeight - 60) box.scrollTop += gap - box.clientHeight / 3
  }, [current.id])

  return (
    <div ref={boxRef} className="slim-scroll h-full overflow-y-auto overscroll-contain px-4 py-6">
      <Link to="/learn" className="font-mono text-xs text-accent underline">← All courses</Link>
      <h2 className={`mt-4 flex items-center gap-2.5 font-display text-lg font-bold ${tc.text}`}>
        <TrackLogo id={course.id} size={22} /> {course.name}
      </h2>
      <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full bg-panel2">
        <div className={`h-full rounded-full ${tc.bar}`} style={{ width: `${done / all.length * 100}%` }} />
      </div>
      <p className="mt-1.5 font-mono text-xs text-fog">{done} of {all.length} lessons completed</p>

      {long && (
        <div className="mt-4">
          <label htmlFor={searchId} className="sr-only">Find a lesson</label>
          <input id={searchId} type="search" placeholder="Find a lesson" value={search} onChange={e => setSearch(e.target.value)}
            className="w-full rounded-lg border border-fog bg-panel px-3 py-2 text-sm placeholder:text-fog" />
        </div>
      )}
      {modules.length === 0 && <p role="status" className="mt-4 text-sm">No lesson title has “{search.trim()}” in it.</p>}

      <div className="mt-4 space-y-1">
        {modules.map(m => (
          <details key={m.number} open={!long || !!words || m.lessons.some(l => l.id === current.id)} className="group">
            <summary className="flex cursor-pointer list-none items-baseline gap-2 rounded-lg py-2 pr-1 text-sm font-semibold transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
              <span aria-hidden="true" className="inline-block font-mono text-xs text-accent transition-transform group-open:rotate-90">▸</span>
              <span className="min-w-0 flex-1">{m.title}</span>
              <span className="shrink-0 font-mono text-xs font-normal text-fog">
                {m.lessons.filter(isDone).length}/{m.lessons.length}<span className="sr-only"> completed</span>
              </span>
            </summary>
            <ul className="mb-3 space-y-0.5 border-l border-line pl-2">
              {m.shown.map(l => {
                const active = l.id === current.id
                return (
                  <li key={l.id}>
                    <Link ref={active ? activeRef : null} to={`/learn/${course.id}/${l.id}`} onClick={onPick} aria-current={active ? 'page' : undefined}
                      className={`flex gap-2 rounded-lg px-3 py-2 text-sm leading-snug transition-colors ${active ? `${tc.bg} ${tc.text} font-semibold` : 'text-paper/90 hover:bg-panel2'}`}>
                      <span aria-hidden="true" className={`font-mono text-xs leading-5 ${isDone(l) ? 'font-bold text-good' : ''}`}>{isDone(l) ? '✓' : locked ? '🔒' : '○'}</span>
                      <span>{l.title}{isDone(l) && <span className="sr-only"> (completed)</span>}{locked && !isDone(l) && <span className="sr-only"> (needs full access)</span>}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </details>
        ))}
      </div>
    </div>
  )
}
