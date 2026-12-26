// React lessons: controlled forms, validation and React 19 form actions.
export const formsControlled = {
  id: 'forms-controlled',
  title: 'Forms with many fields',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Forms are where users give you data, so they are where most business happens: sign up, order, search, settings. You know how to control one input. This lesson does it for every kind of field, without a mess of separate states.' },
    { t: 'h', text: 'One object for the whole form' },
    { t: 'code', lang: 'jsx', code: `const EMPTY = { name: '', plan: 'free', seats: '1', terms: false }

function SignupForm({ onSubmit }) {
  const [form, setForm] = useState(EMPTY)

  function handleChange(e) {
    const { name, type, value, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form) }}>
      …
    </form>
  )
}`, explain: [
      'EMPTY — the starting values, outside the component, so a reset is setForm(EMPTY)',
      '[name] — the name of the input picks the property that changes',
      "type === 'checkbox' ? checked : value — a checkbox keeps its answer in checked, everything else in value",
    ]},
    { t: 'h', text: 'Every kind of field' },
    { t: 'code', lang: 'jsx', code: `<input name="name" value={form.name} onChange={handleChange} />

<select name="plan" value={form.plan} onChange={handleChange}>
  <option value="free">Free</option>
  <option value="team">Team</option>
</select>

<textarea name="notes" value={form.notes} onChange={handleChange} />

<input type="checkbox" name="terms" checked={form.terms} onChange={handleChange} />

<input type="radio" name="size" value="s" checked={form.size === 's'} onChange={handleChange} />
<input type="radio" name="size" value="m" checked={form.size === 'm'} onChange={handleChange} />`, explain: [
      '<select value={…}> — the chosen option is set on the select, not with selected on an option',
      '<textarea value={…} /> — the text is a prop, not something between the tags',
      'checked={form.terms} — for checkboxes and radio buttons, control checked',
    ]},
    { t: 'h', text: 'Numbers are text' },
    { t: 'p', text: 'e.target.value is always text, also with type="number". Keep it as text while someone is typing, because the empty field has to be allowed, and convert it when you use it: Number(form.seats). If you convert on every key press, you cannot clear the field or type "1." on the way to "1.5".' },
    { t: 'h', text: 'Fields that depend on others' },
    { t: 'code', lang: 'jsx', code: `{form.plan === 'team' && (
  <label>Seats <input name="seats" type="number" min="2" value={form.seats} onChange={handleChange} /></label>
)}

const price = form.plan === 'team' ? Number(form.seats) * 9 : 0` },
    { t: 'h', text: 'Controlled or not?' },
    { t: 'p', text: 'You can also let the browser keep the values and read them once on submit. Then the inputs have a name but no value, and there is no state at all.' },
    { t: 'code', lang: 'jsx', code: `function handleSubmit(e) {
  e.preventDefault()
  const data = Object.fromEntries(new FormData(e.target))
  onSubmit(data)
}

<input name="email" type="email" defaultValue={user.email} />`, explain: [
      'new FormData(e.target) — collects every field of the form that has a name',
      'defaultValue — a starting value the visitor can change freely; value would lock the field',
    ]},
    { t: 'list', items: [
      'Use state if the page reacts while typing: live prices, character counts, fields that appear',
      'Use FormData if you only need the values at the end. It is less code',
    ]},
    { t: 'p', text: 'The warning "changing an uncontrolled input to be controlled" means a value was undefined first and got a value later. Start with an empty string instead.' },
    { t: 'tip', text: 'Every field needs a label. Wrap the input in <label>, or connect them with htmlFor and id. When the same form can appear twice on a page, make the ids with the useId hook.' },
  ],
  exercise: {
    task: 'Build a booking form. Fields: "Name", "Room" (single for €80 or double for €120), "Nights" (a number, starting at 1) and a checkbox "Breakfast" (€10 per night). Show "Total: €…" while the visitor changes things; an empty Nights counts as 0. When the form is sent, show: Booked for Ada, 3 nights.',
    hint: 'Keep nights as text and use Number(form.nights) in the calculation: (roomPrice + (breakfast ? 10 : 0)) * Number(form.nights). A second state, booked, holds the message.',
    file: 'app.jsx',
    starter: `import { useState } from 'react'

const PRICES = { single: 80, double: 120 }

export default function BookingForm() {
  const [form, setForm] = useState({ name: '', room: 'single', nights: '1', breakfast: false })

  return (
    <form>
      <label>Name <input name="name" /></label>
      <label>
        Room{' '}
        <select name="room">
          <option value="single">Single</option>
          <option value="double">Double</option>
        </select>
      </label>
      <label>Nights <input name="nights" type="number" min="1" /></label>
      <label><input name="breakfast" type="checkbox" /> Breakfast</label>
      <p>Total: €80</p>
      <button>Book</button>
    </form>
  )
}`,
    tests: [
      { id: 'forms-controlled-1', label: 'a double room for 3 nights costs €360', expr: `(async () => { await $.choose('Room', 'double'); await $.fill('Nights', '3'); return $.text().includes('Total: €360') })()` },
      { id: 'forms-controlled-2', label: 'breakfast adds €10 per night', expr: `(async () => { await $.fill('Nights', '2'); await $.click($.field('Breakfast')); return $.field('Breakfast').checked && $.text().includes('Total: €180') })()` },
      { id: 'forms-controlled-3', label: 'the Nights field can be emptied, and the total is then €0', expr: `(async () => { await $.fill('Nights', ''); return $.field('Nights').value === '' && $.text().includes('Total: €0') })()` },
      { id: 'forms-controlled-4', label: 'booking shows the name and the nights', expr: `(async () => { await $.fill('Name', 'Ada'); await $.fill('Nights', '3'); await $.click('Book'); return $.sees('Booked for Ada, 3 nights') })()` },
    ],
    solution: `import { useState } from 'react'

const PRICES = { single: 80, double: 120 }

export default function BookingForm() {
  const [form, setForm] = useState({ name: '', room: 'single', nights: '1', breakfast: false })
  const [booked, setBooked] = useState('')

  function handleChange(e) {
    const { name, type, value, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    setBooked(\`Booked for \${form.name}, \${form.nights} nights\`)
  }

  const total = (PRICES[form.room] + (form.breakfast ? 10 : 0)) * Number(form.nights)

  return (
    <form onSubmit={handleSubmit}>
      <label>Name <input name="name" value={form.name} onChange={handleChange} /></label>
      <label>
        Room{' '}
        <select name="room" value={form.room} onChange={handleChange}>
          <option value="single">Single</option>
          <option value="double">Double</option>
        </select>
      </label>
      <label>Nights <input name="nights" type="number" min="1" value={form.nights} onChange={handleChange} /></label>
      <label><input name="breakfast" type="checkbox" checked={form.breakfast} onChange={handleChange} /> Breakfast</label>
      <p>Total: €{total}</p>
      <button>Book</button>
      {booked && <p role="status">{booked}</p>}
    </form>
  )
}`,
  },
}

export const formsValidation = {
  id: 'forms-validation',
  title: 'Validation people can live with',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Everyone has met the form that turns red after the first letter, or the one that says "invalid input" and leaves you guessing. Good validation speaks at the right moment, next to the right field, and says what to do.' },
    { t: 'h', text: 'The rules are a plain function' },
    { t: 'p', text: 'Put the rules outside the component. They take the values and return the errors. That is easy to read and easy to test.' },
    { t: 'code', lang: 'jsx', code: `function validate(form) {
  const errors = {}
  if (!form.email.trim()) errors.email = 'Enter your email address'
  else if (!form.email.includes('@')) errors.email = 'An email address needs an @'
  if (form.password.length < 8) errors.password = 'Use at least 8 characters'
  return errors
}`, explain: [
      'const errors = {} — an empty object means everything is fine',
      "'Enter your email address' — says what to do, not only that something is wrong",
    ]},
    { t: 'h', text: 'When to show an error' },
    { t: 'p', text: 'Calculate the errors on every render, but show one only after the visitor has left that field, or has tried to send the form. For that you need to know which fields were touched.' },
    { t: 'code', lang: 'jsx', code: `const [form, setForm] = useState({ email: '', password: '' })
const [touched, setTouched] = useState({})

const errors = validate(form)
const shown = (name) => touched[name] ? errors[name] : undefined

function handleSubmit(e) {
  e.preventDefault()
  setTouched({ email: true, password: true })
  const first = Object.keys(errors)[0]
  if (first) {
    e.target.elements[first].focus()
    return
  }
  onSubmit(form)
}`, explain: [
      'const errors = validate(form) — calculated, not stored, so it can never be out of date',
      'touched[name] ? … — a message only for fields the visitor has been to',
      'setTouched({ email: true, … }) — after pressing send, every problem may be shown',
      'e.target.elements[first].focus() — takes the visitor to the first thing to fix',
    ]},
    { t: 'p', text: 'As soon as the value is right, the message disappears while typing, because errors is calculated again. That feels helpful, and you got it for free.' },
    { t: 'h', text: 'A field that everyone can use' },
    { t: 'code', lang: 'jsx', code: `function Field({ label, name, error, ...inputProps }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? \`\${id}-error\` : undefined}
        {...inputProps}
      />
      {error && <p id={\`\${id}-error\`}>{error}</p>}
    </div>
  )
}`, explain: [
      'useId() — a unique id for this copy of the component, so two forms never clash',
      'aria-invalid={!!error} — tells screen readers, and gives your CSS something to style',
      'aria-describedby — makes a screen reader read the error together with the field',
      '{...inputProps} — value, onChange, onBlur and type all reach the input',
    ]},
    { t: 'code', lang: 'jsx', code: `<Field
  label="Email"
  name="email"
  type="email"
  value={form.email}
  error={shown('email')}
  onChange={handleChange}
  onBlur={() => setTouched({ ...touched, email: true })}
/>` },
    { t: 'h', text: 'Errors from the server' },
    { t: 'p', text: 'Some things only the server knows, such as "this address already has an account". Keep those in their own state, show them in the same place, and clear them when the field changes. The server must repeat every check anyway, because anyone can send it data without your form.' },
    { t: 'h', text: 'Libraries' },
    { t: 'p', text: 'For large forms many teams use React Hook Form, often with Zod for the rules. They do what you see here with less code. Knowing how it works underneath is what lets you fix it when it does not.' },
    { t: 'tip', text: 'Do not disable the send button while the form has errors. People cannot see why it is grey. Let them press it, and then show what is missing.' },
  ],
  exercise: {
    task: 'Finish the sign-up form with "Email" and "Password". Rules: the email needs an @ ("Enter an email address with an @"), the password 8 characters ("Use at least 8 characters"). An error appears after leaving the field or after "Sign up", and disappears once the value is right. The input gets aria-invalid. Sending with errors moves the focus to the first wrong field; without errors it shows "Welcome!".',
    hint: 'Follow the lesson: errors = validate(form) on each render, touched as state, onBlur on each field. Add noValidate to the form, so that the browser does not show its own messages first.',
    file: 'app.jsx',
    starter: `import { useId, useState } from 'react'

function validate(form) {
  return {}
}

function Field({ label, error, ...inputProps }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input id={id} {...inputProps} />
      {error && <p>{error}</p>}
    </div>
  )
}

export default function SignUp() {
  const [form, setForm] = useState({ email: '', password: '' })

  function handleSubmit(e) {
    e.preventDefault()
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Field label="Email" name="email" type="email" value={form.email}
        onChange={e => setForm({ ...form, email: e.target.value })} />
      <Field label="Password" name="password" type="password" value={form.password}
        onChange={e => setForm({ ...form, password: e.target.value })} />
      <button>Sign up</button>
    </form>
  )
}`,
    tests: [
      { id: 'forms-validation-1', label: 'no error while typing, but one after leaving the field', expr: `(async () => { await $.fill('Email', 'ada'); const quiet = !$.text().includes('with an @'); await $.user.tab(); await $.wait(30); return quiet && $.text().includes('Enter an email address with an @') && !$.text().includes('at least 8') && $.field('Email').getAttribute('aria-invalid') === 'true' })()` },
      { id: 'forms-validation-2', label: 'the error disappears once the value is right', expr: `(async () => { await $.fill('Email', 'ada'); await $.user.tab(); await $.wait(30); const shown = $.text().includes('with an @'); await $.user.type($.field('Email'), '@x.org'); await $.wait(30); return shown && !$.text().includes('with an @') && $.field('Email').getAttribute('aria-invalid') !== 'true' })()` },
      { id: 'forms-validation-3', label: 'sending an empty form shows both errors and focuses Email', expr: `(async () => { await $.click('Sign up'); return $.text().includes('with an @') && $.text().includes('at least 8') && document.activeElement === $.field('Email') && !$.text().includes('Welcome') })()` },
      { id: 'forms-validation-4', label: 'with only a short password, the focus goes there', expr: `(async () => { await $.fill('Email', 'ada@x.org'); await $.fill('Password', 'short'); await $.click('Sign up'); return document.activeElement === $.field('Password') && !$.text().includes('Welcome') })()` },
      { id: 'forms-validation-5', label: 'good values show "Welcome!"', expr: `(async () => { await $.fill('Email', 'ada@x.org'); await $.fill('Password', 'long enough'); await $.click('Sign up'); return $.sees('Welcome!') })()` },
    ],
    solution: `import { useId, useState } from 'react'

function validate(form) {
  const errors = {}
  if (!form.email.includes('@')) errors.email = 'Enter an email address with an @'
  if (form.password.length < 8) errors.password = 'Use at least 8 characters'
  return errors
}

function Field({ label, error, ...inputProps }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? \`\${id}-error\` : undefined}
        {...inputProps}
      />
      {error && <p id={\`\${id}-error\`}>{error}</p>}
    </div>
  )
}

export default function SignUp() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [touched, setTouched] = useState({})
  const [isDone, setIsDone] = useState(false)

  const errors = validate(form)

  function handleSubmit(e) {
    e.preventDefault()
    setTouched({ email: true, password: true })
    const first = Object.keys(errors)[0]
    if (first) {
      e.target.elements[first].focus()
      return
    }
    setIsDone(true)
  }

  if (isDone) return <p role="status">Welcome!</p>

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Field label="Email" name="email" type="email" value={form.email}
        error={touched.email && errors.email}
        onBlur={() => setTouched({ ...touched, email: true })}
        onChange={e => setForm({ ...form, email: e.target.value })} />
      <Field label="Password" name="password" type="password" value={form.password}
        error={touched.password && errors.password}
        onBlur={() => setTouched({ ...touched, password: true })}
        onChange={e => setForm({ ...form, password: e.target.value })} />
      <button>Sign up</button>
    </form>
  )
}`,
  },
}

export const formActions = {
  id: 'form-actions',
  title: 'Form actions in React 19',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Sending a form always needs the same parts: stop the reload, collect the values, show that it is busy, handle an error, clear the fields. Since React 19 a form can take an async function as its action, and React does most of that for you.' },
    { t: 'code', lang: 'jsx', code: `function CommentForm() {
  async function send(formData) {
    await saveComment(formData.get('text'))
  }

  return (
    <form action={send}>
      <label>Comment <textarea name="text" required /></label>
      <SubmitButton />
    </form>
  )
}`, explain: [
      'action={send} — a function instead of an address; no onSubmit and no preventDefault',
      "formData.get('text') — the values arrive as FormData, found by the name of each field",
      'required — the browser still checks this before your function runs',
    ]},
    { t: 'p', text: 'When the action finishes without an error, React empties the fields that are not controlled by state.' },
    { t: 'h', text: 'useActionState: the result and the waiting' },
    { t: 'code', lang: 'jsx', code: `import { useActionState } from 'react'

function NewsletterForm() {
  const [state, submit, isPending] = useActionState(
    async (previous, formData) => {
      const email = formData.get('email')
      const result = await subscribe(email)
      if (!result.ok) return { error: 'This address is already on the list.', email }
      return { success: true }
    },
    { error: null },
  )

  if (state.success) return <p role="status">Check your inbox.</p>

  return (
    <form action={submit}>
      <label>Email <input name="email" type="email" defaultValue={state.email} /></label>
      <button disabled={isPending}>{isPending ? 'Sending…' : 'Subscribe'}</button>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  )
}`, explain: [
      'async (previous, formData) => … — your action; it gets the last result first, then the form values',
      'return { error, email } — whatever you return becomes the new state',
      '[state, submit, isPending] — the result, the function to give to the form, and whether it is running',
      'defaultValue={state.email} — fills the field again after an error, because React has emptied it',
    ]},
    { t: 'p', text: 'Errors you expect, such as a taken address, are values you return. An error you throw is a different matter: it goes to the nearest error boundary, which you will meet later.' },
    { t: 'h', text: 'useFormStatus: a button that knows' },
    { t: 'p', text: 'A shared button component can find out by itself whether the form around it is being sent.' },
    { t: 'code', lang: 'jsx', code: `import { useFormStatus } from 'react-dom'

function SubmitButton({ children }) {
  const { pending } = useFormStatus()
  return <button disabled={pending}>{pending ? 'Working…' : children}</button>
}` },
    { t: 'p', text: 'It must be a component inside the form. In the same component that draws the <form>, it always says false.' },
    { t: 'h', text: 'Which way for which form?' },
    { t: 'list', items: [
      'An action suits forms that are filled in and sent: login, comment, contact, settings',
      'State with onChange suits forms that react while you type: live totals, messages per field',
      'You can combine them. An action also works with controlled fields',
      'In Next.js the same action can run on the server, which is a large part of why it exists',
    ]},
    { t: 'tip', text: 'Much of the code you will read at work was written before React 19 and uses onSubmit with isLoading in state. Both are correct. Do not rewrite working forms only to use the new way.' },
  ],
  exercise: {
    task: 'Finish the coupon form with useActionState. The file coupons.js has an async function checkCoupon(code). While it runs, the button says "Checking…" and is disabled. A valid code shows "You save 20%". If the code is unknown, checkCoupon throws; show its message in an element with role="alert" and keep the typed code in the field.',
    hint: 'Inside the action: try { const percent = await checkCoupon(code); return { percent } } catch (err) { return { error: err.message, code } }. Use defaultValue={state.code}.',
    file: 'app.jsx',
    files: {
      'coupons.js': `const COUPONS = { SPRING20: 20, HELLO10: 10 }

// Answers after a short wait, like a real server.
export async function checkCoupon(code) {
  await new Promise(resolve => setTimeout(resolve, 150))
  const percent = COUPONS[code.trim().toUpperCase()]
  if (!percent) throw new Error('We do not know this code')
  return percent
}`,
    },
    starter: `import { useActionState } from 'react'
import { checkCoupon } from './coupons.js'

export default function CouponForm() {
  return (
    <form>
      <label>Code <input name="code" /></label>
      <button>Apply</button>
    </form>
  )
}`,
    tests: [
      { id: 'form-actions-1', label: 'SPRING20 shows "You save 20%"', expr: `(async () => { await $.fill('Code', 'spring20'); await $.click('Apply'); return $.sees('You save 20%') })()` },
      { id: 'form-actions-2', label: 'the button is busy while checking', expr: `(async () => { await $.fill('Code', 'spring20'); $.button('Apply').click(); await $.wait(50); const b = $.one('button'); return b.disabled && b.textContent.includes('Checking') })()` },
      { id: 'form-actions-3', label: 'an unknown code shows the message and stays in the field', expr: `(async () => { await $.fill('Code', 'WRONG'); await $.click('Apply'); await $.sees('We do not know this code'); return $.one('[role=alert]').textContent.includes('We do not know this code') && $.field('Code').value === 'WRONG' && !$.one('button').disabled })()` },
      { id: 'form-actions-4', label: 'a good code after a wrong one removes the message', expr: `(async () => { await $.fill('Code', 'WRONG'); await $.click('Apply'); await $.sees('We do not know this code'); await $.fill('Code', 'HELLO10'); await $.click('Apply'); return (await $.sees('You save 10%')) && !$.one('[role=alert]') })()` },
    ],
    solution: `import { useActionState } from 'react'
import { checkCoupon } from './coupons.js'

export default function CouponForm() {
  const [state, submit, isPending] = useActionState(async (previous, formData) => {
    const code = formData.get('code')
    try {
      const percent = await checkCoupon(code)
      return { percent, code }
    } catch (err) {
      return { error: err.message, code }
    }
  }, {})

  return (
    <form action={submit}>
      <label>Code <input name="code" defaultValue={state.code} /></label>
      <button disabled={isPending}>{isPending ? 'Checking…' : 'Apply'}</button>
      {state.error && <p role="alert">{state.error}</p>}
      {state.percent && <p role="status">You save {state.percent}%</p>}
    </form>
  )
}`,
  },
}
