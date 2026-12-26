import { Link, NavLink, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { reviewQueue } from '../lib/review.js'
import { useAccount } from '../lib/account.js'
import { useProgress } from '../lib/usePage.js'
import { useTheme } from '../lib/theme.js'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/learn', label: 'Courses' },
  { to: '/playground', label: 'Playground' },
  { to: '/practice', label: 'Practice' },
  { to: '/quizzes', label: 'Quizzes' },
  { to: '/resources', label: 'Resources' },
  { to: '/ai', label: 'AI' },
]

function ThemeButton() {
  const [dark, toggle] = useTheme()
  return (
    <button type="button" onClick={toggle} aria-pressed={dark} aria-label="Dark mode" title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="flex size-9 items-center justify-center rounded-full text-paper/80 transition-colors hover:bg-panel hover:text-accent">
      <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {dark
          ? <><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" /></>
          : <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />}
      </svg>
    </button>
  )
}

export default function Navbar() {
  const { pathname } = useLocation()
  const { ready, user } = useAccount()
  const progress = useProgress()
  const { xp } = progress
  const [shownXp, setShownXp] = useState(xp)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)
  // worked out on every render, because questions also become due as time passes
  const dueCount = reviewQueue(progress).due.length
  const accountLabel = user || !ready ? 'Account' : 'Sign in'

  // the pill swells for a moment whenever XP comes in
  const bump = xp !== shownXp
  useEffect(() => {
    if (!bump) return
    const timer = setTimeout(() => setShownXp(xp), 500)
    return () => clearTimeout(timer)
  }, [bump, xp])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMenuOpen(false) }, [pathname])
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <header className={`sticky top-0 z-40 border-b bg-ink/95 backdrop-blur transition-colors duration-300 ${scrolled || menuOpen ? 'border-line' : 'border-transparent'}`}>
      {/* the height is fixed, because the lesson menu sticks right below it */}
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-16">
        <Link to="/" className="group flex items-baseline gap-2">
          <span className="font-display text-lg font-700 tracking-tight text-accent">Immersive</span>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.25em] text-fog sm:inline lg:hidden xl:inline">Learning · V4</span>
        </Link>
        <div className="flex items-center gap-2 font-mono text-[13px] lg:gap-5">
          {links.map((l, i) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `link-underline hidden items-baseline gap-1.5 py-1 transition-colors hover:text-accent lg:inline-flex ${isActive ? 'is-active text-accent' : 'text-paper/80'}`
              }
            >
              <span aria-hidden="true" className="hidden text-[11px] text-fog xl:inline">0{i + 1}</span>{l.label}
            </NavLink>
          ))}
          {dueCount > 0 && (
            <Link to="/review" className="hidden whitespace-nowrap rounded-full border border-accent/60 px-3 py-1 text-accent transition-colors hover:bg-panel sm:inline-block">
              {dueCount} to review
            </Link>
          )}
          <Link to="/learn" aria-label={`${xp} XP. See your progress`} title="See your progress"
            className={`whitespace-nowrap rounded-full border bg-panel px-3 py-1 text-accent transition duration-300 hover:border-accent/60 ${bump ? 'scale-125 border-accent/60' : 'border-line'}`}>
            {xp} XP
          </Link>
          <NavLink to="/account" className={({ isActive }) => `hidden whitespace-nowrap py-1 transition-colors hover:text-accent lg:inline ${isActive ? 'text-accent' : 'text-paper/80'}`}>
            {accountLabel}
          </NavLink>
          <ThemeButton />
          <button ref={menuButtonRef} type="button" onClick={() => setMenuOpen(v => !v)} aria-expanded={menuOpen} aria-controls="site-menu"
            className="rounded-lg border border-line bg-panel px-3 py-2 lg:hidden">
            {menuOpen ? '✕ Close' : '☰ Menu'}
          </button>
        </div>
      </nav>
      {menuOpen && (
        <nav id="site-menu" aria-label="Menu" className="absolute inset-x-0 top-full max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-b border-line bg-ink px-4 pb-4 shadow-xl sm:px-6 lg:hidden">
          <ul className="divide-y divide-line">
            {[...links, { to: '/review', label: dueCount ? `Review · ${dueCount} ready` : 'Review' }, { to: '/account', label: accountLabel }].map(l => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end} onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => `flex items-center justify-between py-3 text-base ${isActive ? 'font-semibold text-accent' : ''}`}>
                  {l.label} <span aria-hidden="true" className="text-accent">→</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
