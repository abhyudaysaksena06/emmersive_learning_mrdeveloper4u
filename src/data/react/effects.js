// React lessons: effects, cleanup, refs, fetching and the to-do project.
export const useeffect = {
  id: 'useeffect',
  title: 'useEffect: reaching outside React',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Your component function should only calculate: props and state in, JSX out. But some things live outside React: the page title, a timer, a chat connection, a map library. useEffect keeps such an outside thing in step with your state.' },
    { t: 'code', lang: 'jsx', code: `import { useEffect, useState } from 'react'

function Inbox() {
  const [unread, setUnread] = useState(3)

  useEffect(() => {
    document.title = unread > 0 ? \`(\${unread}) Inbox\` : 'Inbox'
  }, [unread])

  return <button onClick={() => setUnread(0)}>Mark all as read</button>
}`, explain: [
      'useEffect(() => { … }) — hands React a function to run after the page has been updated',
      'document.title = … — changes something that React does not manage',
      '[unread] — the dependencies: run it again only when one of these has changed',
    ]},
    { t: 'h', text: 'The dependency array' },
    { t: 'list', items: [
      '[unread]: after the first render, and after each render in which unread is different',
      '[]: after the first render only, because there is nothing that could change',
      'Left out: after every render. That is rarely what you want',
    ]},
    { t: 'p', text: 'The array is not a setting for when to run. It is a list of facts: which values from the component does this code use? Include all of them. The linter rule react-hooks/exhaustive-deps does this for you. If you leave one out, the effect keeps working with an old value.' },
    { t: 'h', text: 'Cleaning up' },
    { t: 'p', text: 'If an effect starts something, it must also be able to stop it. Return a function that does so. React calls it before the effect runs again, and when the component leaves the page.' },
    { t: 'code', lang: 'jsx', code: `function Clock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  return <time>{now.toLocaleTimeString()}</time>
}`, explain: [
      'setInterval(…, 1000) — starts a timer outside React',
      'return () => clearInterval(id) — the cleanup: stops the timer when the clock disappears',
      '[] — nothing from the component is used, because setNow never changes',
    ]},
    { t: 'h', text: 'Fetching with an effect' },
    { t: 'code', lang: 'jsx', code: `function GitHubUser({ username }) {
  const [user, setUser] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    setUser(null)
    setError(null)

    async function load() {
      try {
        const res = await fetch(\`https://api.github.com/users/\${username}\`, { signal: controller.signal })
        if (!res.ok) throw new Error(\`GitHub answered \${res.status}\`)
        setUser(await res.json())
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message)
      }
    }
    load()

    return () => controller.abort()
  }, [username])

  if (error) return <p role="alert">Could not load {username}: {error}</p>
  if (!user) return <p>Loading…</p>
  return <h2>{user.name ?? user.login}, {user.public_repos} repos</h2>
}`, explain: [
      'async function load() — the effect itself cannot be async, because it has to return the cleanup, so put the async part inside',
      'if (!res.ok) throw … — fetch does not fail on a 404 or 500, so check it yourself',
      'return () => controller.abort() — cancels the old request when username changes, so a slow old answer cannot replace a new one',
      '[username] — a new name means a new request',
      'user.name ?? user.login — many GitHub users never set a name',
    ]},
    { t: 'p', text: 'This is how it works underneath. In real projects a library such as TanStack Query does it better, and a later lesson shows how. You still need to be able to read this version, because it is everywhere.' },
    { t: 'h', text: 'What does not belong in an effect' },
    { t: 'p', text: 'Anything that happens because of a click or a submit goes into that handler. Anything you can calculate goes into the render. Effects are only for keeping outside things in step.' },
    { t: 'tip', text: 'An effect that sets a state which is also in its dependency array can loop forever. If you see hundreds of requests in the Network tab, look there first.' },
  ],
  exercise: {
    task: 'Build a break timer. It starts at 5 seconds and counts down by itself, one per second, shown as "5 seconds left". At 0 it stops and shows "Back to work!". While counting, the page title is the number of seconds, and at the end it is "Break over". A "Restart" button starts again at 5. No timer may keep running when it is not needed.',
    hint: 'An effect with [seconds]: if seconds is 0, return early. Otherwise set a timeout of 1000 ms that calls setSeconds(s => s - 1), and clear it in the cleanup. The title is its own effect.',
    file: 'app.jsx',
    starter: `import { useEffect, useState } from 'react'

export default function BreakTimer() {
  const [seconds, setSeconds] = useState(5)

  return (
    <main>
      <p>{seconds} seconds left</p>
      <button>Restart</button>
    </main>
  )
}`,
    tests: [
      { id: 'useeffect-1', label: 'after one second it says 4', expr: `(async () => (await $.sees('4 seconds left', 1600)))()` },
      { id: 'useeffect-2', label: 'it counts one at a time and sets the title', expr: `(async () => { await $.wait(2300); return $.text().includes('3 seconds left') && document.title.includes('3') })()` },
      { id: 'useeffect-3', label: 'at 0 it shows "Back to work!" and stays there', expr: `(async () => { const done = await $.sees('Back to work!', 6500); await $.wait(1200); return done && $.text().includes('Back to work!') && !$.text().includes('-') && document.title === 'Break over' })()` },
      { id: 'useeffect-4', label: 'Restart begins again at 5', expr: `(async () => { await $.sees('3 seconds left', 2600); await $.click('Restart'); const five = $.text().includes('5 seconds left'); await $.wait(1300); return five && $.text().includes('4 seconds left') })()` },
      { id: 'useeffect-5', label: 'the effect cleans up its timer', expr: `/return\\s*\\(\\)\\s*=>\\s*\\{?\\s*clear(Timeout|Interval)/.test($.source)` },
    ],
    solution: `import { useEffect, useState } from 'react'

export default function BreakTimer() {
  const [seconds, setSeconds] = useState(5)

  useEffect(() => {
    if (seconds === 0) return
    const id = setTimeout(() => setSeconds(s => s - 1), 1000)
    return () => clearTimeout(id)
  }, [seconds])

  useEffect(() => {
    document.title = seconds > 0 ? String(seconds) : 'Break over'
  }, [seconds])

  return (
    <main>
      <p>{seconds > 0 ? \`\${seconds} seconds left\` : 'Back to work!'}</p>
      <button onClick={() => setSeconds(5)}>Restart</button>
    </main>
  )
}`,
  },
}

export const effectCleanup = {
  id: 'effect-cleanup',
  title: 'Cleanup & Strict Mode',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Sooner or later you will log something in an effect and see it twice. Many people then search for how to switch Strict Mode off. It is telling you about a real bug, and this lesson shows how to listen.' },
    { t: 'h', text: 'What Strict Mode does' },
    { t: 'p', text: 'In development, React mounts each component, runs its effects, cleans them up, and runs them again. If your cleanup is right, the visitor could never tell the difference between one run and two. If it is missing, you now have two of something.' },
    { t: 'code', lang: 'jsx', code: `useEffect(() => {
  const connection = connect(roomId)
  // no cleanup: after two runs there are two connections,
  // and every message arrives twice
}, [roomId])` },
    { t: 'p', text: 'On the live site it runs once, so you might think all is well. But then someone switches rooms three times, and has three connections. Strict Mode shows you on day one what users would find in month two.' },
    { t: 'h', text: 'The life of an effect' },
    { t: 'code', lang: 'text', code: `show room "general"     → connect("general")
switch to "help"        → disconnect "general", then connect("help")
leave the page          → disconnect "help"` },
    { t: 'p', text: 'Each run has its own cleanup, and that cleanup still sees the values of its own run. So the cleanup for "general" disconnects from "general", even though roomId is "help" by then. Think of each effect as a pair: start and stop.' },
    { t: 'h', text: 'Pairs to know by heart' },
    { t: 'code', lang: 'js', code: `const id = setInterval(tick, 1000)
return () => clearInterval(id)

window.addEventListener('resize', onResize)
return () => window.removeEventListener('resize', onResize)

const controller = new AbortController()
fetch(url, { signal: controller.signal })
return () => controller.abort()

const observer = new IntersectionObserver(onSeen)
observer.observe(ref.current)
return () => observer.disconnect()` },
    { t: 'p', text: 'removeEventListener needs exactly the same function you added. An arrow function written twice is two different functions, so give it a name inside the effect.' },
    { t: 'h', text: 'When you cannot cancel' },
    { t: 'p', text: 'Some promises cannot be stopped. Then ignore the answer.' },
    { t: 'code', lang: 'jsx', code: `useEffect(() => {
  let ignore = false
  loadProfile(userId).then(profile => {
    if (!ignore) setProfile(profile)
  })
  return () => { ignore = true }
}, [userId])`, explain: [
      'let ignore = false — one variable per run of the effect',
      'if (!ignore) — an answer that arrives after the cleanup is thrown away',
    ]},
    { t: 'h', text: 'Reading a value without reacting to it' },
    { t: 'p', text: 'Sometimes an effect needs the newest value of something, but should not run again when it changes. A chat should show a notification in the current theme, and not reconnect because someone switched to dark mode. That is what useEffectEvent is for.' },
    { t: 'code', lang: 'jsx', code: `const onMessage = useEffectEvent((message) => {
  showNotification(message, theme)
})

useEffect(() => {
  const connection = connect(roomId, message => onMessage(message))
  return () => connection.close()
}, [roomId])`, explain: [
      'useEffectEvent(…) — a function that always sees the newest props and state',
      '[roomId] — theme is not listed, and that is correct: the effect does not depend on it',
    ]},
    { t: 'tip', text: 'Things that must happen once per app start, such as setting up analytics, do not belong in a component at all. Put them in main.jsx, before createRoot.' },
  ],
  exercise: {
    task: 'This chat never leaves a room. After switching rooms, messages from the old room keep coming in, and with Strict Mode each message arrives twice. Fix the effect. Also empty the message list when the room changes, and show the number of open connections from chat.js: it must always be 1.',
    hint: 'connect returns an object with close(). Return () => connection.close() from the effect. To empty the list, give the Room component a key: <Room key={room} room={room} />.',
    file: 'app.jsx',
    files: {
      'chat.js': `// A pretend chat server. It sends "hello from <room>" to everyone who is connected.
const connections = new Set()

export function connect(room, onMessage) {
  const connection = { room, onMessage, close: () => connections.delete(connection) }
  connections.add(connection)
  return connection
}

export const openConnections = () => connections.size

export function say(room) {
  for (const c of [...connections]) if (c.room === room) c.onMessage(\`hello from \${room}\`)
}`,
    },
    starter: `import { useEffect, useState } from 'react'
import { connect, say } from './chat.js'

function Room({ room }) {
  const [messages, setMessages] = useState([])

  useEffect(() => {
    connect(room, text => setMessages(current => [...current, text]))
  }, [room])

  return (
    <section>
      <h2>{room}</h2>
      <ul>{messages.map((m, i) => <li key={i}>{m}</li>)}</ul>
    </section>
  )
}

export default function Chat() {
  const [room, setRoom] = useState('general')
  return (
    <main>
      <button onClick={() => setRoom('general')}>Go to general</button>
      <button onClick={() => setRoom('help')}>Go to help</button>
      <button onClick={() => say('general')}>Someone writes in general</button>
      <button onClick={() => say('help')}>Someone writes in help</button>
      <Room room={room} />
    </main>
  )
}`,
    tests: [
      { id: 'effect-cleanup-1', label: 'a message arrives once', expr: `(async () => { await $.click('writes in general'); return $.all('li').length === 1 })()` },
      { id: 'effect-cleanup-2', label: 'after switching, the old room is silent', expr: `(async () => { await $.click('Go to help'); await $.click('writes in general'); const quiet = $.all('li').length === 0; await $.click('writes in help'); return quiet && $.all('li').length === 1 })()` },
      { id: 'effect-cleanup-3', label: 'there is always exactly one connection', expr: `(async () => { const { openConnections } = $.module('./chat.js'); const first = openConnections(); await $.click('Go to help'); await $.click('Go to general'); await $.click('Go to help'); return first === 1 && openConnections() === 1 })()` },
      { id: 'effect-cleanup-4', label: 'the list is empty after changing rooms', expr: `(async () => { await $.click('writes in general'); const one = $.all('li').length >= 1; await $.click('Go to help'); return one && $.all('li').length === 0 })()` },
    ],
    solution: `import { useEffect, useState } from 'react'
import { connect, say } from './chat.js'

function Room({ room }) {
  const [messages, setMessages] = useState([])

  useEffect(() => {
    const connection = connect(room, text => setMessages(current => [...current, text]))
    return () => connection.close()
  }, [room])

  return (
    <section>
      <h2>{room}</h2>
      <ul>{messages.map((m, i) => <li key={i}>{m}</li>)}</ul>
    </section>
  )
}

export default function Chat() {
  const [room, setRoom] = useState('general')
  return (
    <main>
      <button onClick={() => setRoom('general')}>Go to general</button>
      <button onClick={() => setRoom('help')}>Go to help</button>
      <button onClick={() => say('general')}>Someone writes in general</button>
      <button onClick={() => say('help')}>Someone writes in help</button>
      <Room key={room} room={room} />
    </main>
  )
}`,
  },
}

export const refs = {
  id: 'refs',
  title: 'Refs: touching the real page',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Most of the time you describe the page and React builds it. But a few things cannot be described: put the cursor in this field, scroll to that message, play the video. For those you need the real element, and a ref gives it to you.' },
    { t: 'code', lang: 'jsx', code: `import { useRef } from 'react'

function SearchPage() {
  const inputRef = useRef(null)

  return (
    <>
      <button onClick={() => inputRef.current.focus()}>Search</button>
      <input ref={inputRef} aria-label="Search" />
    </>
  )
}`, explain: [
      'useRef(null) — a small box with one property, current, that stays the same between renders',
      'ref={inputRef} — React puts the real input element into the box',
      'inputRef.current.focus() — now you can use every normal DOM method',
    ]},
    { t: 'p', text: 'The box is filled after the page is updated. So read ref.current in handlers and effects, never while rendering, where it can still be null.' },
    { t: 'h', text: 'Good reasons for a ref' },
    { t: 'list', items: [
      'Focus: move to the first error, or to a dialog that just opened',
      'Scrolling: element.scrollIntoView({ behavior: "smooth" })',
      'Media: video.play() and video.pause()',
      'Measuring: element.getBoundingClientRect()',
      'Libraries that draw into an element, such as maps, charts and Three.js',
    ]},
    { t: 'p', text: 'Do not use a ref to change text, classes or children. React believes it owns those and will overwrite you, or crash because the page is not as it left it.' },
    { t: 'h', text: 'Refs as quiet memory' },
    { t: 'p', text: 'A ref can hold anything. Changing it does not cause a render, which makes it right for values the page does not show: a timer id, the previous value, a flag.' },
    { t: 'code', lang: 'jsx', code: `function Stopwatch() {
  const [ms, setMs] = useState(0)
  const timer = useRef(null)

  function start() {
    clearInterval(timer.current)
    const began = Date.now() - ms
    timer.current = setInterval(() => setMs(Date.now() - began), 50)
  }
  const stop = () => clearInterval(timer.current)

  useEffect(() => () => clearInterval(timer.current), [])
  …
}`, explain: [
      'timer.current = setInterval(…) — remembers the id, so stop can find it later',
      'useEffect(() => () => …, []) — an effect that only has a cleanup: stops the timer if the component goes away',
    ]},
    { t: 'list', items: [
      'Does the page show it? Use state',
      'Does only your code need it? Use a ref',
      'If you change a ref and wonder why nothing happens on screen, it should have been state',
    ]},
    { t: 'h', text: 'Refs to your own components' },
    { t: 'p', text: 'A component receives ref as a normal prop and passes it to the element it wants to share. In older code you will see forwardRef around the component. That was needed before React 19.' },
    { t: 'code', lang: 'jsx', code: `function TextField({ label, ref, ...props }) {
  return <label>{label} <input ref={ref} {...props} /></label>
}

<TextField label="Email" ref={emailRef} />` },
    { t: 'h', text: 'Refs in a list' },
    { t: 'p', text: 'You cannot call useRef in a loop. Keep one ref with a Map, and give each element a function. React calls it with the element, and calls the function you return when the element goes away.' },
    { t: 'code', lang: 'jsx', code: `const rows = useRef(new Map())

<li ref={node => {
  rows.current.set(item.id, node)
  return () => rows.current.delete(item.id)
}}>` },
    { t: 'tip', text: 'If an element should have the focus as soon as it appears, use the autoFocus prop. But only when the visitor asked for it, such as after clicking "Edit". Moving the focus unasked is confusing with a screen reader.' },
  ],
  exercise: {
    task: 'Make a name that can be edited in place. "Edit" turns the name into an input labelled "Name" that has the focus with all text selected. Enter saves, Escape cancels. After both, the focus goes back to the Edit button. Empty names are not saved.',
    hint: 'Two refs: inputRef and buttonRef. An effect with [isEditing] can call inputRef.current.select(), which also sets the focus. To return the focus, the button must be on the page again: remember in a ref that you just finished editing. Call e.preventDefault() for Enter, or the same key press also clicks the button that gets the focus.',
    file: 'app.jsx',
    starter: `import { useEffect, useRef, useState } from 'react'

export default function EditableName() {
  const [name, setName] = useState('Ada')
  const [isEditing, setIsEditing] = useState(false)

  if (isEditing) {
    return <label>Name <input defaultValue={name} /></label>
  }
  return (
    <p>
      {name} <button onClick={() => setIsEditing(true)}>Edit</button>
    </p>
  )
}`,
    tests: [
      { id: 'refs-1', label: 'Edit focuses the input and selects the text', expr: `(async () => { await $.click('Edit'); const i = $.field('Name'); return document.activeElement === i && i.selectionStart === 0 && i.selectionEnd === 3 })()` },
      { id: 'refs-2', label: 'Enter saves the new name', expr: `(async () => { await $.click('Edit'); await $.user.keyboard('Grace{Enter}'); await $.wait(30); return $.text().includes('Grace') && !$.one('input') })()` },
      { id: 'refs-3', label: 'Escape keeps the old name', expr: `(async () => { await $.click('Edit'); await $.user.keyboard('Grace{Escape}'); await $.wait(30); return $.text().includes('Ada') && !$.one('input') })()` },
      { id: 'refs-4', label: 'afterwards the focus is on Edit again', expr: `(async () => { await $.click('Edit'); await $.user.keyboard('{Escape}'); await $.wait(30); const a = document.activeElement === $.button('Edit'); await $.click('Edit'); await $.user.keyboard('Bo{Enter}'); await $.wait(30); return a && document.activeElement === $.button('Edit') })()` },
      { id: 'refs-5', label: 'an empty name is not saved, and nothing steals the focus at the start', expr: `(async () => { const calm = document.activeElement !== $.button('Edit'); await $.click('Edit'); await $.user.clear($.field('Name')); await $.user.keyboard('{Enter}'); await $.wait(30); const kept = $.one('input') || $.text().includes('Ada'); return calm && !!kept })()` },
    ],
    solution: `import { useEffect, useRef, useState } from 'react'

export default function EditableName() {
  const [name, setName] = useState('Ada')
  const [isEditing, setIsEditing] = useState(false)
  const inputRef = useRef(null)
  const buttonRef = useRef(null)
  const wasEditing = useRef(false)

  useEffect(() => {
    if (isEditing) inputRef.current.select()
    else if (wasEditing.current) buttonRef.current.focus()
    wasEditing.current = isEditing
  }, [isEditing])

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault() // or the same key press would also click the Edit button
      const next = e.target.value.trim()
      if (next) setName(next)
      setIsEditing(false)
    }
    if (e.key === 'Escape') setIsEditing(false)
  }

  if (isEditing) {
    return <label>Name <input ref={inputRef} defaultValue={name} onKeyDown={handleKeyDown} /></label>
  }
  return (
    <p>
      {name} <button ref={buttonRef} onClick={() => setIsEditing(true)}>Edit</button>
    </p>
  )
}`,
  },
}

export const noEffectNeeded = {
  id: 'no-effect-needed',
  title: 'When you do not need an effect',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'Effects are the most overused part of React. In code reviews, "you don\'t need an effect here" is one of the most common comments. Each unnecessary one makes the page render an extra time and gives a bug a place to hide.' },
    { t: 'h', text: '1. Calculating something' },
    { t: 'code', lang: 'jsx', code: `// no
const [fullName, setFullName] = useState('')
useEffect(() => {
  setFullName(first + ' ' + last)
}, [first, last])

// yes
const fullName = first + ' ' + last` },
    { t: 'p', text: 'The first version draws the page with the old name, then runs the effect, then draws it again. For an instant the page is wrong.' },
    { t: 'h', text: '2. Reacting to a click' },
    { t: 'code', lang: 'jsx', code: `// no
useEffect(() => {
  if (product.isInCart) showToast('Added to cart')
}, [product])

// yes
function handleBuy() {
  addToCart(product)
  showToast('Added to cart')
}` },
    { t: 'p', text: 'The first version also shows the message after a page reload, because the product is still in the cart. An effect knows that something is different. A handler knows what the person did.' },
    { t: 'h', text: '3. Resetting when a prop changes' },
    { t: 'code', lang: 'jsx', code: `// no
useEffect(() => { setComment('') }, [userId])

// yes
<Profile key={userId} userId={userId} />` },
    { t: 'h', text: '4. A chain of effects' },
    { t: 'p', text: 'One effect sets A, which triggers another that sets B, which triggers a third. Nobody can follow that. Calculate everything in the handler that started it, and set the states together.' },
    { t: 'h', text: '5. Telling the parent' },
    { t: 'code', lang: 'jsx', code: `// no
useEffect(() => { onChange(isOn) }, [isOn])

// yes
function toggle() {
  const next = !isOn
  setIsOn(next)
  onChange(next)
}` },
    { t: 'h', text: 'What is left' },
    { t: 'p', text: 'An effect is right when the reason is "this component is now on the screen" and it concerns something outside React: a connection, a timer, a browser event, a library that draws, or saving to storage.' },
    { t: 'code', lang: 'text', code: `Can I calculate it?            → do it while rendering
Did a person cause it?         → do it in the event handler
Must it reset for a new item?  → use a key
Is it outside React?           → an effect, with cleanup` },
    { t: 'tip', text: 'Before you write useEffect, finish this sentence: "I am synchronising with …". If you cannot name something outside React, you do not need it.' },
  ],
  exercise: {
    task: 'This order form has four effects, and needs none. Remove all of them without changing what it does: the discount and total follow the quantity, "Thanks!" appears only after clicking Order, and choosing another product sets the quantity back to 1.',
    hint: 'discount and total become plain constants. The message is set in the click handler. For the reset, split the quantity part into its own component and give it key={product}.',
    file: 'app.jsx',
    starter: `import { useEffect, useState } from 'react'

const PRICES = { Mug: 8, Lamp: 40 }

export default function Order() {
  const [product, setProduct] = useState('Mug')
  const [quantity, setQuantity] = useState(1)
  const [discount, setDiscount] = useState(0)
  const [total, setTotal] = useState(8)
  const [ordered, setOrdered] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => { setDiscount(quantity >= 10 ? 0.1 : 0) }, [quantity])
  useEffect(() => { setTotal(PRICES[product] * quantity * (1 - discount)) }, [product, quantity, discount])
  useEffect(() => { if (ordered) setMessage('Thanks!') }, [ordered])
  useEffect(() => { setQuantity(1); setOrdered(false); setMessage('') }, [product])

  return (
    <main>
      <label>
        Product{' '}
        <select value={product} onChange={e => setProduct(e.target.value)}>
          <option>Mug</option>
          <option>Lamp</option>
        </select>
      </label>
      <label>
        Quantity <input type="number" value={quantity} onChange={e => setQuantity(Number(e.target.value))} />
      </label>
      <p>Total: €{total}</p>
      <button onClick={() => setOrdered(true)}>Order</button>
      <p role="status">{message}</p>
    </main>
  )
}`,
    tests: [
      { id: 'no-effect-needed-1', label: 'there is no useEffect left', expr: `!/useEffect\\s*\\(/.test($.source)` },
      { id: 'no-effect-needed-2', label: '10 mugs cost €72', expr: `(async () => { const one = $.text().includes('Total: €8'); $.fireEvent.change($.field('Quantity'), { target: { value: '10' } }); return one && (await $.sees('Total: €72')) })()` },
      { id: 'no-effect-needed-3', label: '"Thanks!" appears only after Order', expr: `(async () => { const before = !$.text().includes('Thanks!'); await $.click('Order'); return before && $.text().includes('Thanks!') })()` },
      { id: 'no-effect-needed-4', label: 'another product starts at quantity 1 without the message', expr: `(async () => { $.fireEvent.change($.field('Quantity'), { target: { value: '5' } }); await $.click('Order'); await $.choose('Product', 'Lamp'); return $.field('Quantity').value === '1' && $.text().includes('Total: €40') && !$.text().includes('Thanks!') })()` },
    ],
    solution: `import { useState } from 'react'

const PRICES = { Mug: 8, Lamp: 40 }

function OrderDetails({ product }) {
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')

  const discount = quantity >= 10 ? 0.1 : 0
  const total = PRICES[product] * quantity * (1 - discount)

  return (
    <>
      <label>
        Quantity <input type="number" value={quantity} onChange={e => setQuantity(Number(e.target.value))} />
      </label>
      <p>Total: €{total}</p>
      <button onClick={() => setMessage('Thanks!')}>Order</button>
      <p role="status">{message}</p>
    </>
  )
}

export default function Order() {
  const [product, setProduct] = useState('Mug')

  return (
    <main>
      <label>
        Product{' '}
        <select value={product} onChange={e => setProduct(e.target.value)}>
          <option>Mug</option>
          <option>Lamp</option>
        </select>
      </label>
      <OrderDetails key={product} product={product} />
    </main>
  )
}`,
  },
}

export const fetchingStates = {
  id: 'fetching-states',
  title: 'Loading, error & race conditions',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'A page that loads data is really four pages: loading, failed, empty, and full. This lesson builds all four, and then the search box that shows wrong results because answers can overtake each other.' },
    { t: 'h', text: 'One state, not three' },
    { t: 'code', lang: 'jsx', code: `const [result, setResult] = useState({ status: 'loading' })

useEffect(() => {
  let ignore = false
  setResult({ status: 'loading' })
  getOrders()
    .then(orders => { if (!ignore) setResult({ status: 'ready', orders }) })
    .catch(error => { if (!ignore) setResult({ status: 'error', error }) })
  return () => { ignore = true }
}, [])`, explain: [
      "{ status: 'loading' } — one object says which page we are on, so loading and failed cannot both be true",
      'if (!ignore) — answers after the cleanup do not count',
    ]},
    { t: 'code', lang: 'jsx', code: `if (result.status === 'loading') return <OrdersSkeleton />
if (result.status === 'error') return <LoadError onRetry={retry} />
if (result.orders.length === 0) return <p>No orders yet. They will appear here.</p>
return <OrderTable orders={result.orders} />` },
    { t: 'h', text: 'Trying again' },
    { t: 'p', text: 'To run an effect again, change something it depends on. A counter does the job.' },
    { t: 'code', lang: 'jsx', code: `const [attempt, setAttempt] = useState(0)
useEffect(() => { … }, [attempt])

<button onClick={() => setAttempt(n => n + 1)}>Try again</button>` },
    { t: 'h', text: 'The race' },
    { t: 'p', text: 'Someone types "re" and then "react". Two requests are on their way. If the answer for "re" is slower, it arrives last and replaces the right results. On your fast connection you never see it. The cleanup from above solves it: when the text changes, the old run is told to ignore its answer.' },
    { t: 'h', text: 'Waiting until typing stops' },
    { t: 'p', text: 'A request for every letter is a waste. Wait until nobody has typed for 300 milliseconds. This is called debouncing, and an effect with a timer is all you need.' },
    { t: 'code', lang: 'jsx', code: `useEffect(() => {
  if (!query) return
  let ignore = false
  const timer = setTimeout(async () => {
    try {
      const found = await searchCourses(query)
      if (!ignore) setResult({ status: 'ready', found })
    } catch (error) {
      if (!ignore) setResult({ status: 'error', error })
    }
  }, 300)
  return () => {
    clearTimeout(timer)
    ignore = true
  }
}, [query])`, explain: [
      'setTimeout(…, 300) — each letter starts a new wait',
      'clearTimeout(timer) — …and the cleanup cancels the previous one, so only the last survives',
      'ignore = true — covers a request that had already left',
    ]},
    { t: 'h', text: 'Kind loading states' },
    { t: 'list', items: [
      'Keep the old results on screen while new ones load, and dim them, instead of flashing a spinner',
      'Skeletons with the shape of the content stop the page from jumping',
      'Say what failed in plain words, and always offer a way to try again',
      'Put the technical error in the console, not on the page',
    ]},
    { t: 'tip', text: 'Test the slow and broken cases on purpose. In DevTools, open Network and choose "Slow 4G" or "Offline". Five minutes there find more bugs than an hour of clicking.' },
  ],
  exercise: {
    task: 'Finish the course search. searchCourses(text) in api.js is slower for short texts and fails for "error". Show "Searching…" while waiting, then the results as a list, "Nothing found" if there are none, or "Search is not working. Try again." with role="alert". An old answer must never replace a newer one, and with an empty field nothing is shown or requested.',
    hint: 'An effect with [query]. Set the state to searching at the start, and return a cleanup that sets ignore to true. For the empty field, check query while rendering.',
    file: 'app.jsx',
    files: {
      'api.js': `const COURSES = ['React', 'React Router', 'Redux', 'JavaScript', 'Java', 'Git']
export const requests = []

// The shorter the text, the longer the wait: 400 ms for one letter, 40 ms for ten.
export async function searchCourses(text) {
  requests.push(text)
  await new Promise(resolve => setTimeout(resolve, 400 / text.length))
  if (text === 'error') throw new Error('Server error 500')
  return COURSES.filter(c => c.toLowerCase().includes(text.toLowerCase()))
}`,
    },
    starter: `import { useEffect, useState } from 'react'
import { searchCourses } from './api.js'

export default function CourseSearch() {
  const [query, setQuery] = useState('')
  const [courses, setCourses] = useState([])

  useEffect(() => {
    searchCourses(query).then(setCourses)
  }, [query])

  return (
    <main>
      <label>Search <input value={query} onChange={e => setQuery(e.target.value)} /></label>
      <ul>{courses.map(c => <li key={c}>{c}</li>)}</ul>
    </main>
  )
}`,
    tests: [
      { id: 'fetching-states-1', label: 'shows "Searching…" and then the results', expr: `(async () => { await $.fill('Search', 'g'); const busy = $.text().includes('Searching…'); return busy && (await $.sees('Git')) && !$.text().includes('Searching…') })()` },
      { id: 'fetching-states-2', label: 'a slow old answer does not replace the new one', expr: `(async () => { await $.user.type($.field('Search'), 'react r'); await $.wait(700); return $.all('li').map(l => l.textContent).join() === 'React Router' })()` },
      { id: 'fetching-states-3', label: 'says "Nothing found"', expr: `(async () => { await $.fill('Search', 'cooking'); return (await $.sees('Nothing found')) && $.all('li').length === 0 })()` },
      { id: 'fetching-states-4', label: 'a failure is shown as an alert, and the next search works', expr: `(async () => { await $.fill('Search', 'error'); await $.sees('Search is not working', 1500); const alert = !!$.one('[role=alert]'); await $.fill('Search', 'redux'); return alert && (await $.sees('Redux')) && !$.one('[role=alert]') })()` },
      { id: 'fetching-states-5', label: 'an empty field asks for nothing and shows nothing', expr: `(async () => { const none = !$.module('./api.js').requests.includes(''); await $.fill('Search', 'git'); await $.sees('Git'); await $.fill('Search', ''); await $.wait(100); return none && $.all('li').length === 0 && !$.text().includes('Nothing found') && !$.text().includes('Searching') })()` },
    ],
    solution: `import { useEffect, useState } from 'react'
import { searchCourses } from './api.js'

export default function CourseSearch() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState({ status: 'searching' })

  useEffect(() => {
    if (!query) return
    let ignore = false
    setResult({ status: 'searching' })
    searchCourses(query)
      .then(courses => { if (!ignore) setResult({ status: 'ready', courses }) })
      .catch(() => { if (!ignore) setResult({ status: 'error' }) })
    return () => { ignore = true }
  }, [query])

  return (
    <main>
      <label>Search <input value={query} onChange={e => setQuery(e.target.value)} /></label>
      {query && <Result {...result} />}
    </main>
  )
}

function Result({ status, courses }) {
  if (status === 'searching') return <p>Searching…</p>
  if (status === 'error') return <p role="alert">Search is not working. Try again.</p>
  if (courses.length === 0) return <p>Nothing found</p>
  return <ul>{courses.map(c => <li key={c}>{c}</li>)}</ul>
}`,
  },
}

export const reactTodo = {
  id: 'react-todo',
  title: 'Project: to-do app, the React way',
  minutes: 45,
  blocks: [
    { t: 'p', text: 'Time to put it together. You built a to-do app with plain JavaScript in the last track. Build it again in React and notice what is missing: no querySelector, no createElement, no code that keeps the page in step. You change the data, and the page follows.' },
    { t: 'h', text: 'Start with the data' },
    { t: 'p', text: 'Two pieces of state are enough: the list, and the chosen filter. The text of the new to-do lives in its own small form component. The number of open items and the visible list are calculated.' },
    { t: 'code', file: 'TodoApp.jsx', code: `import { useEffect, useState } from 'react'

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem('todos')) ?? []
  } catch {
    return []
  }
}

export default function TodoApp() {
  const [todos, setTodos] = useState(loadTodos)

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])

  const add = (text) =>
    setTodos([...todos, { id: crypto.randomUUID(), text, done: false }])
  const toggle = (id) =>
    setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t))
  const remove = (id) =>
    setTodos(todos.filter(t => t.id !== id))

  return (
    <main>
      <h1>To do</h1>
      <NewTodo onAdd={add} />
      <ul>
        {todos.map(todo => (
          <TodoItem key={todo.id} todo={todo} onToggle={toggle} onRemove={remove} />
        ))}
      </ul>
    </main>
  )
}`, explain: [
      'useState(loadTodos) — the function itself, without brackets, so storage is read once and not on every render',
      'catch { return [] } — damaged data in storage gives an empty list instead of a white page',
      'useEffect(…, [todos]) — storage is outside React, so this is a proper effect: save after every change',
      'crypto.randomUUID() — a unique id made by the browser',
    ]},
    { t: 'h', text: 'Then the parts' },
    { t: 'code', file: 'TodoItem.jsx', code: `function NewTodo({ onAdd }) {
  const [text, setText] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim()) return
    onAdd(text.trim())
    setText('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>New to-do <input value={text} onChange={e => setText(e.target.value)} /></label>
      <button>Add</button>
    </form>
  )
}

function TodoItem({ todo, onToggle, onRemove }) {
  return (
    <li>
      <label>
        <input type="checkbox" checked={todo.done} onChange={() => onToggle(todo.id)} />
        <span className={todo.done ? 'done' : ''}>{todo.text}</span>
      </label>
      <button aria-label={\`Delete \${todo.text}\`} onClick={() => onRemove(todo.id)}>✕</button>
    </li>
  )
}`, explain: [
      'const [text, setText] in NewTodo — nobody else needs the half-typed text, so it stays here',
      '<input type="checkbox"> — a real checkbox works with the keyboard; a clickable span would not',
      'aria-label={`Delete ${todo.text}`} — a screen reader says which one, not just "x"',
    ]},
    { t: 'h', text: 'Make it yours' },
    { t: 'list', items: [
      'Edit a to-do in place, as in the lesson about refs',
      'A due date, with late ones on top',
      'Undo for the last delete: keep the removed item and its position in state for five seconds',
      'Drag to reorder, with up and down buttons for the keyboard',
    ]},
    { t: 'tip', text: 'Build it in your own Vite project as well, and push it to GitHub. Then ask someone to use it while you watch in silence. You will learn more in three minutes than from another hour of polishing.' },
  ],
  exercise: {
    task: 'Complete the app below. It already adds to-dos. Add: ticking them off, deleting them, the filter buttons All, Active and Done (the chosen one has aria-pressed set to true), and "2 left" for the open ones. "Clear done" removes all finished to-dos and exists only when there are any. The list is saved in localStorage under "todos" and loaded again at the start.',
    hint: 'State: todos and filter. const visible = todos.filter(t => filter === "all" || (filter === "done") === t.done). Start with useState(loadTodos), and save in an effect with [todos].',
    file: 'app.jsx',
    starter: `import { useEffect, useState } from 'react'

function NewTodo({ onAdd }) {
  const [text, setText] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim()) return
    onAdd(text.trim())
    setText('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>New to-do <input value={text} onChange={e => setText(e.target.value)} /></label>
      <button>Add</button>
    </form>
  )
}

export default function TodoApp() {
  const [todos, setTodos] = useState([])

  const add = (text) =>
    setTodos([...todos, { id: crypto.randomUUID(), text, done: false }])

  return (
    <main>
      <NewTodo onAdd={add} />
      <ul>
        {todos.map(todo => <li key={todo.id}>{todo.text}</li>)}
      </ul>
    </main>
  )
}`,
    tests: [
      { id: 'react-todo-1', label: 'ticking one off changes "2 left" to "1 left"', expr: `(async () => { for (const t of ['Milk', 'Bread']) { await $.fill('New to-do', t); await $.click($.screen.getByRole('button', { name: 'Add' })) } const two = $.text().includes('2 left'); await $.click($.screen.getByRole('checkbox', { name: 'Milk' })); return two && $.text().includes('1 left') })()` },
      { id: 'react-todo-2', label: 'the filters show the right ones', expr: `(async () => { for (const t of ['Milk', 'Bread']) { await $.fill('New to-do', t); await $.click($.screen.getByRole('button', { name: 'Add' })) } await $.click($.screen.getByRole('checkbox', { name: 'Milk' })); await $.click('Active'); const active = $.all('li').length === 1 && $.text().includes('Bread') && $.button('Active').getAttribute('aria-pressed') === 'true'; await $.click($.screen.getByRole('button', { name: 'Done' })); const done = $.all('li').length === 1 && $.text().includes('Milk'); await $.click('All'); return active && done && $.all('li').length === 2 })()` },
      { id: 'react-todo-3', label: 'one can be deleted', expr: `(async () => { for (const t of ['Milk', 'Bread']) { await $.fill('New to-do', t); await $.click($.screen.getByRole('button', { name: 'Add' })) } await $.click('Milk'); return $.all('li').length === 1 && $.text().includes('Bread') })()` },
      { id: 'react-todo-4', label: '"Clear done" exists only when needed, and works', expr: `(async () => { await $.fill('New to-do', 'Milk'); await $.click($.screen.getByRole('button', { name: 'Add' })); const hidden = !$.screen.queryByRole('button', { name: /clear done/i }); await $.click($.screen.getByRole('checkbox', { name: 'Milk' })); await $.click('Clear done'); return hidden && $.all('li').length === 0 && !$.screen.queryByRole('button', { name: /clear done/i }) })()` },
      { id: 'react-todo-5', label: 'the list is saved, and loaded at the start', expr: `(async () => { await $.fill('New to-do', 'Milk'); await $.click($.screen.getByRole('button', { name: 'Add' })); const saved = JSON.parse(localStorage.getItem('todos')); localStorage.setItem('todos', JSON.stringify([{ id: 'x', text: 'From before', done: true }])); const again = $.render($.h($.exports.default)); await $.wait(30); return saved.length === 1 && saved[0].text === 'Milk' && again.container.textContent.includes('From before') })()` },
    ],
    solution: `import { useEffect, useState } from 'react'

const FILTERS = { all: 'All', active: 'Active', done: 'Done' }

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem('todos')) ?? []
  } catch {
    return []
  }
}

function NewTodo({ onAdd }) {
  const [text, setText] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim()) return
    onAdd(text.trim())
    setText('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>New to-do <input value={text} onChange={e => setText(e.target.value)} /></label>
      <button>Add</button>
    </form>
  )
}

function TodoItem({ todo, onToggle, onRemove }) {
  return (
    <li>
      <label>
        <input type="checkbox" checked={todo.done} onChange={() => onToggle(todo.id)} />
        <span style={{ textDecoration: todo.done ? 'line-through' : 'none' }}>{todo.text}</span>
      </label>{' '}
      <button aria-label={\`Delete \${todo.text}\`} onClick={() => onRemove(todo.id)}>✕</button>
    </li>
  )
}

export default function TodoApp() {
  const [todos, setTodos] = useState(loadTodos)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])

  const add = (text) =>
    setTodos([...todos, { id: crypto.randomUUID(), text, done: false }])
  const toggle = (id) =>
    setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t))
  const remove = (id) =>
    setTodos(todos.filter(t => t.id !== id))

  const visible = todos.filter(t => filter === 'all' || (filter === 'done') === t.done)
  const left = todos.filter(t => !t.done).length

  return (
    <main>
      <NewTodo onAdd={add} />
      {Object.entries(FILTERS).map(([id, label]) => (
        <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
      ))}
      <ul>
        {visible.map(todo => (
          <TodoItem key={todo.id} todo={todo} onToggle={toggle} onRemove={remove} />
        ))}
      </ul>
      <p>{left} left</p>
      {left < todos.length && (
        <button onClick={() => setTodos(todos.filter(t => !t.done))}>Clear done</button>
      )}
    </main>
  )
}`,
  },
}
