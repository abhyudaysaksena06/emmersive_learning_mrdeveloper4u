import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { isPaidTrack, plan } from '../../supabase/functions/_shared/plan.js'
import { courses, lessonCount } from '../data/outline.js'
import { courseCompletion } from '../lib/progress.js'
import { useProgress } from '../lib/usePage.js'
import { TRACK_LOGOS, BrandLogo } from '../lib/logos.jsx'

/* Per-track card atmosphere — one terracotta ramp on cream. */
const THEME = {
  git:        { glow: '#e0a47e', text: 'text-git',      border: 'border-git/40',      chip: 'bg-git/15 text-git' },
  html:       { glow: '#d6845c', text: 'text-html',     border: 'border-html/40',     chip: 'bg-html/15 text-html' },
  css:        { glow: '#cc6a42', text: 'text-css',      border: 'border-css/40',      chip: 'bg-css/15 text-css' },
  javascript: { glow: '#c6512e', text: 'text-js',       border: 'border-js/40',       chip: 'bg-js/15 text-js' },
  react:      { glow: '#b8432e', text: 'text-react',    border: 'border-react/40',    chip: 'bg-react/15 text-react' },
  tailwind:   { glow: '#9e3a2a', text: 'text-tailwind', border: 'border-tailwind/40', chip: 'bg-tailwind/15 text-tailwind' },
  threejs:    { glow: '#843026', text: 'text-threejs',  border: 'border-threejs/40',  chip: 'bg-threejs/15 text-threejs' },
  ai:         { glow: '#b34a55', text: 'text-ai',       border: 'border-ai/40',       chip: 'bg-ai/15 text-ai' },
}

/* Minimal outlined bot glyph for the AI bonus card — no fill, just a themed stroke. */
function BotIcon({ color, size }) {
  return (
    <svg viewBox="0 0 24 24" style={{ width: size, height: size }} aria-hidden="true">
      <g fill="none" stroke={color} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="8" width="16" height="11" rx="3" />
        <path d="M12 8V5" />
        <circle cx="12" cy="3.5" r="1.3" />
        <circle cx="8.5" cy="13.2" r="1.15" fill={color} stroke="none" />
        <circle cx="15.5" cy="13.2" r="1.15" fill={color} stroke="none" />
        <path d="M9 16.5c1.6 1.1 4.4 1.1 6 0" />
        <path d="M2 12.5h2" />
        <path d="M20 12.5h2" />
      </g>
    </svg>
  )
}

function StackCard({ item, i, total, progress }) {
  const reduced = useReducedMotion()
  const theme = THEME[item.id]

  // as the next cards arrive, this one settles back and dims — the stack effect
  // NOTE: useTransform's input breakpoints must stay within [0, 1] — progress
  // (scrollYProgress) never exceeds that range, and on some browsers Framer
  // Motion hands these breakpoints straight to the native Web Animations API
  // as keyframe offsets, which throws "Offsets must be in the range [0,1]"
  // if a breakpoint goes past 1 (it did here for the last card).
  const targetScale = 1 - (total - 1 - i) * 0.045
  const scale = useTransform(progress, [i / total, 1], [1, targetScale])
  const veil = useTransform(
    progress,
    [Math.min(1, (i + 0.55) / total), Math.min(1, (i + 1.15) / total)],
    [0, 0.55]
  )

  return (
    <div className="sticky top-0 flex h-screen items-center justify-center px-3 sm:px-6">
      <motion.div
        style={{ scale: reduced ? 1 : scale, top: `calc(3.5vh + ${i * 14}px)` }}
        className={`relative h-[78vh] w-full max-w-6xl overflow-hidden rounded-3xl border ${theme.border} bg-panel`}
      >
        {/* atmosphere: brand glow + faint grid */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{ background: `radial-gradient(900px circle at 78% 30%, ${theme.glow}1f, transparent 60%), radial-gradient(700px circle at 10% 90%, ${theme.glow}12, transparent 55%)` }}
        />
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: 'linear-gradient(var(--color-paper) 1px, transparent 1px), linear-gradient(90deg, var(--color-paper) 1px, transparent 1px)', backgroundSize: '56px 56px' }}
        />
        {/* colossal ghost index */}
        <span aria-hidden className="pointer-events-none absolute -bottom-14 -left-2 select-none font-display text-[11rem] font-700 leading-none text-paper/[0.07] sm:text-[17rem]">
          {item.index}
        </span>

        <div className="relative z-10 flex h-full flex-col justify-between gap-6 p-7 sm:p-12 lg:flex-row lg:items-center">
          {/* left: the words */}
          <div className="max-w-xl">
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono text-sm text-fog"
            >
              {'// track '}{item.index} — {item.level}
            </motion.p>
            <motion.h3
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className={`mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl ${theme.text}`}
            >
              {item.name}
            </motion.h3>
            <motion.p
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 text-base leading-relaxed text-paper/80 sm:text-lg"
            >
              {item.tagline}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <span className={`rounded-full px-3.5 py-1.5 font-mono text-xs ${theme.chip}`}>{item.meta}</span>
              {item.pct > 0 && (
                <span className="rounded-full border border-line px-3.5 py-1.5 font-mono text-xs text-fog">{item.pct}% complete</span>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link
                to={item.to}
                aria-label={`${item.cta}: ${item.name}`}
                className="group mt-9 inline-flex items-center gap-3 rounded-full bg-accent px-7 py-3.5 font-display text-ink transition-transform duration-300 hover:scale-105"
              >
                {item.cta}
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1.5">→</span>
              </Link>
            </motion.div>
          </div>

          {/* right: the mark(s) */}
          <div className="flex items-center justify-center gap-8 lg:flex-1">
            {item.logos ? item.logos.map(({ icon, color }, li) => (
              <motion.div
                key={icon.title}
                animate={reduced ? {} : { y: [0, -14, 0], rotate: [0, li % 2 ? -2.5 : 2.5, 0] }}
                transition={{ repeat: Infinity, duration: 5.5 + li, ease: 'easeInOut' }}
              >
                <BrandLogo icon={icon} color={color} size={item.logos.length > 1 ? 'clamp(90px, 16vw, 190px)' : 'clamp(130px, 24vw, 270px)'} glow />
              </motion.div>
            )) : (
              <motion.div
                animate={reduced ? {} : { y: [0, -14, 0] }}
                transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
                style={{ filter: `drop-shadow(0 0 42px ${theme.glow}66)` }}
              >
                <BotIcon color={theme.glow} size="clamp(130px, 24vw, 270px)" />
              </motion.div>
            )}
          </div>
        </div>

        {/* dim veil while buried under the next card */}
        <motion.div aria-hidden style={{ opacity: reduced ? 0 : veil }} className="pointer-events-none absolute inset-0 z-20 bg-ink" />
      </motion.div>
    </div>
  )
}

export default function CourseStack() {
  const ref = useRef(null)
  useProgress() // draws the cards again when progress arrives from the account
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  const items = [
    ...courses.map((c, i) => ({
      id: c.id,
      index: String(i + 1).padStart(2, '0'),
      name: c.name,
      tagline: c.tagline,
      level: c.level,
      meta: `${lessonCount(c)} lessons${plan.onSale ? (isPaidTrack(c.id) ? ' · full access' : ' · free') : ''}`,
      pct: courseCompletion(c.id, lessonCount(c)),
      to: `/learn/${c.id}`,
      cta: courseCompletion(c.id, lessonCount(c)) > 0 ? 'Continue the track' : 'Start the track',
      logos: TRACK_LOGOS[c.id],
    })),
    {
      id: 'ai',
      index: '∞',
      name: 'AI × Development',
      tagline: 'Use AI as a tutor, pair programmer and reviewer — without letting it think for you.',
      level: 'bonus track',
      meta: 'workflow guide',
      pct: 0,
      to: '/ai',
      cta: 'Read the workflow',
      logos: null,
    },
  ]

  return (
    <div ref={ref} className="relative">
      {items.map((item, i) => (
        <StackCard key={item.id} item={item} i={i} total={items.length} progress={scrollYProgress} />
      ))}
    </div>
  )
}
