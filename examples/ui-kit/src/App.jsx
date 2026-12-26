import { useState } from 'react'
import { Alert } from './components/Alert'
import { Badge } from './components/Badge'
import { Button } from './components/Button'
import { Card, CardRow, CardTitle } from './components/Card'
import { Dialog } from './components/Dialog'
import { Field } from './components/Field'
import { Switch } from './components/Switch'
import { Tabs } from './components/Tabs'
import { ThemeToggle } from './components/ThemeToggle'

const VARIANTS = ['primary', 'secondary', 'ghost', 'danger']
const SIZES = ['sm', 'md', 'lg']

function Section({ title, children }) {
  return (
    <section className="grid gap-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function App() {
  const [confirming, setConfirming] = useState(false)
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState()
  const [updates, setUpdates] = useState(true)

  const submit = (event) => {
    event.preventDefault()
    setEmailError(email.includes('@') ? undefined : 'Enter an email address, like ada@example.com.')
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-12 px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">UI kit</h1>
          <p className="mt-1 text-muted">Eight components, two themes, one set of tokens.</p>
        </div>
        <ThemeToggle />
      </header>

      <main className="grid gap-12">
        <Section title="Buttons">
          <Card className="grid gap-4">
            {SIZES.map((size) => (
              <div key={size} className="flex flex-wrap items-center gap-3">
                {VARIANTS.map((variant) => (
                  <Button key={variant} variant={variant} size={size}>
                    {variant} {size}
                  </Button>
                ))}
              </div>
            ))}
            <div>
              <Button disabled>Disabled</Button>
            </div>
          </Card>
        </Section>

        <Section title="Badges and alerts">
          <div className="flex flex-wrap gap-2">
            <Badge>Draft</Badge>
            <Badge tone="accent">New</Badge>
            <Badge tone="success">Paid</Badge>
            <Badge tone="danger">Overdue</Badge>
          </div>
          <Alert title="Your trial ends on Friday">Add a card to keep your projects.</Alert>
          <Alert tone="success" title="Saved">
            Your changes are live.
          </Alert>
        </Section>

        <Section title="Cards that fit their space">
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-2">
              <CardRow>
                <CardTitle>Wide card</CardTitle>
                <Button size="sm">Open</Button>
              </CardRow>
            </Card>
            <Card>
              <CardRow>
                <CardTitle>Narrow card</CardTitle>
                <Button size="sm">Open</Button>
              </CardRow>
            </Card>
          </div>
        </Section>

        <Section title="Form">
          <Card>
            <form noValidate onSubmit={submit} className="grid gap-5">
              <Field
                label="Email"
                type="email"
                autoComplete="email"
                hint="We only use this to sign you in."
                error={emailError}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <Switch label="Send me product updates" checked={updates} onChange={setUpdates} />
              <Button type="submit" className="w-full sm:w-auto sm:justify-self-start">
                Continue
              </Button>
            </form>
          </Card>
        </Section>

        <Section title="Tabs">
          <Card>
            <Tabs
              label="Account"
              items={[
                { id: 'profile', label: 'Profile', content: 'Your name and photo.' },
                { id: 'billing', label: 'Billing', content: 'Your plan and receipts.' },
                { id: 'team', label: 'Team', content: 'People who can edit.' },
              ]}
            />
          </Card>
        </Section>

        <Section title="Dialog">
          <div>
            <Button variant="danger" onClick={() => setConfirming(true)}>
              Delete project
            </Button>
          </div>
          <Dialog
            open={confirming}
            onClose={() => setConfirming(false)}
            title="Delete this project?"
          >
            <p className="mt-2 text-sm text-muted">This removes every file. You cannot undo it.</p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                Keep it
              </Button>
              <Button variant="danger" onClick={() => setConfirming(false)}>
                Delete
              </Button>
            </div>
          </Dialog>
        </Section>
      </main>
    </div>
  )
}
