import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Reveal } from '../components/fx.jsx'
import { TrackLogo } from '../lib/logos.jsx'
import { courses } from '../data/outline.js'
import { STEP_XP, loadProgress } from '../lib/progress.js'
import { LEVELS, PROJECT_KINDS, findItem, items, newProjectId, statusOf } from '../playground/catalog.js'
import { recentSaves, savedProjects } from '../playground/saves.js'
import { usePageTitle } from '../lib/usePage.js'
import { stepKey } from '../playground/missions.js'

const chip = (on) => `inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 font-mono text-xs transition ${on ? 'border-js/50 bg-js/10 font-bold text-js' : 'border-line bg-panel hover:bg-panel2'}`

function read() {
  const saves = recentSaves()
  return { paid: loadProgress().steps, saves: Object.fromEntries(saves.map(s => [s.id, s])), order: saves.map(s => s.id), projects: savedProjects() }
}

function ItemCard({ item, saved, paid }) {
  const status = statusOf(item, paid)
  const total = item.steps.length
  const passed = item.steps.filter(s => paid[stepKey(item, s)]).length
  const helped = status === 'done' && Object.keys(saved?.helped ?? {}).length > 0
  return (
    <li>
      <Link to={`/playground/${item.id}`} className="flex h-full flex-col rounded-xl border border-line bg-panel p-4 transition hover:border-js/50 hover:bg-panel2">
        <span className="flex items-center gap-2 font-mono text-xs">
          <TrackLogo id={item.track} size={14} />
          {item.level ? LEVELS[item.level] : `${total} steps`} · {total * STEP_XP} XP
          {status === 'done' && <span className="ml-auto font-bold text-good">✓ done</span>}
          {status === 'started' && <span className="ml-auto font-bold">{passed} of {total}</span>}
        </span>
        <span className="mt-2 font-display text-lg font-bold leading-snug">{item.kind === 'mission' ? item.heading.replace(/^Mission \d+ · /, '') : item.title}</span>
        <span className="mt-1 text-sm leading-relaxed">{item.blurb}</span>
        {helped && <span className="mt-2 text-sm font-bold">Solved with the solution open. Try it from memory.</span>}
      </Link>
    </li>
  )
}

export default function PlaygroundPage() {
  usePageTitle('Playground')
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [{ paid, saves, order, projects }, setSaved] = useState(read)
  const track = params.get('track')
  const todoOnly = params.get('show') === 'todo'

  useEffect(() => {
    const onSynced = () => setSaved(read())
    window.addEventListener('drafts-synced', onSynced)
    return () => window.removeEventListener('drafts-synced', onSynced)
  }, [])

  const filter = (change) => setParams((p) => {
    for (const [k, v] of Object.entries(change)) { if (v) p.set(k, v); else p.delete(k) }
    return p
  }, { replace: true, preventScrollReset: true })

  const shown = useMemo(() => items.filter(i => (!track || i.track === track) && (!todoOnly || statusOf(i, paid) !== 'done')), [track, todoOnly, paid])
  const missions = shown.filter(i => i.kind === 'mission')
  const challenges = shown.filter(i => i.kind === 'challenge')

  // what the learner was last working on, or the very first mission
  const last = order.map(findItem).find(i => i && i.kind !== 'project' && statusOf(i, paid) !== 'done')
  const upNext = last ?? items.find(i => statusOf(i, paid) === 'new')
  const solved = items.filter(i => i.kind === 'challenge' && statusOf(i, paid) === 'done').length
  const allChallenges = items.filter(i => i.kind === 'challenge').length

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <Reveal>
        <p className="font-mono text-sm text-js">// practice</p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">Playground</h1>
      </Reveal>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed">
        Write real code and see it work. Nothing to install, and your code is checked as you go.
      </p>

      {upNext && (
        <Link to={`/playground/${upNext.id}`} className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-js/40 bg-js/5 p-5 transition hover:bg-js/10">
          <span>
            <span className="block font-mono text-xs">{last ? 'carry on where you stopped' : order.length ? 'up next' : 'new here? start with this one'}</span>
            <span className="mt-1 block font-display text-xl font-bold">{upNext.heading}</span>
          </span>
          <span className="rounded-lg bg-js px-5 py-2.5 font-display font-semibold text-ink">{last ? 'Carry on' : 'Start'} →</span>
        </Link>
      )}

      <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter by track">
        <button type="button" aria-pressed={!track} onClick={() => filter({ track: null })} className={chip(!track)}>all tracks</button>
        {courses.map(c => (
          <button key={c.id} type="button" aria-pressed={track === c.id} onClick={() => filter({ track: c.id })} className={chip(track === c.id)}>
            <TrackLogo id={c.id} size={14} /> {c.name}
          </button>
        ))}
        <button type="button" aria-pressed={todoOnly} onClick={() => filter({ show: todoOnly ? null : 'todo' })} className={`${chip(todoOnly)} sm:ml-auto`}>hide what I've done</button>
      </div>

      {missions.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold">Guided missions</h2>
          <p className="mt-1">Build something in small steps. Each step is checked before the next one opens.</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {missions.map(i => <ItemCard key={i.id} item={i} saved={saves[i.id]} paid={paid} />)}
          </ul>
        </section>
      )}

      {challenges.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">Challenges</h2>
          <p className="mt-1">One task, no steps. Good for ten minutes a day. You have solved {solved} of {allChallenges}.</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[...challenges].sort((a, b) => a.level - b.level).map(i => <ItemCard key={i.id} item={i} saved={saves[i.id]} paid={paid} />)}
          </ul>
        </section>
      )}
      {!shown.length && <p className="mt-10 text-lg">You have done everything here. Pick another track, or build something of your own below.</p>}

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">Build your own</h2>
        <p className="mt-1">A blank project with a live preview. It is saved, and most kinds can be downloaded as a web page.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {Object.entries(PROJECT_KINDS).map(([kind, p]) => (
            <button key={kind} type="button" onClick={() => navigate(`/playground/${newProjectId(kind)}`)} className={chip(false)}>
              <TrackLogo id={p.track} size={14} /> new {p.name} project
            </button>
          ))}
        </div>
        {projects.length > 0 && (
          <ul className="mt-5 space-y-2">
            {projects.map(p => (
              <li key={p.id}>
                <Link to={`/playground/${p.id}`} className="flex flex-wrap items-baseline justify-between gap-x-4 rounded-lg border border-line bg-panel px-4 py-3 transition hover:bg-panel2">
                  <span className="font-bold">{p.name || 'Untitled project'}</span>
                  <span className="font-mono text-xs">{findItem(p.id)?.name} · changed {new Date(p.savedAt).toLocaleDateString()}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
