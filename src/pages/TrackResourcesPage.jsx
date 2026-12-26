import { useEffect } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { CheatRows, Fix, LinkRow } from '../components/ResourceParts.jsx'
import { courseMap, courses } from '../data/outline.js'
import { resources } from '../data/resources/index.js'
import { TrackLogo } from '../lib/logos.jsx'
import { usePageTitle } from '../lib/usePage.js'

const sections = [
  ['cheat-sheet', 'Cheat sheet'],
  ['problems', 'Common problems'],
  ['links', 'Links'],
  ['projects', 'Projects'],
]

function SectionTitle({ id, children }) {
  return <h2 id={id} tabIndex={-1} className="scroll-mt-32 font-display text-3xl font-bold outline-none">{children}</h2>
}

export default function TrackResourcesPage() {
  const { courseId } = useParams()
  const { hash, key } = useLocation()
  const course = courseMap[courseId]
  usePageTitle(course && `${course.name} resources`)

  // The router does not scroll to a #section by itself. `key` makes a second click work too.
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (!target) return
    target.scrollIntoView()
    target.focus({ preventScroll: true })
  }, [courseId, hash, key])

  if (!course) return <Navigate to="/resources" replace />
  const { cheats, fixes, links, projects } = resources[courseId]
  const kinds = [...new Set(links.map(link => link.kind))]

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <Link to="/resources" className="font-mono text-sm text-js underline print:hidden">← All resources</Link>
      <h1 className="mt-3 flex flex-wrap items-center gap-4 font-display text-4xl font-bold leading-[1.02] tracking-tight sm:text-5xl">
        <TrackLogo id={courseId} size={40} /> {course.name}
      </h1>
      <nav aria-label="On this page" className="mt-7 flex flex-wrap gap-x-6 gap-y-3 print:hidden">
        {sections.map(([id, title]) => <Link key={id} to={`#${id}`} className="text-accent underline">{title}</Link>)}
      </nav>

      <section className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionTitle id="cheat-sheet">Cheat sheet</SectionTitle>
          <button type="button" onClick={() => window.print()}
            className="rounded-lg border border-line bg-panel px-4 py-2 font-mono text-xs transition hover:bg-panel2 print:hidden">
            print it
          </button>
        </div>
        <div className="mt-6 gap-5 sm:columns-2 print:columns-2">
          {cheats.map(group => (
            <div key={group.title} className="mb-5 break-inside-avoid rounded-xl border border-line bg-panel p-5">
              <h3 className="mb-3 font-display text-lg font-bold">{group.title}</h3>
              <CheatRows rows={group.rows} />
            </div>
          ))}
        </div>
      </section>

      <div className="print:hidden">
        <section className="mt-14">
          <SectionTitle id="problems">Common problems</SectionTitle>
          <p className="mt-2">Everyone meets these. Find what you see, and what to do about it.</p>
          <ul className="mt-6 space-y-4">
            {fixes.map(item => <li key={item.see}><Fix item={item} /></li>)}
          </ul>
        </section>

        <section className="mt-14">
          <SectionTitle id="links">Links</SectionTitle>
          <p className="mt-2">A short list on purpose. All of them are free to use unless the note says otherwise.</p>
          {kinds.map(kind => (
            <div key={kind}>
              <h3 className="mt-8 font-display text-xl font-bold">{kind}</h3>
              <ul className="mt-3 grid gap-4 sm:grid-cols-2 [&>li>div]:h-full">
                {links.filter(link => link.kind === kind).map(item => <li key={item.url}><LinkRow item={item} /></li>)}
              </ul>
            </div>
          ))}
        </section>

        <section className="mt-14">
          <SectionTitle id="projects">Projects to build on your own</SectionTitle>
          <p className="mt-2 max-w-2xl leading-relaxed">
            There is no solution to peek at. Work through the checklist, and use the pages above when you get stuck.
          </p>
          <ul className="mt-6 space-y-5">
            {projects.map(p => (
              <li key={p.title} className="rounded-xl border border-line bg-panel p-6">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-js">{p.level}</p>
                <h3 className="mt-2 font-display text-xl font-bold">{p.title}</h3>
                <p className="mt-2 leading-relaxed">{p.brief}</p>
                <h4 className="mt-4 text-sm font-semibold">It is done when it has:</h4>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed">
                  {p.must.map(m => <li key={m} className="flex gap-3"><span aria-hidden className="text-js">▸</span><span>{m}</span></li>)}
                </ul>
                <p className="mt-4 text-sm leading-relaxed"><strong>Want more?</strong> {p.stretch}</p>
              </li>
            ))}
          </ul>
        </section>

        <nav aria-label="Other tracks" className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6">
          <Link to={`/learn/${courseId}`} className="text-accent underline">Go to the {course.name} lessons</Link>
          <span className="flex flex-wrap gap-1">
            {courses.filter(c => c !== course).map(c => (
              <Link key={c.id} to={`/resources/${c.id}`} aria-label={`${c.name} resources`} title={`${c.name} resources`} className="rounded-md p-2 transition hover:bg-panel2">
                <TrackLogo id={c.id} size={18} />
              </Link>
            ))}
          </span>
        </nav>
      </div>
    </div>
  )
}
