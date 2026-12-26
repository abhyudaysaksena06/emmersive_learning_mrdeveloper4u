import { Link, useLocation } from 'react-router-dom'
import { Marquee } from './fx.jsx'
import { courses } from '../data/outline.js'
import { businessReady } from '../../supabase/functions/_shared/plan.js'

const cols = [
  { label: 'Menu', items: [['Home', '/'], ['Courses', '/learn'], ['Playground', '/playground'], ['Practice', '/practice'], ['Quizzes', '/quizzes'], ['Resources', '/resources'], ['Review', '/review'], ['AI', '/ai'], ['Account', '/account']] },
  { label: 'Tracks', items: courses.map(c => [c.name, `/learn/${c.id}`]) },
  // hidden until the seller's details are filled in, because these pages show them
  ...(businessReady ? [{ label: 'Help', items: [['Pricing', '/pricing'], ['Support', '/support'], ['Privacy', '/privacy'], ['Terms', '/terms'], ['Refunds and delivery', '/refunds']] }] : []),
]

export default function Footer() {
  // the moving band and the big sign-off belong to the homepage; everywhere else they distract
  const home = useLocation().pathname === '/'
  return (
    <footer className="border-t border-line">
      {home && <div className="border-b border-line bg-accent py-2.5">
        <Marquee speed={40}>
          {['learn', 'build', 'break', 'fix', 'commit', 'push', 'repeat'].map(w => (
            <span key={w} className="mx-5 flex items-center gap-5 font-mono text-xs uppercase tracking-[0.25em] text-ink">
              {w} <span className="opacity-60">✳</span>
            </span>
          ))}
        </Marquee>
      </div>}

      <div className="mx-auto max-w-7xl px-6 pb-8 pt-12">
        <div className={`grid gap-10 sm:grid-cols-2 ${businessReady ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
          {cols.map(col => (
            <div key={col.label}>
              <p className="font-mono text-xs text-fog">[{col.label}]</p>
              <ul className="mt-3 space-y-1">
                {col.items.map(([label, to]) => (
                  <li key={label}>
                    <Link to={to} className="link-underline inline-block py-0.5 text-[15px] text-paper/80 transition-colors hover:text-accent">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="font-mono text-xs text-fog">[Built with]</p>
            <p className="mt-3 text-[15px] leading-relaxed text-paper/80">
              tools it teaches —<br />Vite · React · Tailwind
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-fog">[Credit]</p>
            <p className="mt-3 text-[15px] leading-relaxed text-paper/80">
              An immersive, hands-on way to become a web developer.
            </p>
          </div>
        </div>

        {home && <Link to="/playground" className="group mt-16 block" aria-label="Open the playground">
          <p className="text-stroke text-stroke-hover select-none text-center font-display text-[19vw] font-700 leading-[0.85] tracking-tight transition-colors duration-500 lg:text-[15rem]">
            keep learning<span className="text-accent" style={{ WebkitTextStroke: 0 }}>.</span>
          </p>
        </Link>}

        <p className="mt-10 border-t border-line pt-6 text-center font-mono text-xs text-fog">
          $ echo "built by learners, for learners" <span className="cursor-blink text-accent">▊</span>
        </p>
      </div>
    </footer>
  )
}
