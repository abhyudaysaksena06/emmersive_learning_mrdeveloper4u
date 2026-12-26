import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Reveal } from '../components/fx.jsx'
import { ErrorText } from '../components/form.jsx'
import { courseMap, courses, lessonCount } from '../data/outline.js'
import { useAccount } from '../lib/account.js'
import { buy, checkPayment } from '../lib/purchase.js'
import { primary, secondary } from '../lib/styles.js'
import { countOnce } from '../lib/usage.js'
import { plan, priceText } from '../../supabase/functions/_shared/plan.js'

const freeNames = plan.freeTracks.map(id => courseMap[id].name).join(', ')
const freeLessons = plan.freeTracks.reduce((n, id) => n + lessonCount(courseMap[id]), 0)
const allLessons = courses.reduce((n, c) => n + lessonCount(c), 0)

function Offer({ name, price, note, points, children }) {
  return (
    <section className="flex flex-col rounded-xl border border-line bg-panel p-6">
      <h2 className="font-display text-2xl font-bold">{name}</h2>
      <p className="mt-3 font-display text-4xl font-bold text-accent">{price}</p>
      <p className="mt-1 text-sm">{note}</p>
      <ul className="mb-6 mt-5 space-y-2">
        {points.map(p => <li key={p} className="flex gap-3"><span aria-hidden className="text-js">▸</span><span>{p}</span></li>)}
      </ul>
      <div className="mt-auto">{children}</div>
    </section>
  )
}

function Buy() {
  const { user, paid } = useAccount()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [pending, setPending] = useState(false)

  if (!plan.onSale) return <p className="font-semibold">Not on sale yet. Until it is, every track is open to everyone.</p>
  if (paid === null) return <p role="status">Checking your plan…</p>
  if (paid) return (
    <>
      <p role="status" className="font-semibold">✓ You have full access.</p>
      <Link to="/account" className={`mt-4 inline-block ${secondary}`}>go to your account</Link>
    </>
  )
  if (!user) return (
    <>
      <p>Your purchase is saved to your account, so sign in or create one first, then come back to this page.</p>
      <Link to="/account" className={`mt-5 inline-block ${primary}`}>Sign in to buy</Link>
    </>
  )

  const pay = async () => {
    setBusy(true)
    setError(null)
    const outcome = await buy(user)
    setBusy(false)
    if (outcome.error) setError(outcome.error)
    setPending(outcome.result === 'pending')
  }
  const checkAgain = async () => {
    setBusy(true)
    if (await checkPayment()) setPending(false)
    setBusy(false)
  }

  if (pending) return (
    <div role="status">
      <p className="leading-relaxed">
        Your payment has not reached us yet. This can take a few minutes, and you don't need to pay again.
        If it takes longer than an hour, <Link to="/support" className="text-accent underline">contact support</Link>.
      </p>
      <button type="button" disabled={busy} onClick={checkAgain} className={`mt-4 ${secondary}`}>{busy ? 'checking…' : 'check again'}</button>
    </div>
  )
  return (
    <>
      <p className="text-sm leading-relaxed">
        By paying you agree to the <Link to="/terms" className="text-accent underline">terms</Link> and
        the <Link to="/refunds" className="text-accent underline">refund policy</Link>.
      </p>
      <ErrorText>{error}</ErrorText>
      <button type="button" disabled={busy} onClick={pay} className={`mt-5 ${primary}`}>{busy ? 'One moment…' : `Pay ${priceText}`}</button>
    </>
  )
}

export default function PricingPage() {
  useEffect(() => countOnce('pricing_opened', 'all'), [])
  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <Reveal>
        <p className="font-mono text-sm text-js">// pricing</p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">
          Start free. <br /><span className="italic text-js">Pay once.</span>
        </h1>
      </Reveal>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <Offer name="Free" price="₹0" note="No account needed" points={[
          `${freeNames}: all ${freeLessons} lessons`,
          'Every playground mission',
          'Quizzes, XP and reviews of missed questions',
        ]}>
          <Link to={`/learn/${plan.freeTracks[0]}`} className={`inline-block ${secondary}`}>start learning</Link>
        </Offer>
        <Offer name={plan.name} price={priceText} note="One payment. It does not renew." points={[
          `All ${courses.length} tracks: ${allLessons} lessons`,
          'New lessons in these tracks as they are added',
          'A certificate for each track you finish, with a link anyone can check',
          `Full refund within ${plan.refundDays} days`,
        ]}>
          <Buy />
        </Offer>
      </div>
    </div>
  )
}
