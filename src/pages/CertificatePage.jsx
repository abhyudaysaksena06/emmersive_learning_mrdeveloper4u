import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getSupabase } from '../lib/supabase.js'
import { secondary } from '../lib/styles.js'

// Public: anyone with the link can check that a certificate is real.
export default function CertificatePage() {
  const { id } = useParams()
  const [found, setFound] = useState({ status: 'loading' })

  useEffect(() => {
    let current = true
    getSupabase().then(s => s.rpc('get_certificate', { code: id })).then(({ data, error }) => {
      if (error) throw error
      if (current) setFound(data.length ? { status: 'valid', certificate: data[0] } : { status: 'missing' })
    }).catch((e) => {
      console.warn('Could not load the certificate', e)
      if (current) setFound({ status: 'error' })
    })
    return () => { current = false }
  }, [id])

  if (found.status !== 'valid') return (
    <div className="mx-auto max-w-4xl px-6 py-14" role="status">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Certificate</h1>
      <p className="mt-5 leading-relaxed">{{
        loading: 'Loading the certificate…',
        missing: 'There is no certificate with this code. Check that the link is complete.',
        error: 'We could not load this certificate. Check your connection and reload the page.',
      }[found.status]}</p>
    </div>
  )

  const { certificate: c } = found
  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <article className="certificate border-4 border-double border-accent bg-panel px-6 py-14 text-center sm:px-14">
        <p className="font-display text-xl font-bold text-accent">Immersive Learning</p>
        <h1 className="mt-8 font-mono text-sm uppercase tracking-widest">Certificate of completion</h1>
        <p className="mt-6 break-words font-display text-4xl font-bold sm:text-5xl">{c.learner_name}</p>
        <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed">
          completed the <strong>{c.course_name}</strong> track and passed the quiz in all {c.lessons} lessons.
        </p>
        <p className="mt-10">{new Date(c.issued_at).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <p className="mt-2 break-all font-mono text-xs">Check it at {window.location.host}/certificate/{c.id}</p>
      </article>
      <div className="mt-6 flex flex-wrap items-center gap-4 print:hidden">
        <button type="button" onClick={() => window.print()} className={secondary}>print or save as PDF</button>
        <p>✓ This certificate is genuine. <Link to="/" className="text-accent underline">See the course</Link></p>
      </div>
    </div>
  )
}
