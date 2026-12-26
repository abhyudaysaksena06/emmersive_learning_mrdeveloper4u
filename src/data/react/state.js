// React lessons: state, events, updates, lifting state and choosing what to store.
export const usestate = {
  id: 'usestate',
  title: 'useState: memory that re-renders',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'State is what a component remembers: a counter, an open menu, the text in a box. When state changes, React runs your component again and updates the page. useState gives you the current value and a function to change it.' },
    { t: 'code', lang: 'jsx', code: `import { useState } from 'react'

function Counter() {
  const [count, setCount] = useState(0)

  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  )
}`, explain: [
      "import { useState } — useState is a hook: a function that connects your component to React",
      'useState(0) — asks React to remember a value, starting at 0; the 0 only counts the first time',
      'const [count, setCount] — the current value, and the only correct way to change it',
      'onClick={() => …} — runs on each click; you pass a function, you do not call it here',
      'setCount(count + 1) — stores the new value and asks React to run Counter again',
      '{count} — on the next run, count has the new value, so the text changes',
    ]},
    { t: 'h', text: 'Why not a normal variable?' },
    { t: 'p', text: 'A let inside the component starts again from its first value on every run, and changing it does not tell React to do anything. State survives between runs, and changing it causes the next one.' },
    { t: 'code', lang: 'jsx', code: `function Broken() {
  let count = 0
  return <button onClick={() => { count++ }}>{count}</button>   // always 0
}` },
    { t: 'h', text: 'Three words you will hear daily' },
    { t: 'list', items: [
      'Render: React calls your component function to find out what the page should look like',
      'Re-render: it does that again, because state changed or the parent rendered',
      'Commit: React changes the real page, only where the result is different',
    ]},
    { t: 'h', text: 'Inputs that live in state' },
    { t: 'p', text: 'Give an input its value from state, and store every change. The text on screen and the text in your data are now always the same. This is called a controlled input.' },
    { t: 'code', lang: 'jsx', code: `const [text, setText] = useState('')

<input value={text} onChange={e => setText(e.target.value)} />
<p>{text.length} of 100 characters</p>`, explain: [
      'value={text} — the input shows what is in state, and nothing else',
      'e.target.value — the text in the input at this moment',
      'text.length — anything you can work out from state needs no state of its own',
    ]},
    { t: 'h', text: 'The rules of hooks' },
    { t: 'list', items: [
      'Call hooks at the top of your component. Never inside an if, a loop, or a nested function',
      'Only components and other hooks can call them',
      'Every copy of a component has its own state. Two Counters count separately',
    ]},
    { t: 'p', text: 'React recognises each piece of state by the order of the calls. An if around one of them would shift the order and mix up your values, so the linter reports it as an error.' },
    { t: 'tip', text: 'If the starting value takes effort to calculate, pass a function: useState(() => readSavedList()). React then calls it once, and not on every render.' },
  ],
  exercise: {
    task: 'Build a mood picker with a character counter. Three buttons (😀 😴 🤯) set the current mood, shown large in a p with the class "mood". The chosen button has aria-pressed set to true. Below them is an input labelled "Why?", and a paragraph that says how many of 40 characters are left, such as "38 left".',
    hint: 'Two pieces of state: mood and reason. Map over the three emoji to make the buttons, and compare each one with mood for aria-pressed.',
    file: 'app.jsx',
    starter: `import { useState } from 'react'

const MOODS = ['😀', '😴', '🤯']

export default function MoodPicker() {
  return (
    <main>
      <p className="mood" style={{ fontSize: 64, margin: 0 }}>😀</p>
      <label>Why? <input /></label>
      <p>40 left</p>
    </main>
  )
}`,
    tests: [
      { id: 'usestate-1', label: 'clicking 🤯 shows it large', expr: `(async () => { await $.click('🤯'); return $.one('.mood').textContent === '🤯' })()` },
      { id: 'usestate-2', label: 'only the chosen button is pressed', expr: `(async () => { await $.click('😴'); return $.all('button[aria-pressed=true]').map(b => b.textContent).join() === '😴' && $.all('button').length === 3 })()` },
      { id: 'usestate-3', label: 'typing "hi" says 38 left', expr: `(async () => { await $.fill('Why', 'hi'); return $.sees('38 left') })()` },
      { id: 'usestate-4', label: 'choosing a mood keeps the text', expr: `(async () => { await $.fill('Why', 'sun'); await $.click('🤯'); return $.field('Why').value === 'sun' && $.text().includes('37 left') })()` },
    ],
    solution: `import { useState } from 'react'

const MOODS = ['😀', '😴', '🤯']

export default function MoodPicker() {
  const [mood, setMood] = useState('😀')
  const [reason, setReason] = useState('')

  return (
    <main>
      <p className="mood" style={{ fontSize: 64, margin: 0 }}>{mood}</p>
      {MOODS.map(m => (
        <button key={m} type="button" aria-pressed={m === mood} onClick={() => setMood(m)}>
          {m}
        </button>
      ))}
      <label>
        Why? <input value={reason} maxLength={40} onChange={e => setReason(e.target.value)} />
      </label>
      <p>{40 - reason.length} left</p>
    </main>
  )
}`,
  },
}

export const eventsHandlers = {
  id: 'events-handlers',
  title: 'Events & handlers',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'React events use the names you know from the browser in camelCase: onClick, onChange, onSubmit, onKeyDown. The event object works the same way too. What trips people up is what they put in the braces.' },
    { t: 'code', lang: 'jsx', code: `<button onClick={save}>Save</button>             // right: hands over the function
<button onClick={save()}>Save</button>           // wrong: runs save while drawing
<button onClick={() => remove(id)}>Delete</button>  // right: a function that calls remove` },
    { t: 'p', text: 'With save(), the function runs on every render, and its result becomes the handler. If save changes state, that causes another render, which runs save again, and React stops with "Too many re-renders".' },
    { t: 'h', text: 'Name your handlers' },
    { t: 'p', text: 'One line can stay inside the JSX. Anything longer gets a name, usually starting with handle. The JSX then reads like a summary.' },
    { t: 'code', lang: 'jsx', code: `function NewsletterForm({ onSubscribe }) {
  const [email, setEmail] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    onSubscribe(email.trim())
    setEmail('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>Email <input type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
      <button>Subscribe</button>
    </form>
  )
}`, explain: [
      'onSubmit={handleSubmit} — on the form, not on the button, so pressing Enter works too',
      'event.preventDefault() — stops the browser from reloading the page',
      'onSubscribe(email.trim()) — tells the parent what happened; the parent decides what to do',
    ]},
    { t: 'h', text: 'Events travel upwards' },
    { t: 'p', text: 'A click on a button inside a card is also a click on the card. If both have a handler, both run, the inner one first. Call event.stopPropagation() in the inner handler if the outer one should not hear about it.' },
    { t: 'p', text: 'Better still, avoid the situation. A card that is clickable as a whole and also contains buttons is confusing with a keyboard. Make the title a link and keep the buttons separate.' },
    { t: 'h', text: 'Keyboard events' },
    { t: 'code', lang: 'jsx', code: `<input
  value={text}
  onChange={e => setText(e.target.value)}
  onKeyDown={e => {
    if (e.key === 'Escape') setText('')
  }}
/>` },
    { t: 'p', text: 'You rarely need this for buttons. A real <button> already reacts to Enter and Space and can be reached with Tab. A <div onClick> does none of that, so do not use one.' },
    { t: 'h', text: 'One handler for many fields' },
    { t: 'p', text: 'e.target is the element where it happened, so its name can tell you which field changed.' },
    { t: 'code', lang: 'jsx', code: `function handleChange(e) {
  const { name, value } = e.target
  setForm({ ...form, [name]: value })
}

<input name="city" value={form.city} onChange={handleChange} />
<input name="street" value={form.street} onChange={handleChange} />` },
    { t: 'tip', text: 'onChange in React fires on every key press. In plain HTML the change event waits until you leave the field. This is the one place where React chose a different meaning.' },
  ],
  exercise: {
    task: 'Finish this tag input. Pressing Enter in the field adds the text as a tag, trimmed, and empties the field. Empty text and tags that already exist are not added. Escape empties the field without adding anything. Each tag has a button "Remove css" (with its own name) that removes it. The form must not reload the page.',
    hint: 'Enter already submits a form, so use onSubmit for adding and onKeyDown only for Escape. aria-label gives the ✕ button its full name.',
    file: 'app.jsx',
    starter: `import { useState } from 'react'

export default function TagInput() {
  const [tags, setTags] = useState(['html'])
  const [text, setText] = useState('')

  return (
    <form>
      <label>New tag <input value={text} onChange={e => setText(e.target.value)} /></label>
      <ul>
        {tags.map(tag => (
          <li key={tag}>{tag} <button>✕</button></li>
        ))}
      </ul>
    </form>
  )
}`,
    tests: [
      { id: 'events-handlers-1', label: 'Enter adds the tag without spaces and empties the field', expr: `(async () => { await $.user.type($.field('New tag'), '  css {Enter}'); await $.wait(30); return $.all('li').length === 2 && /css/.test($.all('li')[1].textContent) && $.field('New tag').value === '' })()` },
      { id: 'events-handlers-2', label: 'empty text and repeated tags are ignored', expr: `(async () => { await $.user.type($.field('New tag'), '   {Enter}'); await $.fill('New tag', ''); await $.user.type($.field('New tag'), 'html{Enter}'); await $.wait(30); return $.all('li').length === 1 && /submit/i.test($.source) })()` },
      { id: 'events-handlers-3', label: 'Escape empties the field', expr: `(async () => { await $.user.type($.field('New tag'), 'oops{Escape}'); await $.wait(30); return $.field('New tag').value === '' && $.all('li').length === 1 })()` },
      { id: 'events-handlers-4', label: '"Remove html" removes that tag', expr: `(async () => { await $.user.type($.field('New tag'), 'css{Enter}'); await $.wait(30); await $.click('Remove html'); return $.all('li').length === 1 && $.text().includes('css') })()` },
    ],
    solution: `import { useState } from 'react'

export default function TagInput() {
  const [tags, setTags] = useState(['html'])
  const [text, setText] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const tag = text.trim()
    if (tag && !tags.includes(tag)) setTags([...tags, tag])
    setText('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        New tag{' '}
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Escape') setText('') }}
        />
      </label>
      <ul>
        {tags.map(tag => (
          <li key={tag}>
            {tag}{' '}
            <button type="button" aria-label={\`Remove \${tag}\`} onClick={() => setTags(tags.filter(t => t !== tag))}>
              ✕
            </button>
          </li>
        ))}
      </ul>
    </form>
  )
}`,
  },
}

export const stateUpdates = {
  id: 'state-updates',
  title: 'How state updates really work',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'This lesson explains the most common surprise in React. What does the button show after one click?' },
    { t: 'code', lang: 'jsx', code: `const [count, setCount] = useState(0)

function handleClick() {
  setCount(count + 1)
  setCount(count + 1)
  setCount(count + 1)
  console.log(count)
}` },
    { t: 'p', text: 'It shows 1, and the console says 0. That is not a bug. It follows from one rule: state is a snapshot.' },
    { t: 'h', text: 'State is a snapshot' },
    { t: 'p', text: 'Each render has its own count, a plain constant that never changes. During this render it is 0, in every line of the function. So the code says "set it to 0 + 1" three times. setCount does not change the constant. It asks for a new render, and that one gets a count of 1.' },
    { t: 'h', text: 'Updates that build on each other' },
    { t: 'p', text: 'When the next value depends on the previous one, pass a function. React keeps these in a queue and gives each one the result of the one before.' },
    { t: 'code', lang: 'jsx', code: `setCount(c => c + 1)   // 0 → 1
setCount(c => c + 1)   // 1 → 2
setCount(c => c + 1)   // 2 → 3`, explain: [
      'c => c + 1 — an updater function: it receives the newest value, not the one from the snapshot',
      'c — any name works; the first letter of the state is common',
    ]},
    { t: 'h', text: 'Where it really bites' },
    { t: 'p', text: 'Nobody writes three calls in a row. But code that waits has the same problem, because it remembers the snapshot from when it started.' },
    { t: 'code', lang: 'jsx', code: `async function handleUpload(file) {
  await upload(file)
  setFiles([...files, file.name])      // files is from before the wait
}

async function handleUpload(file) {
  await upload(file)
  setFiles(current => [...current, file.name])   // always the newest list
}` },
    { t: 'p', text: 'Start two uploads at the same time with the first version, and the second to finish throws away the first. It works in every quick test and fails for real users. Use the updater form after every await, in every timer, and whenever you add to a list.' },
    { t: 'h', text: 'Batching' },
    { t: 'p', text: 'React waits until your handler has finished and then renders once, however many setters you called. So you can set three things in a row, and nobody ever sees a half-updated page.' },
    { t: 'h', text: 'Using the new value right away' },
    { t: 'p', text: 'If you need the new value in the same function, put it in a variable first.' },
    { t: 'code', lang: 'jsx', code: `function handleAdd(item) {
  const next = [...items, item]
  setItems(next)
  saveToServer(next)
}` },
    { t: 'h', text: 'Setting the same value' },
    { t: 'p', text: 'If you set exactly the value that is already there, React skips the work. For objects and arrays, "the same" means the same object. That is why changing an array in place and setting it again does nothing: React sees the array it already had. The next lesson but one is about this.' },
    { t: 'tip', text: 'The updater must be pure: take the old value, return the new one, nothing else. Strict Mode calls it twice in development to check. No saving, logging or fetching in there.' },
  ],
  exercise: {
    task: 'This like button has two bugs. "+3" should add three, but adds one. "Slow like" waits a moment before it adds one, and clicking it three times quickly should add three. Fix both. Then make "Undo" take one off, but never below 0.',
    hint: 'All three handlers need the updater form: setLikes(n => …). For Undo, Math.max(0, n - 1).',
    file: 'app.jsx',
    starter: `import { useState } from 'react'

export default function Likes() {
  const [likes, setLikes] = useState(0)

  function addThree() {
    setLikes(likes + 1)
    setLikes(likes + 1)
    setLikes(likes + 1)
  }

  function slowLike() {
    setTimeout(() => {
      setLikes(likes + 1)
    }, 200)
  }

  function undo() {
  }

  return (
    <main>
      <p>{likes} likes</p>
      <button onClick={addThree}>+3</button>
      <button onClick={slowLike}>Slow like</button>
      <button onClick={undo}>Undo</button>
    </main>
  )
}`,
    tests: [
      { id: 'state-updates-1', label: '+3 adds three', expr: `(async () => { await $.click('+3'); return $.text().includes('3 likes') })()` },
      { id: 'state-updates-2', label: 'three quick slow likes add three', expr: `(async () => { const b = $.button('Slow like'); b.click(); b.click(); b.click(); return $.sees('3 likes') })()` },
      { id: 'state-updates-3', label: 'slow likes and +3 work at the same time', expr: `(async () => { $.button('Slow like').click(); await $.click('+3'); return $.sees('4 likes') })()` },
      { id: 'state-updates-4', label: 'Undo takes one off and stops at 0', expr: `(async () => { await $.click('+3'); await $.click('Undo'); const two = $.text().includes('2 likes'); for (let i = 0; i < 4; i++) await $.click('Undo'); return two && $.text().includes('0 likes') && !$.text().includes('-') })()` },
    ],
    solution: `import { useState } from 'react'

export default function Likes() {
  const [likes, setLikes] = useState(0)

  function addThree() {
    setLikes(n => n + 1)
    setLikes(n => n + 1)
    setLikes(n => n + 1)
  }

  function slowLike() {
    setTimeout(() => {
      setLikes(n => n + 1)
    }, 200)
  }

  function undo() {
    setLikes(n => Math.max(0, n - 1))
  }

  return (
    <main>
      <p>{likes} likes</p>
      <button onClick={addThree}>+3</button>
      <button onClick={slowLike}>Slow like</button>
      <button onClick={undo}>Undo</button>
    </main>
  )
}`,
  },
}

export const objectsArraysState = {
  id: 'objects-arrays-state',
  title: 'Objects & arrays in state',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'React decides whether something changed by asking one question: is this a different object than before? It does not look inside. So never change an object or array that is in state. Make a new one.' },
    { t: 'code', lang: 'jsx', code: `// wrong: same array, React sees no change
items.push(newItem)
setItems(items)

// right: a new array
setItems([...items, newItem])` },
    { t: 'h', text: 'Recipes for arrays' },
    { t: 'code', lang: 'js', code: `[...items, item]                              // add at the end
[item, ...items]                              // add at the start
items.filter(i => i.id !== id)                // remove
items.map(i => i.id === id ? { ...i, done: true } : i)   // change one
items.toSorted((a, b) => a.price - b.price)   // sort
items.with(2, item)                           // replace position 2
items.toSpliced(2, 0, item)                   // insert at position 2` },
    { t: 'p', text: 'The ones to avoid are push, pop, splice, sort, reverse and items[0] = …, because they all change the original.' },
    { t: 'h', text: 'Recipes for objects' },
    { t: 'code', lang: 'js', code: `setUser({ ...user, city: 'Leeds' })            // change one property

const { phone, ...rest } = user                // remove one property
setUser(rest)

setPrices({ ...prices, [productId]: 12 })      // the key is in a variable`, explain: [
      '{ ...user, city } — copy everything, then replace city; the order matters',
      '[productId] — square brackets use the value of the variable as the property name',
    ]},
    { t: 'h', text: 'Nested data' },
    { t: 'p', text: 'Spread copies one level. To change something deeper, copy every level on the way down.' },
    { t: 'code', lang: 'jsx', code: `const [order, setOrder] = useState({
  id: 7,
  address: { city: 'Paris', street: '…' },
  items: [{ id: 1, name: 'Mug', quantity: 1 }],
})

setOrder({ ...order, address: { ...order.address, city: 'Lyon' } })

setOrder({
  ...order,
  items: order.items.map(i => i.id === 1 ? { ...i, quantity: i.quantity + 1 } : i),
})` },
    { t: 'p', text: 'If you need three or more levels, change the shape instead. Keep items in their own state, or store them by id: { 1: { name, quantity } }. Flat data needs short updates. For data that has to stay deep, the library Immer lets you write changes as if they were direct.' },
    { t: 'h', text: 'Why bother?' },
    { t: 'list', items: [
      'React notices the change quickly, without comparing every property',
      'The old version still exists, so undo is as easy as keeping it',
      'Nothing changes behind the back of another component that holds the same object',
    ]},
    { t: 'tip', text: 'One question when a click does nothing: "Did I create a new object?" That is the answer more often than anything else.' },
  ],
  exercise: {
    task: 'Finish the cart. "Add mug" adds a mug with quantity 1, or raises its quantity by 1 if it is already there. "+" and "−" change the quantity, and an item that reaches 0 disappears. Show the total as "Total: €16". Never change the existing arrays or objects.',
    hint: 'Write one function changeQuantity(id, amount): map to change the quantity, then filter(i => i.quantity > 0). Work out the total with reduce while rendering.',
    file: 'app.jsx',
    starter: `import { useState } from 'react'

const MUG = { id: 1, name: 'Mug', price: 8 }
const PEN = { id: 2, name: 'Pen', price: 3 }

export default function Cart() {
  const [items, setItems] = useState([])

  function add(product) {
    items.push({ ...product, quantity: 1 })
    setItems(items)
  }

  return (
    <main>
      <button onClick={() => add(MUG)}>Add mug</button>
      <button onClick={() => add(PEN)}>Add pen</button>
      <ul>
        {items.map(item => (
          <li key={item.id}>
            {item.quantity} × {item.name}
            <button aria-label={\`One less \${item.name}\`}>−</button>
            <button aria-label={\`One more \${item.name}\`}>+</button>
          </li>
        ))}
      </ul>
      <p>Total: €0</p>
    </main>
  )
}`,
    tests: [
      { id: 'objects-arrays-state-1', label: 'adding a mug shows it', expr: `(async () => { await $.click('Add mug'); return $.all('li').length === 1 && $.text().includes('1 × Mug') && $.text().includes('Total: €8') })()` },
      { id: 'objects-arrays-state-2', label: 'adding it again makes the quantity 2', expr: `(async () => { await $.click('Add mug'); await $.click('Add pen'); await $.click('Add mug'); return $.all('li').length === 2 && $.text().includes('2 × Mug') && $.text().includes('Total: €19') })()` },
      { id: 'objects-arrays-state-3', label: '+ and − change only that item', expr: `(async () => { await $.click('Add mug'); await $.click('Add pen'); await $.click('One more Pen'); await $.click('One more Pen'); await $.click('One less Pen'); return $.text().includes('1 × Mug') && $.text().includes('2 × Pen') && $.text().includes('Total: €14') })()` },
      { id: 'objects-arrays-state-4', label: 'an item that reaches 0 disappears', expr: `(async () => { await $.click('Add mug'); await $.click('Add pen'); await $.click('One less Mug'); return $.all('li').length === 1 && $.text().includes('Pen') })()` },
      { id: 'objects-arrays-state-5', label: 'nothing is changed in place', expr: `!/\\.(push|splice|pop|unshift|sort)\\(|quantity(\\+\\+|--| \\+=| -=)/.test($.source)` },
    ],
    solution: `import { useState } from 'react'

const MUG = { id: 1, name: 'Mug', price: 8 }
const PEN = { id: 2, name: 'Pen', price: 3 }

export default function Cart() {
  const [items, setItems] = useState([])

  function changeQuantity(id, amount) {
    setItems(items
      .map(i => i.id === id ? { ...i, quantity: i.quantity + amount } : i)
      .filter(i => i.quantity > 0))
  }

  function add(product) {
    if (items.some(i => i.id === product.id)) changeQuantity(product.id, 1)
    else setItems([...items, { ...product, quantity: 1 }])
  }

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0)

  return (
    <main>
      <button onClick={() => add(MUG)}>Add mug</button>
      <button onClick={() => add(PEN)}>Add pen</button>
      <ul>
        {items.map(item => (
          <li key={item.id}>
            {item.quantity} × {item.name}
            <button aria-label={\`One less \${item.name}\`} onClick={() => changeQuantity(item.id, -1)}>−</button>
            <button aria-label={\`One more \${item.name}\`} onClick={() => changeQuantity(item.id, 1)}>+</button>
          </li>
        ))}
      </ul>
      <p>Total: €{total}</p>
    </main>
  )
}`,
  },
}

export const conditionalLifting = {
  id: 'conditional-lifting',
  title: 'Conditional rendering & lifting state',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Real screens change shape: a spinner, then results, then an error. In React you do not hide and show elements. You return different JSX depending on your data.' },
    { t: 'code', lang: 'jsx', code: `function Results({ isLoading, error, items }) {
  if (isLoading) return <p>Loading…</p>
  if (error) return <p role="alert">{error}</p>

  return (
    <>
      {items.length > 0
        ? <ItemList items={items} />
        : <p>Nothing here yet. Add your first item.</p>}
      {items.length > 20 && <p>Showing the newest first.</p>}
    </>
  )
}`, explain: [
      'if (isLoading) return … — an early return is the clearest way when the whole screen differs',
      'condition ? A : B — a ternary, for one of two things',
      'condition && A — for something or nothing',
    ]},
    { t: 'h', text: 'The zero trap' },
    { t: 'p', text: '{items.length && <List />} shows a lonely 0 on the page when the list is empty. && returns its left side when that is falsy, and React draws numbers. Always put a real true or false on the left: items.length > 0.' },
    { t: 'h', text: 'Lifting state up' },
    { t: 'p', text: 'A search box and a results list both need the search text. State belongs to one component, and siblings cannot see each other. So move the state to their closest shared parent. It passes the value down to both, and a function to the one that changes it.' },
    { t: 'code', lang: 'jsx', code: `function App() {
  const [query, setQuery] = useState('')
  return (
    <>
      <SearchBar query={query} onChange={setQuery} />
      <ResultsList query={query} />
    </>
  )
}

function SearchBar({ query, onChange }) {
  return (
    <label>
      Search <input value={query} onChange={e => onChange(e.target.value)} />
    </label>
  )
}`, explain: [
      'const [query, setQuery] in App — one owner, one copy',
      'onChange={setQuery} — the setter goes down as a normal prop',
      'onChange(e.target.value) — the child reports the new text and does not store it',
    ]},
    { t: 'p', text: 'Never keep a second copy in the child with useState(query). The copy is taken once, and from then on the two drift apart.' },
    { t: 'h', text: 'How high should it go?' },
    { t: 'list', items: [
      'Only one component uses it: keep it there',
      'Two siblings use it: their parent',
      'Do not put everything in App just in case. State that sits higher than needed makes more of the page render, and it makes parts harder to reuse',
    ]},
    { t: 'h', text: 'State follows the position' },
    { t: 'p', text: 'React keeps the state of a component as long as the same component stays in the same place. Hide it, and its state is gone. If you want to hide something but keep what the visitor typed, lift the state up, or hide it with CSS or <Activity>.' },
    { t: 'p', text: 'The reverse is useful too. If one chat form is shown for each contact, a half-written message to Ada would stay when you switch to Sam. Give the form a key, <ChatForm key={contact.id} />, and it starts fresh for each contact.' },
    { t: 'tip', text: 'Before you write state, draw the components as boxes and write next to each piece of data who needs it. The owner is the smallest box that contains them all.' },
  ],
  exercise: {
    task: 'Build a course finder in three components. App owns the search text. SearchBar shows an input labelled "Search" and a "Clear" button that only exists while there is text. CourseList shows the matches, ignoring capital letters, and above them "3 courses" or "1 course". Without matches it says: No courses match "xyz".',
    hint: 'Filter inside CourseList: COURSES.filter(c => c.toLowerCase().includes(query.trim().toLowerCase())). For the button: {query && <button>…</button>}.',
    file: 'app.jsx',
    starter: `import { useState } from 'react'

const COURSES = ['Git', 'HTML', 'CSS', 'JavaScript', 'React', 'Tailwind', 'Three.js']

function SearchBar() {
  return <label>Search <input /></label>
}

function CourseList() {
  return (
    <ul>
      {COURSES.map(c => <li key={c}>{c}</li>)}
    </ul>
  )
}

export default function App() {
  return (
    <main>
      <SearchBar />
      <CourseList />
    </main>
  )
}`,
    tests: [
      { id: 'conditional-lifting-1', label: 'typing "s" shows matching courses with a count', expr: `(async () => { const all = $.text().includes('7 courses'); await $.fill('Search', 'S'); return all && $.all('li').map(l => l.textContent).join() === 'CSS,JavaScript,Three.js' && $.text().includes('3 courses') })()` },
      { id: 'conditional-lifting-2', label: 'one match says "1 course"', expr: `(async () => { await $.fill('Search', 'react'); return $.all('li').length === 1 && /1 course(?!s)/.test($.text()) })()` },
      { id: 'conditional-lifting-3', label: 'no match shows the sentence with the text', expr: `(async () => { await $.fill('Search', 'xyz'); return $.text().includes('No courses match "xyz"') && $.all('li').length === 0 })()` },
      { id: 'conditional-lifting-4', label: 'Clear appears with text, and empties the search', expr: `(async () => { const before = !$.screen.queryByRole('button', { name: /clear/i }); await $.fill('Search', 'git'); await $.click('Clear'); return before && $.field('Search').value === '' && $.all('li').length === 7 })()` },
    ],
    solution: `import { useState } from 'react'

const COURSES = ['Git', 'HTML', 'CSS', 'JavaScript', 'React', 'Tailwind', 'Three.js']

function SearchBar({ query, onChange }) {
  return (
    <div>
      <label>Search <input value={query} onChange={e => onChange(e.target.value)} /></label>
      {query && <button type="button" onClick={() => onChange('')}>Clear</button>}
    </div>
  )
}

function CourseList({ query }) {
  const shown = COURSES.filter(c => c.toLowerCase().includes(query.trim().toLowerCase()))
  if (shown.length === 0) return <p>No courses match "{query}"</p>
  return (
    <>
      <p>{shown.length} {shown.length === 1 ? 'course' : 'courses'}</p>
      <ul>
        {shown.map(c => <li key={c}>{c}</li>)}
      </ul>
    </>
  )
}

export default function App() {
  const [query, setQuery] = useState('')
  return (
    <main>
      <SearchBar query={query} onChange={setQuery} />
      <CourseList query={query} />
    </main>
  )
}`,
  },
}

export const choosingState = {
  id: 'choosing-state',
  title: 'Choosing what to put in state',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Most React bugs are not about syntax. They come from storing the same fact twice, until the two copies disagree. The skill is to store as little as possible and work out the rest.' },
    { t: 'h', text: 'The test' },
    { t: 'p', text: 'Go through every value on the screen and ask three questions. If any answer is yes, it is not state.' },
    { t: 'list', items: [
      'Does it stay the same the whole time? Then it is a constant outside the component',
      'Does it come from the parent? Then it is a prop',
      'Can you calculate it from other state or props? Then calculate it while rendering',
    ]},
    { t: 'h', text: 'Calculate, do not copy' },
    { t: 'code', lang: 'jsx', code: `// three facts to keep in step
const [items, setItems] = useState([])
const [count, setCount] = useState(0)
const [total, setTotal] = useState(0)

// one fact, two calculations
const [items, setItems] = useState([])
const count = items.length
const total = items.reduce((sum, i) => sum + i.price, 0)` },
    { t: 'p', text: 'The second version cannot be wrong. Do not worry about speed. Adding up a few hundred numbers takes far less time than drawing them.' },
    { t: 'h', text: 'Store the id, not the object' },
    { t: 'code', lang: 'jsx', code: `const [selected, setSelected] = useState(items[0])     // goes stale after an edit

const [selectedId, setSelectedId] = useState(items[0].id)
const selected = items.find(i => i.id === selectedId)  // always the newest version` },
    { t: 'p', text: 'With the first version, renaming an item updates the list but not the details next to it. That is a second copy in disguise.' },
    { t: 'h', text: 'Make impossible states impossible' },
    { t: 'p', text: 'isSending, isSent and hasError give eight combinations, and only four make sense. One status has exactly the values you allow.' },
    { t: 'code', lang: 'jsx', code: `const [status, setStatus] = useState('idle')   // idle, sending, sent or error

<button disabled={status === 'sending'}>
  {status === 'sending' ? 'Sending…' : 'Send'}
</button>
{status === 'error' && <p role="alert">That did not work. Try again.</p>}` },
    { t: 'h', text: 'Group what changes together' },
    { t: 'p', text: 'x and y of one position always change at the same time, so they belong in one object. The text of a search box and whether a menu is open have nothing to do with each other, so keep them apart.' },
    { t: 'h', text: 'Do not copy props into state' },
    { t: 'code', lang: 'jsx', code: `function EditName({ user }) {
  const [name, setName] = useState(user.name)   // only read the first time
  …
}

<EditName key={user.id} user={user} />` },
    { t: 'p', text: 'This is fine for a form that starts with a value and then goes its own way. But it does not follow when user changes, so give it a key. Then React makes a fresh form for the next user.' },
    { t: 'tip', text: 'When you find yourself writing code to keep two pieces of state in step, stop. One of them should not exist.' },
  ],
  exercise: {
    task: 'This player list works, but stores five things. Reduce it to two pieces of state: the players and the selected id. The leader, the total and the selected player are calculated. Afterwards "+10" must update every part of the page, including the details.',
    hint: 'const selected = players.find(p => p.id === selectedId). For the leader: players.toSorted((a, b) => b.points - a.points)[0].',
    file: 'app.jsx',
    starter: `import { useState } from 'react'

const START = [
  { id: 1, name: 'Ada', points: 30 },
  { id: 2, name: 'Sam', points: 25 },
]

export default function Scores() {
  const [players, setPlayers] = useState(START)
  const [selected, setSelected] = useState(START[0])
  const [leader, setLeader] = useState(START[0])
  const [total, setTotal] = useState(55)
  const [selectedId, setSelectedId] = useState(1)

  function addTen(id) {
    setPlayers(players.map(p => p.id === id ? { ...p, points: p.points + 10 } : p))
    setTotal(total + 10)
  }

  return (
    <main>
      <ul>
        {players.map(p => (
          <li key={p.id}>
            <button onClick={() => { setSelected(p); setSelectedId(p.id) }}>{p.name}</button>
            <button onClick={() => addTen(p.id)}>+10 for {p.name}</button>
          </li>
        ))}
      </ul>
      <p>Leader: {leader.name}</p>
      <p>Total: {total}</p>
      <p>Selected: {selected.name}, {selected.points} points</p>
    </main>
  )
}`,
    tests: [
      { id: 'choosing-state-1', label: 'the details follow when points change', expr: `(async () => { await $.click('+10 for Ada'); return $.text().includes('Selected: Ada, 40 points') && $.text().includes('Total: 65') })()` },
      { id: 'choosing-state-2', label: 'Sam becomes the leader after +10', expr: `(async () => { const first = $.text().includes('Leader: Ada'); await $.click('+10 for Sam'); return first && $.text().includes('Leader: Sam') })()` },
      { id: 'choosing-state-3', label: 'selecting Sam shows the newest points', expr: `(async () => { await $.click('+10 for Sam'); await $.click($.screen.getByRole('button', { name: 'Sam' })); return $.text().includes('Selected: Sam, 35 points') })()` },
      { id: 'choosing-state-4', label: 'there are exactly two useState calls', expr: `$.source.match(/useState\\(/g).length === 2` },
    ],
    solution: `import { useState } from 'react'

const START = [
  { id: 1, name: 'Ada', points: 30 },
  { id: 2, name: 'Sam', points: 25 },
]

export default function Scores() {
  const [players, setPlayers] = useState(START)
  const [selectedId, setSelectedId] = useState(1)

  const selected = players.find(p => p.id === selectedId)
  const leader = players.toSorted((a, b) => b.points - a.points)[0]
  const total = players.reduce((sum, p) => sum + p.points, 0)

  function addTen(id) {
    setPlayers(players.map(p => p.id === id ? { ...p, points: p.points + 10 } : p))
  }

  return (
    <main>
      <ul>
        {players.map(p => (
          <li key={p.id}>
            <button onClick={() => setSelectedId(p.id)}>{p.name}</button>
            <button onClick={() => addTen(p.id)}>+10 for {p.name}</button>
          </li>
        ))}
      </ul>
      <p>Leader: {leader.name}</p>
      <p>Total: {total}</p>
      <p>Selected: {selected.name}, {selected.points} points</p>
    </main>
  )
}`,
  },
}
