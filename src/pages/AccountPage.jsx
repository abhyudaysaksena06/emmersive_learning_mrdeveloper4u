import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Reveal } from '../components/fx.jsx'
import { loadProgress } from '../lib/progress.js'
import { signInProviders } from '../lib/supabase.js'
import {
  changePassword, connect, deleteAccount, sendReset, signIn, signInWith, signOut, signUp, syncNow, useAccount,
} from '../lib/account.js'
import { usePageTitle } from '../lib/usePage.js'

const PROVIDER_NAMES = { github: 'GitHub', google: 'Google' }
const primary = 'rounded-lg bg-accent px-5 py-2.5 font-display font-semibold text-ink transition hover:scale-105 disabled:opacity-40 disabled:hover:scale-100'
const secondary = 'rounded-lg border border-line bg-panel px-4 py-2 font-mono text-xs transition hover:bg-panel2 disabled:opacity-40'
const card = 'mt-10 max-w-xl rounded-xl border border-line bg-panel p-6'

function Field({ label, note, ...input }) {
  const id = useId()
  return (
    <div className="mt-5">
      <label htmlFor={id} className="font-semibold">{label}</label>
      {note && <p id={`${id}-note`} className="mt-1 text-sm">{note}</p>}
      <input id={id} aria-describedby={note ? `${id}-note` : undefined} required {...input}
        className="mt-2 w-full rounded-lg border border-paper/60 bg-ink px-4 py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" />
    </div>
  )
}

const ErrorText = ({ children }) => (
  <p role="alert" className={children ? 'mt-5 font-semibold' : undefined}>{children && <>✗ {children}</>}</p>
)

// Runs one account action at a time and keeps the message it came back with.
function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const run = async (action) => {
    setBusy(true)
    setError(null)
    const message = await action()
    setBusy(false)
    setError(message)
    return !message
  }
  return { busy, error, run, clear: () => setError(null) }
}

const MODES = {
  signIn: { title: 'Sign in', button: 'Sign in' },
  signUp: { title: 'Create an account', button: 'Create account' },
  reset: { title: 'Reset your password', button: 'Email me a link' },
}

function SignedOut() {
  const [mode, setMode] = useState('signIn')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [sent, setSent] = useState(false)
  const [providers, setProviders] = useState([])
  const { busy, error, run, clear } = useAction()

  useEffect(() => { signInProviders().then(setProviders, () => {}) }, [])

  const switchTo = (next) => { setMode(next); setPassword(''); setSent(false); clear() }

  const submit = async (e) => {
    e.preventDefault()
    if (mode === 'signIn') run(() => signIn(email, password))
    else if (await run(() => mode === 'signUp' ? signUp(email, password) : sendReset(email))) setSent(true)
  }

  // Never says whether the address already has an account.
  if (sent) return (
    <div className={card} role="status">
      <h2 className="font-display text-2xl font-bold">Check your email</h2>
      <p className="mt-3 leading-relaxed">
        {mode === 'signUp'
          ? <>We sent a link to <strong className="break-words">{email}</strong>. Open it to finish creating your account. If you already have one, sign in instead.</>
          : <>If <strong className="break-words">{email}</strong> has an account, a link to choose a new password is on its way.</>}
      </p>
      <button type="button" onClick={() => switchTo('signIn')} className={`mt-5 ${secondary}`}>back to sign in</button>
    </div>
  )

  return (
    <div className={card}>
      <h2 className="font-display text-2xl font-bold">{MODES[mode].title}</h2>

      {mode !== 'reset' && providers.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-3 border-b border-line pb-6">
          {providers.map(p => (
            <button key={p} type="button" disabled={busy} onClick={() => run(() => signInWith(p))} className={primary}>
              Continue with {PROVIDER_NAMES[p]}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={submit}>
        <Field label="Email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
        {mode !== 'reset' && (
          <Field label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)}
            {...(mode === 'signUp'
              ? { note: 'At least 8 characters.', minLength: 8, autoComplete: 'new-password' }
              : { autoComplete: 'current-password' })} />
        )}
        <ErrorText>{error}</ErrorText>
        <button type="submit" disabled={busy} className={`mt-6 ${primary}`}>{busy ? 'One moment…' : MODES[mode].button}</button>
      </form>

      <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
        {mode !== 'signIn' && <button type="button" onClick={() => switchTo('signIn')} className={secondary}>I have an account</button>}
        {mode !== 'signUp' && <button type="button" onClick={() => switchTo('signUp')} className={secondary}>create an account</button>}
        {mode === 'signIn' && <button type="button" onClick={() => switchTo('reset')} className={secondary}>forgot password?</button>}
      </div>
    </div>
  )
}

function NewPassword() {
  const [password, setPassword] = useState('')
  const { busy, error, run } = useAction()
  return (
    <form className={card} onSubmit={(e) => { e.preventDefault(); run(() => changePassword(password)) }}>
      <h2 className="font-display text-2xl font-bold">Choose a new password</h2>
      <Field label="New password" note="At least 8 characters." type="password" autoComplete="new-password" minLength={8}
        value={password} onChange={e => setPassword(e.target.value)} />
      <ErrorText>{error}</ErrorText>
      <button type="submit" disabled={busy} className={`mt-6 ${primary}`}>{busy ? 'One moment…' : 'Save password'}</button>
    </form>
  )
}

const SYNC_TEXT = {
  idle: 'Connecting to your account…',
  saving: 'Saving your progress…',
  saved: '✓ Your progress is saved to your account.',
  error: '✗ We could not save your latest progress. It is safe in this browser, and we will try again.',
}

function SignedIn({ user, sync }) {
  const [progress, setProgress] = useState(loadProgress)
  const [confirming, setConfirming] = useState(false)
  const { busy, error, run } = useAction()

  useEffect(() => {
    const refresh = () => setProgress(loadProgress())
    window.addEventListener('progress-change', refresh)
    return () => window.removeEventListener('progress-change', refresh)
  }, [])

  return (
    <>
      <div className={card}>
        <h2 className="font-display text-2xl font-bold">You're signed in</h2>
        <p className="mt-2 break-words">{user.email}</p>
        <p className="mt-5">{Object.keys(progress.done).length} lessons completed · {progress.xp} XP</p>
        <p role="status" className="mt-2 leading-relaxed">{SYNC_TEXT[sync]}</p>
        <ErrorText>{error}</ErrorText>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/learn" className={primary}>Keep learning</Link>
          {sync === 'error' && <button type="button" onClick={syncNow} className={secondary}>try saving again</button>}
          <button type="button" disabled={busy} onClick={() => run(signOut)} className={secondary}>sign out</button>
        </div>
        <p className="mt-5 text-sm leading-relaxed">Signing out clears your progress from this browser. It comes back when you sign in again.</p>
      </div>

      <div className={card}>
        <h2 className="font-display text-xl font-bold">Delete account</h2>
        <p className="mt-2 leading-relaxed">This removes your account, progress and playground code for good.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {confirming ? (
            <>
              <button type="button" disabled={busy} onClick={() => run(deleteAccount)} className={primary}>Yes, delete everything</button>
              <button type="button" disabled={busy} onClick={() => setConfirming(false)} className={secondary}>keep my account</button>
            </>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} className={secondary}>delete my account</button>
          )}
        </div>
      </div>
    </>
  )
}

export default function AccountPage() {
  usePageTitle('Account')
  const { ready, user, sync, recovering } = useAccount()

  // Also finishes a sign-in that arrives from an email link or GitHub.
  useEffect(() => { connect().catch(() => {}) }, [])

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <Reveal>
        <p className="font-mono text-sm text-js">// your account</p>
        <h1 className="mt-3 font-display text-[clamp(2.4rem,13vw,3rem)] font-bold leading-[1.02] tracking-tight sm:text-7xl">
          Learn here. <br /><span className="italic text-js">Continue anywhere.</span>
        </h1>
      </Reveal>
      <p className="mt-7 max-w-2xl text-lg leading-relaxed text-fog">
        An account keeps your lessons, XP and playground code in step on every device.
        You can keep learning without one; your progress then stays in this browser.
      </p>
      {!ready ? <p className="mt-10" role="status">Loading your account…</p>
        : !user ? <SignedOut />
        : recovering ? <NewPassword />
        : <SignedIn user={user} sync={sync} />}
    </div>
  )
}
