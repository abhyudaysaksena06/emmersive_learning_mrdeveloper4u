import { Link, NavLink, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { loadProgress } from '../lib/progress.js'
import { reviewQueue } from '../lib/review.js'
import { useAccount } from '../lib/account.js'

const links = [
  { to: '/', label: 'Top', end: true },
  { to: '/learn/git', label: 'Courses' },
  { to: '/playground', label: 'Playground' },
  { to: '/practice', label: 'Practice' },
  { to: '/quizzes', label: 'Quizzes' },
  { to: '/resources', label: 'Resources' },
  { to: '/ai', label: 'AI' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const { ready, user } = useAccount()
  const [xp, setXp] = useState(0)
  const [dueCount, setDueCount] = useState(0)
  const [scrolled, setScrolled] = useState(false)
  const [bump, setBump] = useState(false)

  useEffect(() => {
    const sync = () => {
      setXp(prev => {
        const next = loadProgress().xp
        if (next !== prev) { setBump(true); setTimeout(() => setBump(false), 500) }
        return next
      })
      setDueCount(reviewQueue().due.length)
    }
    sync()
    window.addEventListener('progress-change', sync)
    return () => window.removeEventListener('progress-change', sync)
  }, [pathname]) // questions also become due as time passes, so look again on each page

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`sticky top-0 z-40 border-b bg-ink/90 backdrop-blur transition-all duration-300 ${scrolled ? 'border-line' : 'border-transparent'}`}>
      <nav className={`mx-auto flex max-w-7xl flex-wrap items-center justify-between px-4 transition-all duration-300 sm:px-6 ${scrolled ? 'py-2.5' : 'py-4'}`}>
        <Link to="/" className="group flex items-baseline gap-2">
          <span className="font-display text-lg font-700 tracking-tight text-accent">Immersive</span>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-fog sm:inline md:hidden lg:inline">Learning · V4</span>
        </Link>
        <div className="flex items-center gap-3 font-mono text-xs sm:gap-5 sm:text-[13px]">
          {links.map((l, i) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `link-underline hidden items-baseline gap-1.5 py-1 transition-colors hover:text-accent md:inline-flex ${isActive ? 'is-active text-accent' : 'text-paper/70'}`
              }
            >
              <span className="hidden text-[10px] text-fog lg:inline">0{i + 1}</span>{l.label}
            </NavLink>
          ))}
          {dueCount > 0 && (
            <Link to="/review" className="hidden rounded-full border border-accent/60 px-3 py-1 text-accent transition-colors hover:bg-panel sm:inline-block">
              {dueCount} to review
            </Link>
          )}
          <span className={`ml-1 rounded-full border border-line bg-panel px-3 py-1 text-accent transition-transform duration-300 ${bump ? 'scale-125 border-accent/60' : ''}`}>
            {xp} XP
          </span>
          <NavLink to="/account" className={({ isActive }) => `whitespace-nowrap py-1 transition-colors hover:text-accent ${isActive ? 'text-accent' : 'text-paper/70'}`}>
            {user || !ready ? 'Account' : 'Sign in'}
          </NavLink>
        </div>
        {/* mobile: compact links on their own row */}
        <div className="flex w-full flex-wrap justify-between gap-x-3 font-mono text-xs md:hidden">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => `py-1.5 ${isActive ? 'text-accent' : 'text-paper/70'}`}
            >
              {l.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  )
}
