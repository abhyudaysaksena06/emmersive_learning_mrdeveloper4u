import { Link } from 'react-router-dom'
import { usePageTitle } from '../lib/usePage.js'
import { primary } from '../lib/styles.js'

export default function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <p className="font-mono text-sm text-js">// error 404</p>
      <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">Page not found</h1>
      <p className="mt-7 max-w-2xl text-lg leading-relaxed">
        This address does not lead anywhere. The page may have moved, or the link may have a typo.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-5">
        <Link to="/learn" className={primary}>See all courses</Link>
        <Link to="/" className="text-accent underline">Go to the homepage</Link>
      </div>
    </div>
  )
}
