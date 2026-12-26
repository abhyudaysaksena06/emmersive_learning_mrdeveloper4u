import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../lib/account.js'
import { countOnce } from '../lib/usage.js'
import { plan, priceText } from '../../supabase/functions/_shared/plan.js'
import { card, primary, secondary } from '../lib/styles.js'

export default function LockedTrack({ course, total }) {
  const { user, paid } = useAccount()
  const checking = paid === null

  useEffect(() => { if (!checking) countOnce('track_locked', course.id) }, [checking, course.id])

  if (checking) return <p className="mt-10" role="status">Checking your plan…</p>
  return (
    <div className={card}>
      <h2 className="font-display text-2xl font-bold">This track comes with full access</h2>
      <p className="mt-3 leading-relaxed">
        Get all {total} {course.name} lessons, every other track and certificates for {priceText}.
        You pay once and keep access.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/pricing" className={primary}>See full access</Link>
        <Link to={`/learn/${plan.freeTracks[0]}`} className={secondary}>go to the free lessons</Link>
      </div>
      {!user && (
        <p className="mt-5 text-sm leading-relaxed">
          Already paid? <Link to="/account" className="text-accent underline">Sign in</Link> to open it.
        </p>
      )}
    </div>
  )
}
