// React lessons: accessibility, tests, debugging and speed.
export const accessibleComponents = {
  id: 'accessible-components',
  title: 'Accessible components',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'In React it is easy to build something that looks like a menu and works with a mouse, but does not exist for a keyboard or a screen reader. About one in six people has a disability, laws in the EU and elsewhere require accessible products, and employers ask about it. Most of it is choosing the right element.' },
    { t: 'h', text: 'Start with real elements' },
    { t: 'list', items: [
      'Something happens on this page: <button>',
      'You go somewhere: <a> or <Link>',
      'A choice between a few things: radio buttons in a <fieldset>',
      'A window on top of the page: <dialog>',
      'Something that opens and closes: <details>, or a button with aria-expanded',
    ]},
    { t: 'p', text: 'A <div onClick> needs a role, a tabIndex and two key handlers to do what a button does by itself. And someone will forget one of them.' },
    { t: 'h', text: 'A dialog without a library' },
    { t: 'p', text: 'The browser\'s own <dialog> keeps the focus inside, closes with Escape, makes the page behind it unreachable, and gives the focus back at the end. You connect it to your state with an effect.' },
    { t: 'code', file: 'Modal.jsx', code: `export function Modal({ isOpen, onClose, title, children }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (isOpen) dialog.showModal()
    return () => dialog.close()
  }, [isOpen])

  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={onClose}>
      <h2 id={titleId}>{title}</h2>
      {children}
      <button type="button" onClick={onClose}>Close</button>
    </dialog>
  )
}`, explain: [
      'dialog.showModal() — opens it on top of everything; the open attribute alone would not lock the page behind it',
      'return () => dialog.close() — closes it when isOpen becomes false or the component goes away',
      'onCancel={onClose} — Escape was pressed; tell the parent, so its state stays right',
      'aria-labelledby={titleId} — the title becomes the name that a screen reader announces',
    ]},
    { t: 'h', text: 'Names for things without text' },
    { t: 'code', lang: 'jsx', code: `<button aria-label={\`Delete \${file.name}\`} onClick={remove}><TrashIcon aria-hidden="true" /></button>
<img src={user.photo} alt="" />          // decoration next to the name
<img src={chart} alt="Sales rose from 20 to 35 in March" />` },
    { t: 'p', text: 'Ten buttons that are all called "Delete" are useless in a list of buttons. Say what each one deletes.' },
    { t: 'h', text: 'Saying what changed' },
    { t: 'p', text: 'If a search updates a list further down, someone with a screen reader hears nothing. An element with role="status" is read aloud whenever its text changes. role="alert" interrupts, so keep it for errors. The element has to be on the page before the text arrives.' },
    { t: 'code', lang: 'jsx', code: `<p role="status">{isLoading ? 'Searching…' : \`\${results.length} results\`}</p>` },
    { t: 'h', text: 'Where is the focus?' },
    { t: 'p', text: 'When the element with the focus disappears, the focus is lost, and a keyboard user starts again at the top of the page. After deleting a row, move it to the next row or the heading. After changing pages, move it to the h1: give it tabIndex={-1} and call focus().' },
    { t: 'h', text: 'A check in five minutes' },
    { t: 'list', items: [
      'Put the mouse away. Can you reach and use everything with Tab, Enter, Space, Escape and the arrows?',
      'Can you always see where the focus is?',
      'Zoom to 200%. Is anything cut off?',
      'Run Lighthouse or the axe extension. They find about a third of the problems, but the easy third',
      'Turn on VoiceOver or NVDA and listen to one page. You will never forget it',
    ]},
    { t: 'tip', text: 'Testing Library finds elements the way a screen reader does: by role and name. If your test cannot find the button, your users cannot either.' },
  ],
  exercise: {
    task: 'Make this photo list accessible. Every photo gets a "Delete" button whose name includes the photo, such as "Delete Beach". It opens a real modal <dialog> named by its title "Delete Beach?", with "Cancel" and "Yes, delete". Cancel and Escape close it without deleting. After deleting, a role="status" says "Beach deleted", and the focus is on the h1.',
    hint: 'Keep the photo to delete in state: const [target, setTarget] = useState(null). The heading needs tabIndex={-1} and a ref. The status paragraph is always on the page, only its text changes.',
    file: 'app.jsx',
    starter: `import { useEffect, useId, useRef, useState } from 'react'

export default function Photos() {
  const [photos, setPhotos] = useState(['Beach', 'Forest', 'City'])
  const [target, setTarget] = useState(null)

  return (
    <main>
      <h1>Photos</h1>
      <ul>
        {photos.map(photo => (
          <li key={photo}>
            {photo} <span onClick={() => setTarget(photo)}>🗑</span>
          </li>
        ))}
      </ul>
      {target && (
        <div className="popup">
          <p>Delete {target}?</p>
          <span onClick={() => setTarget(null)}>Cancel</span>
          <span onClick={() => setPhotos(photos.filter(p => p !== target))}>Yes, delete</span>
        </div>
      )}
    </main>
  )
}`,
    tests: [
      { id: 'accessible-components-1', label: '"Delete Beach" opens a modal dialog with a name', expr: `(async () => { await $.click('Delete Beach'); const d = $.screen.getByRole('dialog', { name: /Delete Beach\\?/ }); return d.tagName === 'DIALOG' && d.matches(':modal') })()` },
      { id: 'accessible-components-2', label: 'Cancel closes it and deletes nothing', expr: `(async () => { await $.click('Delete Beach'); await $.click('Cancel'); return !document.querySelector('dialog[open]') && $.all('ul li').length === 3 })()` },
      { id: 'accessible-components-3', label: 'Escape closes it, and it can be opened again', expr: `(async () => { await $.click('Delete Beach'); const d = document.querySelector('dialog[open]'); d.dispatchEvent(new Event('cancel', { cancelable: true })); await $.wait(40); const closed = !document.querySelector('dialog[open]'); await $.click('Delete City'); return closed && !!$.screen.getByRole('dialog', { name: /Delete City\\?/ }) })()` },
      { id: 'accessible-components-4', label: 'deleting removes the photo and says so', expr: `(async () => { const s = $.one('[role=status]'); await $.click('Delete Beach'); await $.click('Yes, delete'); return !!s && $.one('[role=status]').textContent.includes('Beach deleted') && $.all('ul li').length === 2 && !document.querySelector('dialog[open]') })()` },
      { id: 'accessible-components-5', label: 'afterwards the focus is on the heading', expr: `(async () => { await $.click('Delete Forest'); await $.click('Yes, delete'); return document.activeElement === $.one('h1') })()` },
    ],
    solution: `import { useEffect, useId, useRef, useState } from 'react'

function ConfirmDelete({ photo, onCancel, onConfirm }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={onCancel}>
      <h2 id={titleId}>Delete {photo}?</h2>
      <button type="button" onClick={onCancel}>Cancel</button>
      <button type="button" onClick={onConfirm}>Yes, delete</button>
    </dialog>
  )
}

export default function Photos() {
  const [photos, setPhotos] = useState(['Beach', 'Forest', 'City'])
  const [target, setTarget] = useState(null)
  const [message, setMessage] = useState('')
  const headingRef = useRef(null)

  useEffect(() => {
    if (message) headingRef.current.focus()
  }, [message])

  function confirmDelete() {
    setPhotos(photos.filter(p => p !== target))
    setMessage(\`\${target} deleted\`)
    setTarget(null)
  }

  return (
    <main>
      <h1 ref={headingRef} tabIndex={-1}>Photos</h1>
      <p role="status">{message}</p>
      <ul>
        {photos.map(photo => (
          <li key={photo}>
            {photo}{' '}
            <button type="button" aria-label={\`Delete \${photo}\`} onClick={() => setTarget(photo)}>🗑</button>
          </li>
        ))}
      </ul>
      {target && (
        <ConfirmDelete photo={target} onCancel={() => setTarget(null)} onConfirm={confirmDelete} />
      )}
    </main>
  )
}`,
  },
}

export const testingComponents = {
  id: 'testing-components',
  title: 'Testing components',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'A component test does what a user does: it looks at the page, clicks, types, and checks what is there afterwards. It takes milliseconds and runs on every push. Then you can change old code on a Friday without fear.' },
    { t: 'code', lang: 'bash', code: `npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom` },
    { t: 'code', file: 'vite.config.js', code: `import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test-setup.js',
  },
})`, explain: [
      "environment: 'jsdom' — an imitation browser inside Node, so there is a page to draw on",
      'globals: true — lets Testing Library clean up the page after each test',
      "setupFiles — a file with one line: import '@testing-library/jest-dom/vitest', which adds checks such as toBeDisabled",
    ]},
    { t: 'h', text: 'The anatomy of a test' },
    { t: 'code', file: 'LikeButton.test.jsx', code: `import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { LikeButton } from './LikeButton'

test('counts a like once', async () => {
  const user = userEvent.setup()
  render(<LikeButton initial={4} />)

  await user.click(screen.getByRole('button', { name: /like/i }))

  expect(screen.getByRole('button', { name: /like/i })).toHaveTextContent('5')
})`, explain: [
      'userEvent.setup() — a pretend person with a mouse and keyboard',
      'render(<LikeButton … />) — draws the component on the page',
      "getByRole('button', { name: /like/i }) — finds it as a person or a screen reader would",
      'await user.click(…) — always with await, because a real click is several events',
      'toHaveTextContent — checks what is visible, not what is in the state',
    ]},
    { t: 'h', text: 'Which way to find an element' },
    { t: 'list', items: [
      'getByRole with a name: buttons, links, headings, checkboxes. Use this most of the time',
      'getByLabelText: form fields',
      'getByText: plain text',
      'getByTestId: the last resort, for things nobody can name',
    ]},
    { t: 'p', text: 'There are three families. getBy… throws if it finds nothing. queryBy… gives null, so use it to check that something is not there. findBy… waits up to a second, for things that appear later.' },
    { t: 'code', lang: 'js', code: `expect(screen.queryByText('Saved')).not.toBeInTheDocument()
expect(await screen.findByText('Saved')).toBeVisible()` },
    { t: 'h', text: 'Functions as props' },
    { t: 'code', lang: 'jsx', code: `test('passes the email on', async () => {
  const user = userEvent.setup()
  const onSubscribe = vi.fn()
  render(<Newsletter onSubscribe={onSubscribe} />)

  await user.type(screen.getByLabelText('Email'), 'ada@x.org{Enter}')

  expect(onSubscribe).toHaveBeenCalledWith('ada@x.org')
})`, explain: [
      'vi.fn() — an empty function that remembers how it was called',
      '{Enter} — presses the Enter key',
    ]},
    { t: 'h', text: 'What is worth a test?' },
    { t: 'p', text: 'Test behaviour that would hurt if it broke: the form sends the right data, the limit holds, the error is shown. Do not test that React works, which class an element has, or the value of a state. If a test fails although every user is still happy, it is a bad test.' },
    { t: 'tip', text: 'screen.debug() prints the page as the test sees it. Use it the moment a getBy… does not find what you are sure is there.' },
  ],
  exercise: {
    task: 'Now you write the tests. Stepper.jsx is a component that works. Write at least three tests that together protect it: "+" adds one, "+" is disabled at the maximum, "−" is disabled at 0, and onChange is called with the new number. The checker first runs your tests on the good version. Then it puts four different bugs into Stepper, and each must make at least one of your tests fail.',
    hint: 'Render <Stepper max={2} onChange={onChange} /> with onChange = vi.fn(). Click "Add one" twice, then expect the button toBeDisabled(). Test "Remove one" as well, right after rendering.',
    file: 'app.jsx',
    files: {
      'Stepper.jsx': `import { useState } from 'react'

export function Stepper({ max, onChange }) {
  const [count, setCount] = useState(0)

  function change(next) {
    setCount(next)
    onChange?.(next)
  }

  return (
    <div>
      <button aria-label="Remove one" disabled={count === 0} onClick={() => change(count - 1)}>−</button>
      <output>{count}</output>
      <button aria-label="Add one" disabled={count >= max} onClick={() => change(count + 1)}>+</button>
    </div>
  )
}`,
    },
    starter: `import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { Stepper } from './Stepper'

test('starts at 0', () => {
  render(<Stepper max={2} />)
  expect(screen.getByText('0')).toBeInTheDocument()
})

// your tests`,
    tests: [
      { id: 'testing-components-1', label: 'at least three tests pass on the good version', expr: `$.testsPass(3)` },
      { id: 'testing-components-2', label: 'they notice when + adds two', expr: `$.testsCatch('Stepper.jsx', 'change(count + 1)', 'change(count + 2)')` },
      { id: 'testing-components-3', label: 'they notice when the maximum is ignored', expr: `$.testsCatch('Stepper.jsx', 'count >= max', 'false')` },
      { id: 'testing-components-4', label: 'they notice when it can go below 0', expr: `$.testsCatch('Stepper.jsx', 'count === 0', 'false')` },
      { id: 'testing-components-5', label: 'they notice when onChange gets the old number', expr: `$.testsCatch('Stepper.jsx', 'onChange?.(next)', 'onChange?.(count)')` },
    ],
    solution: `import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { Stepper } from './Stepper'

test('starts at 0 and cannot go lower', () => {
  render(<Stepper max={2} />)
  expect(screen.getByText('0')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Remove one' })).toBeDisabled()
})

test('adds one and reports the new number', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  render(<Stepper max={5} onChange={onChange} />)

  await user.click(screen.getByRole('button', { name: 'Add one' }))

  expect(screen.getByText('1')).toBeInTheDocument()
  expect(onChange).toHaveBeenCalledWith(1)
})

test('stops at the maximum', async () => {
  const user = userEvent.setup()
  render(<Stepper max={2} />)
  const add = screen.getByRole('button', { name: 'Add one' })

  await user.click(add)
  expect(add).toBeEnabled()
  await user.click(add)

  expect(add).toBeDisabled()
})`,
  },
}

export const testingAsync = {
  id: 'testing-async',
  title: 'Testing loading, errors & providers',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Real components load data, sit inside providers and use a router. Their tests need a stand-in for the server and the right surroundings, but the idea stays the same: do what a user does and look at the page.' },
    { t: 'h', text: 'Pretending to be the server' },
    { t: 'p', text: 'Never let a test call the real server. It would be slow, fail without internet, and nobody can order it to break on command. There are two good places to step in.' },
    { t: 'code', lang: 'jsx', code: `// 1. pass the function in
test('shows the orders', async () => {
  const getOrders = vi.fn().mockResolvedValue([{ id: 1, customer: 'Ada' }])
  render(<Orders getOrders={getOrders} />)
  expect(await screen.findByText('Ada')).toBeInTheDocument()
})

// 2. answer the network request, with the package msw
const server = setupServer(
  http.get('/api/orders', () => HttpResponse.json([{ id: 1, customer: 'Ada' }])),
)
beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())`, explain: [
      'mockResolvedValue(…) — a function that returns a promise with this value',
      'findByText — waits until the text appears, so you need no fixed pause',
      'setupServer — catches real fetch calls, so your loading code is tested as well',
      'resetHandlers — an answer changed by one test does not leak into the next',
    ]},
    { t: 'h', text: 'The four states' },
    { t: 'code', lang: 'jsx', code: `test('offers another try when loading fails', async () => {
  const user = userEvent.setup()
  const getOrders = vi.fn()
    .mockRejectedValueOnce(new Error('500'))
    .mockResolvedValueOnce([{ id: 1, customer: 'Ada' }])
  render(<Orders getOrders={getOrders} />)

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load')
  await user.click(screen.getByRole('button', { name: 'Try again' }))

  expect(await screen.findByText('Ada')).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})` },
    { t: 'p', text: 'This test is worth ten others. The failure case is what nobody tries by hand, and it is what breaks unnoticed.' },
    { t: 'h', text: 'Components that need surroundings' },
    { t: 'code', file: 'test-utils.jsx', code: `export function renderApp(ui, { route = '/' } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  )
}

renderApp(<App />, { route: '/orders/7' })`, explain: [
      'new QueryClient per test — otherwise the cache of one test answers the next',
      'retry: false — or an expected failure takes seven seconds',
      'MemoryRouter — a router without an address bar; initialEntries is where you start',
    ]},
    { t: 'h', text: 'Unstable tests' },
    { t: 'p', text: 'A test that fails one time in twenty teaches the team to ignore red. The usual reasons are a fixed pause instead of findBy, state left over from another test, a missing await, or the real date. Repair it on the day you see it, or delete it.' },
    { t: 'h', text: 'How much of what?' },
    { t: 'list', items: [
      'Many: quick tests for plain functions, such as rules, reducers and calculations',
      'Some: component tests for each form and each list with its states',
      'Few: browser tests with Playwright for the paths that earn money, such as sign up, pay and invite',
    ]},
    { t: 'tip', text: 'Write the test before you fix a bug. See it fail, fix the bug, see it pass. You get proof for the pull request, and the bug never comes back.' },
  ],
  exercise: {
    task: 'Write the tests for OrderList.jsx, which gets a function getOrders as a prop. Cover: it says "Loading…" first and then shows the orders, an empty list says "No orders yet", and a failure shows an alert, after which "Try again" loads the orders. The checker breaks the component in four ways, and your tests must notice each one.',
    hint: 'vi.fn().mockResolvedValue([]) for the empty list. For the failure: mockRejectedValueOnce(new Error("500")).mockResolvedValueOnce([…]). Use await screen.findBy… for everything that appears later.',
    file: 'app.jsx',
    files: {
      'OrderList.jsx': `import { useEffect, useState } from 'react'

export function OrderList({ getOrders }) {
  const [state, setState] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false
    setState({ status: 'loading' })
    getOrders()
      .then(orders => { if (!ignore) setState({ status: 'ready', orders }) })
      .catch(() => { if (!ignore) setState({ status: 'error' }) })
    return () => { ignore = true }
  }, [getOrders, attempt])

  if (state.status === 'loading') return <p>Loading…</p>
  if (state.status === 'error') {
    return (
      <div role="alert">
        Could not load the orders.
        <button onClick={() => setAttempt(n => n + 1)}>Try again</button>
      </div>
    )
  }
  if (state.orders.length === 0) return <p>No orders yet</p>
  return <ul>{state.orders.map(o => <li key={o.id}>{o.customer}</li>)}</ul>
}`,
    },
    starter: `import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { OrderList } from './OrderList'

const orders = [{ id: 1, customer: 'Ada' }, { id: 2, customer: 'Sam' }]

test('shows the orders', async () => {
  const getOrders = vi.fn().mockResolvedValue(orders)
  render(<OrderList getOrders={getOrders} />)
  expect(await screen.findByText('Ada')).toBeInTheDocument()
})

// your tests`,
    tests: [
      { id: 'testing-async-1', label: 'at least three tests pass on the good version', expr: `$.testsPass(3)` },
      { id: 'testing-async-2', label: 'they notice when "Loading…" is missing', expr: `$.testsCatch('OrderList.jsx', '<p>Loading…</p>', 'null')` },
      { id: 'testing-async-3', label: 'they notice when the empty message is missing', expr: `$.testsCatch('OrderList.jsx', '<p>No orders yet</p>', '<ul />')` },
      { id: 'testing-async-4', label: 'they notice when a failure is not shown', expr: `$.testsCatch('OrderList.jsx', "setState({ status: 'error' })", "setState({ status: 'ready', orders: [] })")` },
      { id: 'testing-async-5', label: 'they notice when "Try again" does nothing', expr: `$.testsCatch('OrderList.jsx', 'setAttempt(n => n + 1)', 'null')` },
    ],
    solution: `import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { OrderList } from './OrderList'

const orders = [{ id: 1, customer: 'Ada' }, { id: 2, customer: 'Sam' }]

test('says it is loading, then shows the orders', async () => {
  const getOrders = vi.fn().mockResolvedValue(orders)
  render(<OrderList getOrders={getOrders} />)

  expect(screen.getByText('Loading…')).toBeInTheDocument()
  expect(await screen.findByText('Ada')).toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(2)
})

test('says so when there are no orders', async () => {
  render(<OrderList getOrders={vi.fn().mockResolvedValue([])} />)
  expect(await screen.findByText('No orders yet')).toBeInTheDocument()
})

test('offers another try after a failure', async () => {
  const user = userEvent.setup()
  const getOrders = vi.fn()
    .mockRejectedValueOnce(new Error('500'))
    .mockResolvedValueOnce(orders)
  render(<OrderList getOrders={getOrders} />)

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load')
  await user.click(screen.getByRole('button', { name: 'Try again' }))

  expect(await screen.findByText('Sam')).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})`,
  },
}

export const debuggingReact = {
  id: 'debugging-react',
  title: 'Debugging React',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'You will spend more time finding out why something does not work than writing new code. React has a small number of typical failures, and each has its own message. Once you know them, most take a minute.' },
    { t: 'h', text: 'Messages and what they really mean' },
    { t: 'list', items: [
      '"Too many re-renders": you call a setter while rendering. Usually onClick={setOpen(true)} instead of onClick={() => setOpen(true)}',
      '"Objects are not valid as a React child": you wrote {user} and meant {user.name}, or {new Date()} without turning it into text',
      '"Cannot read properties of undefined (reading \'map\')": the data is not there yet. Handle loading first, or start with an empty array',
      '"Invalid hook call": a hook in an if, in a loop, in a handler, or two copies of React in the project',
      '"Rendered more hooks than during the previous render": an early return stands above a hook. Move all hooks to the top',
      '"Each child in a list should have a unique key prop": add a key from your data',
      '"A component is changing an uncontrolled input to be controlled": the value was undefined at first. Start with an empty string',
      '"Element type is invalid: … got: undefined": a wrong import. Check the braces: import Card or import { Card }',
      '"Hydration failed": server and browser drew something different. Look for dates, random numbers and window (only with Next.js and similar)',
    ]},
    { t: 'h', text: 'No message, but wrong' },
    { t: 'code', lang: 'text', code: `Nothing happens on click   → Is the handler called? (console.log)
                             Is state changed in place? (push, sort, x.y = …)
Old value in a handler     → You read the snapshot. Use the updater form
Effect runs all the time   → A dependency is a new object or function each time
Effect never runs again    → A dependency is missing. What does the linter say?
Input loses the focus      → A component is defined inside another, or the key changes
State jumps to another row → The key is the index` },
    { t: 'h', text: 'The Components tab' },
    { t: 'list', items: [
      'Click a component to see its props, state and hooks as they are now',
      'Change a value there and watch the page. So you find out in seconds whether the problem is the data or the drawing',
      '"Rendered by" shows who put it there and passed the props',
      'The </> button jumps to the source code',
    ]},
    { t: 'h', text: 'A method for the hard ones' },
    { t: 'p', text: 'Every bug sits somewhere on this path: the server sends data, a request reads it, state holds it, props carry it, JSX draws it. Look in the middle first. Is the state right? Then the mistake is behind it, in props or JSX. Is it wrong? Then it is before it. Each look halves the search.' },
    { t: 'list', items: [
      'Make it happen reliably, and write down the steps',
      'Say what you expected and what you see, in one sentence each',
      'Look, do not guess: Network tab, Components tab, a breakpoint, console.log({ user, items })',
      'Change one thing at a time, and undo it if it did not help',
      'Remove code until the bug disappears. The last thing you removed is your suspect',
    ]},
    { t: 'tip', text: 'Write console.log({ query, items }) with braces, not console.log(query, items). Then the output has names, and you do not have to guess which undefined is which.' },
  ],
  exercise: {
    task: 'This guestbook has four bugs, all from the list above. New entries do not appear and the field is not emptied, the newest entry should be on top, "Characters left" is wrong, and the "Hide messages" button had to be commented out because it crashes the page. Find and fix them, and bring the button back.',
    hint: 'Look for: an array changed in place, a sort in the wrong direction, a setter called while rendering, and a number worked out from the wrong thing. Try one after another, and read the console.',
    file: 'app.jsx',
    starter: `import { useState } from 'react'

const START = [
  { id: 1, text: 'First!', time: 1 },
  { id: 2, text: 'Nice site', time: 2 },
]

export default function Guestbook() {
  const [entries, setEntries] = useState(START)
  const [text, setText] = useState('')
  const [isVisible, setIsVisible] = useState(true)
  const [left, setLeft] = useState(50)

  // newest on top
  const sorted = entries.toSorted((a, b) => a.time - b.time)

  function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim()) return
    entries.push({ id: entries.length + 1, text: text.trim(), time: entries.length + 1 })
    setEntries(entries)
  }

  function handleChange(e) {
    setText(e.target.value)
    setLeft(50 - text.length)
  }

  return (
    <main>
      <form onSubmit={handleSubmit}>
        <label>Your message <input value={text} maxLength={50} onChange={handleChange} /></label>
        <p>Characters left: {left}</p>
        <button>Send</button>
      </form>
      {/* TODO: this line crashes when it is switched on. Why?
      <button onClick={setIsVisible(!isVisible)}>{isVisible ? 'Hide' : 'Show'} messages</button>
      */}
      {isVisible && (
        <ul>
          {sorted.map(entry => <li key={entry.id}>{entry.text}</li>)}
        </ul>
      )}
    </main>
  )
}`,
    tests: [
      { id: 'debugging-react-1', label: 'the newest message is on top', expr: `$.all('li').map(l => l.textContent).join() === 'Nice site,First!'` },
      { id: 'debugging-react-2', label: 'a new message appears at the top, once, and the field is empty again', expr: `(async () => { await $.fill('Your message', 'Hello'); await $.click('Send'); return $.all('li').map(l => l.textContent).join() === 'Hello,Nice site,First!' && $.field('Your message').value === '' && $.text().includes('Characters left: 50') })()` },
      { id: 'debugging-react-3', label: '"Hello" leaves 45 characters', expr: `(async () => { await $.fill('Your message', 'Hello'); return $.text().includes('Characters left: 45') })()` },
      { id: 'debugging-react-4', label: 'Hide and Show work', expr: `(async () => { const a = $.all('li').length; await $.click('Hide'); const b = $.all('li').length; await $.click('Show'); return a === 2 && b === 0 && $.all('li').length === 2 })()` },
    ],
    solution: `import { useState } from 'react'

const START = [
  { id: 1, text: 'First!', time: 1 },
  { id: 2, text: 'Nice site', time: 2 },
]

export default function Guestbook() {
  const [entries, setEntries] = useState(START)
  const [text, setText] = useState('')
  const [isVisible, setIsVisible] = useState(true)

  const left = 50 - text.length // calculated, so it is never one key press behind

  // newest on top
  const sorted = entries.toSorted((a, b) => b.time - a.time)

  function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim()) return
    const number = entries.length + 1
    setEntries([...entries, { id: number, text: text.trim(), time: number }])
    setText('')
  }

  return (
    <main>
      <form onSubmit={handleSubmit}>
        <label>Your message <input value={text} maxLength={50} onChange={e => setText(e.target.value)} /></label>
        <p>Characters left: {left}</p>
        <button>Send</button>
      </form>
      <button onClick={() => setIsVisible(!isVisible)}>{isVisible ? 'Hide' : 'Show'} messages</button>
      {isVisible && (
        <ul>
          {sorted.map(entry => <li key={entry.id}>{entry.text}</li>)}
        </ul>
      )}
    </main>
  )
}`,
  },
}

export const slowRenders = {
  id: 'slow-renders',
  title: 'Finding & fixing slow renders',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'React is fast enough for nearly everything, and most "optimising" makes code harder to read without anyone noticing a difference. So the order is: measure, fix the structure, and only then reach for special tools.' },
    { t: 'h', text: 'When does a component render?' },
    { t: 'list', items: [
      'Its own state changed',
      'Its parent rendered. Then all children render too, even if their props are the same',
      'A context it reads has changed',
    ]},
    { t: 'p', text: 'A render is not bad. It is a function call and a comparison. Only when hundreds of components, or a few very expensive ones, run on every key press does the page start to stutter.' },
    { t: 'h', text: 'Measure first' },
    { t: 'p', text: 'Open the Profiler tab of the React DevTools, press record, do the slow thing, stop. Each bar is a component, and its width is the time it took. In the settings, switch on "Record why each component rendered". Look for the widest bar, and for bars that should not be there.' },
    { t: 'h', text: 'Fix 1: move the state down' },
    { t: 'code', lang: 'jsx', code: `// every key press renders BigTable
function Page() {
  const [draft, setDraft] = useState('')
  return <><input value={draft} onChange={…} /><BigTable /></>
}

// now only CommentBox renders
function Page() {
  return <><CommentBox /><BigTable /></>
}` },
    { t: 'h', text: 'Fix 2: pass it as children' },
    { t: 'code', lang: 'jsx', code: `function ScrollArea({ children }) {
  const [y, setY] = useState(0)
  return <div onScroll={e => setY(e.currentTarget.scrollTop)}>{children}</div>
}

<ScrollArea><BigTable /></ScrollArea>` },
    { t: 'p', text: 'BigTable is created by the parent of ScrollArea. When y changes, it is still the same element as before, and React skips it.' },
    { t: 'h', text: 'Fix 3: memo, useMemo, useCallback' },
    { t: 'code', lang: 'jsx', code: `const Row = memo(function Row({ order, onOpen }) { … })

function Orders({ orders, query }) {
  const visible = useMemo(() => expensiveSearch(orders, query), [orders, query])
  const handleOpen = useCallback((id) => navigate(\`/orders/\${id}\`), [navigate])
  return visible.map(o => <Row key={o.id} order={o} onOpen={handleOpen} />)
}`, explain: [
      'memo(…) — skips the render if all props are the same as last time',
      'useMemo(…, [orders, query]) — keeps the result until one of these changes',
      'useCallback(…) — keeps the same function; a new arrow function each time would make memo pointless',
    ]},
    { t: 'p', text: 'The three belong together. One prop that is new on each render, such as style={{ … }} or () => …, and memo does nothing at all.' },
    { t: 'h', text: 'React Compiler' },
    { t: 'p', text: 'The React Compiler adds this kind of memory automatically while building. When you create a project with npm create vite, you can choose a variant with it. In such a project you hardly ever write useMemo and useCallback yourself. You still need to understand them, because most existing code uses them, and because the compiler skips components that break the rules of React.' },
    { t: 'h', text: 'Fix 4: keep typing smooth' },
    { t: 'code', lang: 'jsx', code: `const [query, setQuery] = useState('')
const deferred = useDeferredValue(query)

<input value={query} onChange={e => setQuery(e.target.value)} />
<Results query={deferred} />   {/* Results is wrapped in memo */}`, explain: [
      'useDeferredValue(query) — a copy that may lag behind; React updates the input first and the results when there is time',
      'if another letter arrives meanwhile — React drops the unfinished work and starts with the new text',
    ]},
    { t: 'h', text: 'Fix 5: draw less' },
    { t: 'p', text: 'Nobody reads 5,000 rows. Use pages, or draw only what is visible with a library such as TanStack Virtual. For most real cases of "React is slow", this is the answer.' },
    { t: 'tip', text: 'Development mode is several times slower than the finished site. Before you optimise, try npm run build and npm run preview. Often there is no problem.' },
  ],
  exercise: {
    task: 'Typing in the note field renders all rows each time. track.js counts it. Fix it so that typing renders no Row at all, and starring one row renders only that row. The app must keep doing the same.',
    hint: 'Give the note its own component with its own state. Wrap Row in memo, and make toggle stable: useCallback with the updater form of setStarred and an empty dependency array. Pass isStarred as true or false, not the whole list.',
    file: 'app.jsx',
    files: {
      'track.js': `// Counts how often each row is rendered.
export const renders = {}
export function countRender(id) {
  renders[id] = (renders[id] ?? 0) + 1
}`,
    },
    starter: `import { memo, useCallback, useState } from 'react'
import { countRender } from './track.js'

const ROWS = Array.from({ length: 30 }, (_, i) => ({ id: i + 1, name: \`Order \${i + 1}\` }))

function Row({ row, starred, onToggle }) {
  countRender(row.id)
  const isStarred = starred.includes(row.id)
  return (
    <li>
      {row.name}{' '}
      <button aria-pressed={isStarred} onClick={() => onToggle(row.id)}>Star {row.name}</button>
    </li>
  )
}

export default function Orders() {
  const [note, setNote] = useState('')
  const [starred, setStarred] = useState([])

  function toggle(id) {
    setStarred(starred.includes(id) ? starred.filter(s => s !== id) : [...starred, id])
  }

  return (
    <main>
      <label>Note <input value={note} onChange={e => setNote(e.target.value)} /></label>
      <p>{starred.length} starred</p>
      <ul>
        {ROWS.map(row => <Row key={row.id} row={row} starred={starred} onToggle={toggle} />)}
      </ul>
    </main>
  )
}`,
    tests: [
      { id: 'slow-renders-1', label: 'it still works', expr: `(async () => { await $.click($.screen.getByRole('button', { name: 'Star Order 3' })); await $.click($.screen.getByRole('button', { name: 'Star Order 5' })); const two = $.text().includes('2 starred'); await $.click($.screen.getByRole('button', { name: 'Star Order 3' })); await $.fill('Note', 'hi'); return two && $.text().includes('1 starred') && $.field('Note').value === 'hi' && $.screen.getByRole('button', { name: 'Star Order 5' }).getAttribute('aria-pressed') === 'true' })()` },
      { id: 'slow-renders-2', label: 'typing a note renders no rows', expr: `(async () => { const { renders } = $.module('./track.js'); const before = JSON.stringify(renders); await $.fill('Note', 'hello'); return Object.keys(renders).length === 30 && JSON.stringify(renders) === before })()` },
      { id: 'slow-renders-3', label: 'starring one row renders only that row', expr: `(async () => { const { renders } = $.module('./track.js'); const before = { ...renders }; await $.click($.screen.getByRole('button', { name: 'Star Order 7' })); const changed = Object.keys(renders).filter(k => renders[k] !== before[k]); return changed.join() === '7' })()` },
    ],
    solution: `import { memo, useCallback, useState } from 'react'
import { countRender } from './track.js'

const ROWS = Array.from({ length: 30 }, (_, i) => ({ id: i + 1, name: \`Order \${i + 1}\` }))

const Row = memo(function Row({ row, isStarred, onToggle }) {
  countRender(row.id)
  return (
    <li>
      {row.name}{' '}
      <button aria-pressed={isStarred} onClick={() => onToggle(row.id)}>Star {row.name}</button>
    </li>
  )
})

function NoteField() {
  const [note, setNote] = useState('')
  return <label>Note <input value={note} onChange={e => setNote(e.target.value)} /></label>
}

export default function Orders() {
  const [starred, setStarred] = useState([])

  const toggle = useCallback((id) => {
    setStarred(current => current.includes(id) ? current.filter(s => s !== id) : [...current, id])
  }, [])

  return (
    <main>
      <NoteField />
      <p>{starred.length} starred</p>
      <ul>
        {ROWS.map(row => (
          <Row key={row.id} row={row} isStarred={starred.includes(row.id)} onToggle={toggle} />
        ))}
      </ul>
    </main>
  )
}`,
  },
}

export const codeSplitting = {
  id: 'code-splitting',
  title: 'Faster first load',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'The last lesson was about a page that is slow to use. This one is about a page that is slow to arrive. By default all your code ends up in one file, and a visitor of the home page also downloads the admin area, the chart library and the text editor.' },
    { t: 'h', text: 'Loading code when it is needed' },
    { t: 'code', lang: 'jsx', code: `import { lazy, Suspense } from 'react'

const AdminPage = lazy(() => import('./pages/AdminPage'))

<Suspense fallback={<p>Loading…</p>}>
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/admin" element={<AdminPage />} />
  </Routes>
</Suspense>`, explain: [
      "import('./pages/AdminPage') — with brackets it is a function that loads the file when called; Vite puts it in a file of its own",
      'lazy(…) — turns that into a component; the file must have a default export',
      '<Suspense fallback> — what to show during the download',
      'const AdminPage outside the component — inside, it would be a new component on every render',
    ]},
    { t: 'p', text: 'One file per page is a good start. Beyond that, look for heavy parts that few people open: charts, maps, editors, PDF export.' },
    { t: 'h', text: 'Starting a little early' },
    { t: 'p', text: 'Begin the download when someone moves towards the button. On most connections it is there before they have clicked.' },
    { t: 'code', lang: 'jsx', code: `const loadEditor = () => import('./Editor')
const Editor = lazy(loadEditor)

<button onPointerEnter={loadEditor} onFocus={loadEditor} onClick={() => setIsOpen(true)}>
  Edit
</button>` },
    { t: 'h', text: 'What is in there?' },
    { t: 'code', lang: 'bash', code: `npm run build                         # shows the size of each file
npx vite-bundle-visualizer            # draws what they contain` },
    { t: 'list', items: [
      'Look at the gzip number. That is what travels over the network',
      'A date library for one date? Intl.DateTimeFormat is built into the browser',
      'Import only what you use: import { debounce } from "es-toolkit", not a whole library',
      'Look up the size on bundlephobia.com before you install something',
    ]},
    { t: 'h', text: 'Often it is not the JavaScript' },
    { t: 'list', items: [
      'Images: use AVIF or WebP in the right size, with width and height, and loading="lazy" below the first screen',
      'Do not make the most important image lazy. Give it fetchPriority="high"',
      'Fonts: two are enough, as woff2, with font-display: swap',
      'Requests one after another: a component that loads the user and only then renders the one that loads the orders. Start both at the same time',
    ]},
    { t: 'h', text: 'Three numbers' },
    { t: 'p', text: 'Google calls them Core Web Vitals. LCP is how long until the largest thing is visible, good below 2.5 seconds. INP is how quickly the page reacts to a click, good below 200 milliseconds. CLS is how much things jump around, good below 0.1. Lighthouse in Chrome estimates LCP and CLS, and PageSpeed Insights shows all three from real visitors.' },
    { t: 'tip', text: 'Try your site on a cheap phone, on mobile data. That is what most people in the world use, and it is a different site from the one on your laptop.' },
  ],
  exercise: {
    task: 'The report uses a heavy chart that few people open. Load BigChart.jsx only when needed: "Show chart" displays it, with "Loading chart…" until it is there. Moving the pointer over the button, or reaching it with the keyboard, already starts the download.',
    hint: 'const loadChart = () => import("./BigChart.jsx") and const BigChart = lazy(loadChart), both outside the component. Use onPointerEnter and onFocus on the button.',
    file: 'app.jsx',
    files: {
      'BigChart.jsx': `// Imagine 400 kB of chart library here.
export default function BigChart({ values }) {
  return (
    <svg role="img" aria-label="Sales chart" viewBox="0 0 100 50" width="300">
      {values.map((v, i) => <rect key={i} x={i * 20} y={50 - v} width="15" height={v} fill="teal" />)}
    </svg>
  )
}`,
    },
    starter: `import { lazy, Suspense, useState } from 'react'
import BigChart from './BigChart.jsx'

export default function Report() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <main>
      <h1>Sales report</h1>
      <button onClick={() => setIsOpen(true)}>Show chart</button>
      {isOpen && <BigChart values={[10, 25, 40]} />}
    </main>
  )
}`,
    tests: [
      { id: 'code-splitting-1', label: 'the chart file is not loaded at the start', expr: `!$.isLoaded('BigChart.jsx') && $.text().includes('Sales report')` },
      { id: 'code-splitting-2', label: '"Show chart" displays the chart', expr: `(async () => { await $.click('Show chart'); return $.eventually(() => $.one('svg[aria-label="Sales chart"]')) })()` },
      { id: 'code-splitting-3', label: 'touching the button with the pointer starts loading', expr: `(async () => { const before = $.isLoaded('BigChart.jsx'); await $.user.hover($.button('Show chart')); await $.wait(30); return !before && $.isLoaded('BigChart.jsx') && !$.one('svg') })()` },
      { id: 'code-splitting-4', label: 'so does reaching it with the keyboard', expr: `(async () => { const before = $.isLoaded('BigChart.jsx'); $.button('Show chart').focus(); await $.wait(30); return !before && $.isLoaded('BigChart.jsx') })()` },
      { id: 'code-splitting-5', label: 'there is a fallback text', expr: `/<Suspense\\s+fallback=\\{[^]*Loading chart/.test($.source)` },
    ],
    solution: `import { lazy, Suspense, useState } from 'react'

const loadChart = () => import('./BigChart.jsx')
const BigChart = lazy(loadChart)

export default function Report() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <main>
      <h1>Sales report</h1>
      <button onPointerEnter={loadChart} onFocus={loadChart} onClick={() => setIsOpen(true)}>
        Show chart
      </button>
      {isOpen && (
        <Suspense fallback={<p>Loading chart…</p>}>
          <BigChart values={[10, 25, 40]} />
        </Suspense>
      )}
    </main>
  )
}`,
  },
}
