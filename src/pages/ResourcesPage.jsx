import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Reveal } from '../components/fx.jsx'
import { CheatRows, Fix, LinkRow, Word } from '../components/ResourceParts.jsx'
import { courseMap, courses } from '../data/outline.js'
import { glossary, resources, searchResources } from '../data/resources/index.js'
import { TrackLogo } from '../lib/logos.jsx'
import { usePageTitle } from '../lib/usePage.js'

const SHOWN = 12 // results of each type

const resultTypes = [
  ['fixes', 'Common problems', item => <Fix item={item} />],
  ['cheats', 'Cheat sheets', item => <div className="rounded-xl border border-line bg-panel p-5"><CheatRows rows={[item]} /></div>],
  ['words', 'Words', item => <dl className="rounded-xl border border-line bg-panel p-5"><Word item={item} /></dl>],
  ['links', 'Links', item => <LinkRow item={item} />],
]

function TrackCard({ course }) {
  const { cheats, fixes, links, projects } = resources[course.id]
  const rows = cheats.reduce((n, group) => n + group.rows.length, 0)
  return (
    <Link to={`/resources/${course.id}`} className="group flex h-full flex-col rounded-2xl border border-line bg-panel p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-accent/50">
      <h3 className="flex items-center gap-3 font-display text-xl font-bold text-accent">
        <TrackLogo id={course.id} size={22} /> {course.name}
      </h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed">
        {rows} cheat sheet entries, {fixes.length} common problems, {links.length} links and {projects.length} projects to build
      </p>
      <p className="mt-4 text-right font-mono text-xs text-accent">
        open <span className="inline-block transition-transform duration-300 group-hover:translate-x-1.5">→</span>
      </p>
    </Link>
  )
}

function Results({ query }) {
  const found = searchResources(query)
  return (
    <div className="mt-8">
      <p role="status" className="font-mono text-xs">
        {found.length === 0 ? `Nothing found for “${query}”. Try one word, such as merge or null.`
          : `${found.length} ${found.length === 1 ? 'result' : 'results'}`}
      </p>
      {resultTypes.map(([type, title, show]) => {
        const matches = found.filter(entry => entry.type === type)
        if (matches.length === 0) return null
        return (
          <section key={type}>
            <h2 className="mt-10 font-display text-2xl font-bold">{title}</h2>
            <ul className="mt-4 space-y-4">
              {matches.slice(0, SHOWN).map(({ track, item }, i) => (
                <li key={i}>
                  {track && (
                    <Link to={`/resources/${track}`} className="mb-1 inline-flex items-center gap-2 font-mono text-xs underline">
                      <TrackLogo id={track} size={13} /> {courseMap[track].name}
                    </Link>
                  )}
                  {show(item)}
                </li>
              ))}
            </ul>
            {matches.length > SHOWN && <p className="mt-3 text-sm">And {matches.length - SHOWN} more. Add another word to narrow it down.</p>}
          </section>
        )
      })}
    </div>
  )
}

export default function ResourcesPage() {
  usePageTitle('Resources')
  const [query, setQuery] = useState('')
  const searching = query.trim() !== ''

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <Reveal>
        <p className="font-mono text-sm text-js">// keep these close</p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">
          Resources
        </h1>
      </Reveal>
      <p className="mt-7 max-w-2xl text-lg leading-relaxed">
        Cheat sheets, fixes for common problems, the best places to read more, and projects to
        build on your own. Search everything, or pick a track.
      </p>

      <label htmlFor="resource-search" className="mt-10 block font-semibold">Search all resources</label>
      <input id="resource-search" type="search" value={query} onChange={e => setQuery(e.target.value)}
        placeholder="Paste an error, or type a word"
        className="mt-2 w-full rounded-lg border border-line bg-panel px-4 py-3 placeholder:text-paper/60" />

      {searching ? <Results query={query.trim()} /> : (
        <>
          <h2 className="mt-14 font-display text-2xl font-bold">By track</h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {courses.map(course => <li key={course.id}><TrackCard course={course} /></li>)}
          </ul>

          <h2 className="mt-14 font-display text-2xl font-bold">Words developers use</h2>
          <p className="mt-2">{glossary.length} words that lessons and job adverts expect you to know, in plain English.</p>
          <dl className="mt-6 gap-10 space-y-4 sm:columns-2 [&>div]:break-inside-avoid">
            {glossary.map(item => <Word key={item[0]} item={item} />)}
          </dl>
        </>
      )}
    </div>
  )
}
