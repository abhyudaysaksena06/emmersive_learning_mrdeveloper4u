import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { courses, flatLessons, lessonCount } from '../data/outline.js'
import { carryOn, lessonPath } from '../lib/next.js'
import { usePageTitle, useProgress } from '../lib/usePage.js'
import { trackClasses } from '../lib/colors.js'
import { Reveal, Marquee, TypingTerminal } from '../components/fx.jsx'
import CourseStack from '../components/CourseStack.jsx'
import InkTitle from '../components/InkTitle.jsx'
import InkHeroOverlay from '../components/InkHeroOverlay.jsx'

/* The roadmap rendered as a git log: your future, as commit history. */
const commits = [
  { id: 'git', hash: 'a10c3f7', msg: 'init: learn to save & share every step' },
  { id: 'html', hash: 'b8e2d19', msg: 'feat(html): structure — what a page IS' },
  { id: 'css', hash: 'c47ff02', msg: 'feat(css): style — what a page LOOKS like' },
  { id: 'javascript', hash: 'd93ab5e', msg: 'feat(js): behavior — what a page DOES' },
  { id: 'react', hash: 'e61c88a', msg: 'feat(react): components — how real apps are built' },
  { id: 'tailwind', hash: 'f2d0b4c', msg: 'style(tailwind): design at the speed of thought' },
  { id: 'threejs', hash: '0a97e3d', msg: 'feat(3d): three.js — worlds in the browser' },
]

const menu = [
  ['01', 'Courses', '/learn'],
  ['02', 'Playground', '/playground'],
  ['03', 'Practice', '/practice'],
  ['04', 'Quizzes', '/quizzes'],
  ['05', 'AI Workflow', '/ai'],
]

function CommitGraph() {
  const ref = useRef(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const p = (window.innerHeight * 0.75 - r.top) / r.height
      setProgress(Math.min(1, Math.max(0, p)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div ref={ref} className="relative mt-14">
      <div className="absolute left-[7px] top-2 bottom-2 w-px bg-line" />
      <div
        className="absolute left-[7px] top-2 w-px bg-gradient-to-b from-git via-css to-threejs transition-[height] duration-200 ease-out"
        style={{ height: `calc(${progress * 100}% - 8px)` }}
      />
      <ol>
        {commits.map((c, i) => {
          const course = courses.find(x => x.id === c.id)
          const tc = trackClasses[course.color]
          const lit = progress >= (i + 0.6) / commits.length
          return (
            <li key={c.id} className="relative flex gap-6 pb-9 pl-0 last:pb-0">
              <span
                className={`z-10 mt-1.5 size-[15px] shrink-0 rounded-full border-2 transition-all duration-500 ${lit ? `${tc.bar} border-transparent scale-110` : 'border-line bg-ink'}`}
              />
              <Link to={`/learn/${c.id}`} className={`group block py-1 transition-all duration-500 ${lit ? 'translate-x-0' : 'translate-x-2'}`}>
                <p className="font-mono text-[13px]">
                  <span className="text-accent">{c.hash}</span>
                  <span className="ml-3 text-paper/85 transition-colors group-hover:text-paper">{c.msg}</span>
                </p>
                <p className={`mt-1 font-mono text-xs ${tc.text}`}>
                  {course.name} · {lessonCount(course)} lessons
                  <span className="ml-2 inline-block transition-transform duration-300 group-hover:translate-x-1.5">→</span>
                </p>
              </Link>
            </li>
          )
        })}
      </ol>
      <p className={`mt-8 pl-9 font-mono text-[13px] text-fog transition-opacity duration-700 ${progress > 0.97 ? 'opacity-100' : 'opacity-0'}`}>
        HEAD → <span className="text-accent">you, building for the web</span> <span className="cursor-blink">▊</span>
      </p>
    </div>
  )
}

function SectionHead({ index, eyebrow, title }) {
  return (
    <div className="relative">
      <span aria-hidden className="pointer-events-none absolute -top-16 right-0 select-none font-display text-[10rem] font-700 leading-none text-paper/[0.06] sm:-top-24 sm:text-[16rem]">
        {index}
      </span>
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-fog">[{eyebrow}]</p>
        <h2 className="mt-3 max-w-3xl font-display text-4xl font-500 leading-[1.05] tracking-tight text-accent sm:text-6xl">{title}</h2>
      </Reveal>
    </div>
  )
}

const allLessons = courses.flatMap(flatLessons)
const allHours = Math.round(allLessons.reduce((n, l) => n + l.minutes, 0) / 60)

export default function Landing() {
  usePageTitle(null)
  const next = carryOn(useProgress())
  return (
    <div>
      {/* ══ marquee bar (reference signature) ══ */}
      <div className="border-b border-accent/30 bg-accent py-2">
        <Marquee speed={30}>
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="mx-6 font-mono text-xs uppercase tracking-[0.2em] text-ink">
              Learn to build for the web — from absolute zero. <span className="mx-3 opacity-60">✳</span>
            </span>
          ))}
        </Marquee>
      </div>

      {/* ══ hero — editorial typographic, liquid ink on hover ══ */}
      <section className="relative mx-auto flex min-h-[calc(100svh-6rem)] max-w-7xl flex-col justify-between overflow-hidden px-6 pb-8 pt-8 sm:pt-10">
        <InkHeroOverlay />
        {/* faint Sanskrit watermark: विद्या (vidyā) = "knowledge / learning" */}
        <span
          aria-hidden
          className="pointer-events-none absolute right-2 top-24 select-none text-[22vw] leading-none text-accent/[0.07] sm:top-16 lg:text-[15rem]"
          style={{ fontFamily: "'Nirmala UI', 'Noto Serif Devanagari', serif" }}
        >
          विद्या
        </span>

        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="dot-ring size-6 text-accent" />
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-fog">Immersive Learning · V4</span>
          </div>

          {/* sized by the height of the window too, so the buttons below stay on the first screen */}
          <div className="hero-word w-full max-w-[max(20rem,95svh)]" style={{ '--d': '180ms' }}>
            <InkTitle />
          </div>

          <div className="mt-8 max-w-xl">
            <p className="hero-word font-mono text-sm uppercase tracking-[0.15em] text-fog" style={{ '--d': '420ms' }}>
              Web Development · From Scratch
            </p>
            <p className="hero-word mt-4 text-lg leading-relaxed text-paper/90" style={{ '--d': '520ms' }}>
              Seven hands-on tracks from absolute zero to intermediate — Git, HTML, CSS,
              JavaScript, React, Tailwind and Three.js. An exercise in every
              lesson, a live playground that checks your code, and XP for the work you pass.
            </p>
            {next && (
              <div className="hero-word mt-6 rounded-2xl border border-accent/40 bg-panel p-5" style={{ '--d': '600ms' }}>
                <p className="font-mono text-xs text-fog">Pick up where you left off · {next.course.name}</p>
                <p className="mt-1 font-display text-xl font-semibold">{next.lesson.title}</p>
                <Link to={lessonPath(next.course, next.lesson)} className="group mt-4 inline-flex items-center gap-3 rounded-full bg-accent px-7 py-3 font-display text-ink transition-transform hover:scale-105">
                  Continue
                  <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                </Link>
              </div>
            )}
            <div className="hero-word mt-6 flex flex-wrap items-center gap-x-5 gap-y-3" style={{ '--d': '640ms' }}>
              <Link to="/playground" className={`group inline-flex items-center gap-3 rounded-full px-7 py-3 font-display transition-transform hover:scale-105 ${next ? 'border border-accent/60 text-accent' : 'bg-accent text-ink'}`}>
                Enter the playground
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
              <Link to="/learn" className="rounded-full border border-accent/60 px-7 py-3 font-display text-accent transition-transform hover:scale-105">See all courses</Link>
            </div>
          </div>
        </div>

        {/* bottom metadata row (reference motif) */}
        <div className="relative mt-10 grid gap-8 border-t border-line pt-6 sm:grid-cols-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-fog">Lessons</p>
            <p className="mt-1 font-mono text-sm text-accent">{allLessons.length} lessons, about {allHours} hours</p>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-fog">Tracks</p>
            <p className="mt-1 font-mono text-sm text-accent">7 + AI workflow</p>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-fog">[Menu]</p>
            <ul className="mt-1 space-y-0.5">
              {menu.map(([n, label, to]) => (
                <li key={n} className="flex gap-3 py-0.5 font-mono text-sm">
                  <span className="text-fog">{n}</span>
                  <Link to={to} className="link-underline text-accent">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ══ 01 · tracks — the stack ══ */}
      <section className="border-t border-line pt-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHead index="01" eyebrow="pick your track" title="Seven tracks. One developer: you." />
          <Reveal delay={150}>
            <p className="mt-5 max-w-lg leading-relaxed text-fog">
              Keep scrolling to meet them one by one, or{' '}
              <Link to="/learn" className="text-accent underline">see all courses on one page</Link>.
            </p>
          </Reveal>
        </div>
        <div className="mt-10">
          <CourseStack />
        </div>
      </section>

      {/* ══ manifesto ══ */}
      <section className="border-y border-line bg-panel/40 py-28">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <p className="font-display text-5xl font-500 leading-[1.05] tracking-tight text-accent sm:text-7xl">read the theory.</p>
          </Reveal>
          <Reveal delay={140}>
            <p className="font-display text-5xl font-500 leading-[1.05] tracking-tight text-stroke sm:text-7xl">break the code.</p>
          </Reveal>
          <Reveal delay={280}>
            <p className="font-display text-5xl font-500 leading-[1.05] tracking-tight text-accent sm:text-7xl">fix it yourself.</p>
          </Reveal>
          <Reveal delay={400}>
            <p className="mt-8 max-w-md leading-relaxed text-fog">
              Nobody became a developer by watching. Every lesson here ends with an
              exercise, and every playground mission checks your code before you move on.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ══ 02 · roadmap as git log ══ */}
      <section className="mx-auto max-w-4xl px-6 py-28">
        <SectionHead index="02" eyebrow="git log --your-future" title="The roadmap is a commit history." />
        <Reveal delay={150}>
          <p className="mt-5 max-w-lg leading-relaxed text-fog">
            Follow it in order — each skill is committed on top of the last. Scroll and watch your history build.
          </p>
        </Reveal>
        <CommitGraph />
      </section>

      {/* ══ 03 · three phases ══ */}
      <section className="border-t border-line bg-panel/40">
        <div className="mx-auto max-w-7xl px-6 py-28">
          <SectionHead index="03" eyebrow="scaffolded, not thrown in the deep end" title="Training wheels come off gradually." />
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {[
              ['The Sandbox', 'Zero setup. Code in the browser playground with micro-steps, auto-checked exercises, and live visualizers for the DOM and the event loop.', '/playground', 'open playground'],
              ['The Workspace', 'Full courses that build up to small projects: a to-do app, API fetching, a 3D showcase. Every lesson has an exercise with a hint and a solution.', '/learn', 'browse courses'],
              ['The Local Repo', 'Work like a developer: install Git, keep your exercise solutions in your own repository, and push them to your GitHub.', '/practice', 'set up your repo'],
            ].map(([title, body, to, cta], i) => (
              <Reveal key={title} delay={i * 120}>
                <Link to={to} className="group flex h-full flex-col rounded-2xl border border-line bg-panel p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-accent/50">
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-fog">[ Phase 0{i + 1} ]</span>
                  <h3 className="mt-3 font-display text-2xl font-500 text-accent">{title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-paper/80">{body}</p>
                  <p className="mt-6 font-mono text-xs text-accent">
                    {cta} <span className="inline-block transition-transform duration-300 group-hover:translate-x-1.5">→</span>
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 04 · terminal CTA ══ */}
      <section className="mx-auto max-w-7xl px-6 py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHead index="04" eyebrow="no excuses left" title="Your first web page is minutes away." />
            <Reveal delay={200}>
              <p className="mt-6 max-w-md leading-relaxed text-fog">
                No installs. No signup. The playground opens, the first mission takes your hand,
                and the XP counter moves as soon as your first step passes its checks. That's it — that's the whole barrier.
              </p>
              <Link to="/playground" className="group mt-8 inline-flex items-center gap-3 rounded-full bg-accent px-7 py-3.5 font-display text-ink transition-transform hover:scale-105">
                Start mission 01
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
              </Link>
            </Reveal>
          </div>
          <Reveal delay={150}>
            <TypingTerminal
              lines={[
                { text: '$ npm create developer@latest' },
                { text: 'Scaffolding your future…', instant: true, tone: 'dim', pause: 420 },
                { text: '✓ curiosity installed', instant: true, tone: 'ok', pause: 200 },
                { text: '✓ 7 tracks linked', instant: true, tone: 'ok', pause: 200 },
                { text: '✓ playground ready', instant: true, tone: 'ok', pause: 420 },
                { text: '$ cd /playground && begin' },
              ]}
            />
          </Reveal>
        </div>
      </section>
    </div>
  )
}
