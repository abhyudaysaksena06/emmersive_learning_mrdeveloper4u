import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { courses, lessonCount } from '../data/outline.js'
import { useAccount } from '../lib/account.js'
import { courseCompletion } from '../lib/progress.js'
import { claimCertificate, myCertificates } from '../lib/purchase.js'
import { card, primary, secondary } from '../lib/styles.js'
import { plan } from '../../supabase/functions/_shared/plan.js'
import { ErrorText, Field } from './form.jsx'

function ClaimForm({ course, onClaimed }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const claim = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const result = await claimCertificate(course.id, name)
    setBusy(false)
    if (result.error) setError(result.error)
    else onClaimed(result.data.id)
  }

  if (!open) return (
    <button type="button" onClick={() => setOpen(true)} className={secondary} aria-label={`Get your ${course.name} certificate`}>
      get certificate
    </button>
  )
  return (
    <form onSubmit={claim} className="w-full">
      <Field label="Your full name" note="It is printed on the certificate and cannot be changed later."
        autoComplete="name" maxLength={80} value={name} onChange={e => setName(e.target.value)} />
      <ErrorText>{error}</ErrorText>
      <button type="submit" disabled={busy} className={`mt-6 ${primary}`}>{busy ? 'One moment…' : 'Create certificate'}</button>
    </form>
  )
}

// The learner's plan and certificates, on the account page.
export default function PlanCard({ progress }) {
  const { paid } = useAccount()
  const [issued, setIssued] = useState(null)

  useEffect(() => { if (paid) myCertificates().then(setIssued, () => {}) }, [paid])

  if (!plan.onSale || paid === null) return null
  const finished = courses.filter(c => courseCompletion(c.id, lessonCount(c), progress) >= 100)
  return (
    <div className={card}>
      <h2 className="font-display text-xl font-bold">{paid ? plan.name : 'Free plan'}</h2>
      {!paid ? (
        <>
          <p className="mt-2 leading-relaxed">Full access opens every track and gives you a certificate for each one you finish.</p>
          <Link to="/pricing" className={`mt-5 inline-block ${primary}`}>See full access</Link>
        </>
      ) : (
        <>
          <p className="mt-2 leading-relaxed">Every track is open to you.</p>
          <h3 className="mt-6 font-semibold">Certificates</h3>
          {finished.length === 0 && <p className="mt-2 leading-relaxed">Pass every quiz in a track to earn its certificate.</p>}
          <ul className="mt-2 divide-y divide-line">
            {issued && finished.map(c => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>{c.name}</span>
                {issued[c.id]
                  ? <Link to={`/certificate/${issued[c.id]}`} className="text-accent underline">View certificate</Link>
                  : <ClaimForm course={c} onClaimed={id => setIssued(all => ({ ...all, [c.id]: id }))} />}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
