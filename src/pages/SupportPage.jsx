import { Link } from 'react-router-dom'
import { Reveal } from '../components/fx.jsx'
import { missing } from '../data/policies.js'
import { primary } from '../lib/styles.js'
import { business, plan } from '../../supabase/functions/_shared/plan.js'

const link = 'text-accent underline'

const questions = [
  ['My progress is gone', <>
    Without an account, progress stays in the browser you used, so look there first. If you have an account, <Link to="/account" className={link}>sign in</Link> and it comes back.
  </>],
  ['I did not get the email to confirm my account or reset my password', <>
    Look in your spam folder, and check that you typed the address correctly. You can ask for another after a few minutes.
  </>],
  ...(plan.onSale ? [
    ['I paid, but the lessons are still locked', <>
      Check that you are signed in with the account you paid with, then reload the page. Some payments take a few minutes. If it is still locked after an hour, write to us and include the payment number from Razorpay's email.
    </>],
    ['I want a refund', <>
      Write to us within {plan.refundDays} days of paying. The <Link to="/refunds" className={link}>refund policy</Link> explains the rest.
    </>],
    ['My name is wrong on my certificate', <>Write to us with the certificate link and the correct name.</>],
  ] : []),
  ['A lesson or exercise looks wrong', <>Write to us with the lesson's name, what you did and what you saw. If it is an exercise, include your code.</>],
]

export default function SupportPage() {
  const subject = encodeURIComponent('Help with Immersive Learning')
  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <Reveal>
        <p className="font-mono text-sm text-js">// support</p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl">Support</h1>
      </Reveal>
      <p className="mt-7 max-w-2xl text-lg leading-relaxed">
        A person reads every message and replies within 48 hours. The common questions are answered below.
      </p>
      <div className="mt-8 max-w-2xl rounded-xl border border-line bg-panel p-6">
        {business.email
          ? <a href={`mailto:${business.email}?subject=${subject}`} className={`inline-block ${primary}`}>Email us</a>
          : null}
        <p className="mt-4 break-words">{missing(business.email, 'support email')}</p>
        <p className="mt-2 break-words text-sm leading-relaxed">
          {missing(business.sellerName, 'seller name')}, {missing(business.address, 'postal address')}
        </p>
      </div>
      {questions.map(([q, a]) => (
        <section key={q} className="mt-10 max-w-2xl">
          <h2 className="font-display text-xl font-bold">{q}</h2>
          <p className="mt-2 leading-relaxed">{a}</p>
        </section>
      ))}
    </div>
  )
}
