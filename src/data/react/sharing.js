// React lessons: custom hooks, reducers, context, stores and component patterns.
export const customHooks = {
  id: 'custom-hooks',
  title: 'Writing your own hooks',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Components let you reuse what the page looks like. Hooks let you reuse how it behaves. When two components have the same useState and useEffect in them, move those lines into a function that starts with "use".' },
    { t: 'code', file: 'useOnline.js', code: `import { useEffect, useState } from 'react'

export function useOnline() {
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  return isOnline
}`, explain: [
      'function useOnline() — the name must start with use, so React and the linter treat it as a hook',
      'useState, useEffect — a hook can use other hooks; that is the whole trick',
      'return isOnline — gives back only what the component needs to know',
    ]},
    { t: 'code', lang: 'jsx', code: `function SaveButton() {
  const isOnline = useOnline()
  return <button disabled={!isOnline}>{isOnline ? 'Save' : 'Waiting for a connection…'}</button>
}` },
    { t: 'p', text: 'SaveButton no longer knows about events. It says what it wants, and reads like a sentence.' },
    { t: 'h', text: 'Hooks share behaviour, not data' },
    { t: 'p', text: 'Two components that call useOnline each get their own state. Nothing is shared between them. If both must see the same data, lift it up or use context, the subject of the lesson after next.' },
    { t: 'h', text: 'What to return' },
    { t: 'list', items: [
      'One value: return it directly, as in useOnline',
      'A value and a setter, like useState: return an array, so the user can choose the names',
      'More than two things: return an object, so nobody has to remember the order',
    ]},
    { t: 'h', text: 'Three hooks you will write in every job' },
    { t: 'code', file: 'hooks.js', code: `export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue]
}

export function useDebounced(value, ms = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(id)
  }, [value, ms])
  return debounced
}

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const list = matchMedia(query)
    const update = () => setMatches(list.matches)
    update()
    list.addEventListener('change', update)
    return () => list.removeEventListener('change', update)
  }, [query])
  return matches
}`, explain: [
      'useLocalStorage — works exactly like useState, but survives a reload',
      'useDebounced — a copy of the value that waits until it has been quiet for a moment',
      'useMediaQuery — lets JavaScript know what your CSS already knows, such as a dark theme or a narrow screen',
    ]},
    { t: 'h', text: 'When not to' },
    { t: 'p', text: 'A function that uses no hooks is a normal function. Call it formatPrice, not usePrice. And do not write hooks named after a moment, such as useMount. Name them after a purpose: useOnline, useChatRoom, useAutosave.' },
    { t: 'tip', text: 'Wait until you need the same logic a second time. A hook that is made too early usually turns out to have the wrong shape.' },
  ],
  exercise: {
    task: 'Write two hooks. useToggle(start) returns [isOn, toggle]. useLocalStorage(key, initial) returns [value, setValue], reads the saved value at the start, saves every change as JSON, and falls back to initial if the saved text is damaged. Then use both in Settings: a "Show details" button that shows a paragraph, and an input "Nickname" that is remembered under "nickname".',
    hint: 'toggle can be () => setIsOn(on => !on). For useLocalStorage, put try and catch inside the function you give to useState.',
    file: 'app.jsx',
    starter: `import { useEffect, useState } from 'react'

export function useToggle(start = false) {
  return [start, () => {}]
}

export function useLocalStorage(key, initial) {
  return useState(initial)
}

export default function Settings() {
  return (
    <main>
      <button>Show details</button>
      <label>Nickname <input /></label>
    </main>
  )
}`,
    tests: [
      { id: 'custom-hooks-1', label: 'useToggle switches on and off', expr: `(() => { const { result } = $.renderHook(() => $.exports.useToggle(true)); const a = result.current[0]; $.act(() => result.current[1]()); const b = result.current[0]; $.act(() => { result.current[1](); result.current[1]() }); return a === true && b === false && result.current[0] === false })()` },
      { id: 'custom-hooks-2', label: 'useLocalStorage reads what was saved and saves changes', expr: `(() => { localStorage.setItem('k', '"old"'); const { result } = $.renderHook(() => $.exports.useLocalStorage('k', 'none')); const a = result.current[0]; $.act(() => result.current[1]('new')); return a === 'old' && result.current[0] === 'new' && localStorage.getItem('k') === '"new"' })()` },
      { id: 'custom-hooks-3', label: 'damaged or missing data gives the initial value', expr: `(() => { localStorage.setItem('bad', '{oops'); const a = $.renderHook(() => $.exports.useLocalStorage('bad', 'safe')).result.current[0]; const b = $.renderHook(() => $.exports.useLocalStorage('nothing', 7)).result.current[0]; return a === 'safe' && b === 7 })()` },
      { id: 'custom-hooks-4', label: 'Settings uses both', expr: `(async () => { const none = !$.one('p'); await $.click('details'); const shown = !!$.one('p'); await $.fill('Nickname', 'Ace'); return none && shown && $.field('Nickname').value === 'Ace' && localStorage.getItem('nickname') === '"Ace"' })()` },
    ],
    solution: `import { useEffect, useState } from 'react'

export function useToggle(start = false) {
  const [isOn, setIsOn] = useState(start)
  return [isOn, () => setIsOn(on => !on)]
}

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue]
}

export default function Settings() {
  const [isOpen, toggle] = useToggle()
  const [nickname, setNickname] = useLocalStorage('nickname', '')

  return (
    <main>
      <button aria-expanded={isOpen} onClick={toggle}>{isOpen ? 'Hide details' : 'Show details'}</button>
      {isOpen && <p>Your nickname is stored in this browser only.</p>}
      <label>Nickname <input value={nickname} onChange={e => setNickname(e.target.value)} /></label>
    </main>
  )
}`,
  },
}

export const usereducer = {
  id: 'usereducer',
  title: 'useReducer: complex state in one place',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Some components end up with eight handlers that each change three states. To find out how the cart can change, you have to read all of them. A reducer collects every possible change in one function outside the component.' },
    { t: 'code', lang: 'jsx', code: `function cartReducer(items, action) {
  switch (action.type) {
    case 'added':
      return [...items, { ...action.product, quantity: 1 }]
    case 'quantityChanged':
      return items.map(i => i.id === action.id ? { ...i, quantity: action.quantity } : i)
    case 'removed':
      return items.filter(i => i.id !== action.id)
    default:
      throw new Error(\`Unknown action: \${action.type}\`)
  }
}

function Cart() {
  const [items, dispatch] = useReducer(cartReducer, [])

  return (
    <button onClick={() => dispatch({ type: 'added', product: mug })}>Add mug</button>
  )
}`, explain: [
      'cartReducer(items, action) — takes the current state and what happened, returns the next state',
      "case 'added' — one branch for each thing that can happen",
      'default: throw … — a typing mistake in an action name fails loudly instead of doing nothing',
      'useReducer(cartReducer, []) — like useState, but with your rules; the second value is the start',
      "dispatch({ type: 'added', product }) — reports an event; the reducer decides what it means",
    ]},
    { t: 'h', text: 'Say what happened, not what to set' },
    { t: 'p', text: 'Name actions after events: "added", "checkoutFailed", "filterCleared". Not "setItems" or "setLoading". One event can change several things, and the reducer keeps them consistent. In the console a list of actions then reads like a story of what the visitor did.' },
    { t: 'h', text: 'Pure, like a calculator' },
    { t: 'p', text: 'A reducer gets everything it needs and returns a new value. No fetching, no random ids, no Date.now(). Do those in the handler and put the result into the action. In return you can test it without a page.' },
    { t: 'code', lang: 'js', code: `const before = [{ id: 1, name: 'Mug', quantity: 1 }]
const after = cartReducer(before, { type: 'quantityChanged', id: 1, quantity: 3 })
expect(after[0].quantity).toBe(3)
expect(before[0].quantity).toBe(1)` },
    { t: 'h', text: 'States with rules' },
    { t: 'p', text: 'Reducers shine when not every change is allowed at every moment. A checkout goes from form to paying to done. If "paid" arrives while nobody is paying, return the state as it is.' },
    { t: 'code', lang: 'js', code: `case 'paid':
  if (state.step !== 'paying') return state
  return { ...state, step: 'done', receipt: action.receipt }` },
    { t: 'h', text: 'useState or useReducer?' },
    { t: 'list', items: [
      'One or two independent values: useState',
      'Several values that change together, or many ways to change one list: useReducer',
      'The next state depends on complicated rules you want to test: useReducer',
      'Not sure: start with useState. Changing it later takes ten minutes',
    ]},
    { t: 'tip', text: 'Redux, the state library you will meet in many job ads, is this same idea for a whole app. If you understand this page, you can read Redux code.' },
  ],
  exercise: {
    task: 'Write quizReducer for a quiz with three questions. State: { step, answers, status }. "answered" (with answer) stores the answer and goes to the next question; after the last one, status becomes "done". "wentBack" goes one question back, never below 0. "restarted" returns to the start. After "done", only "restarted" does anything. Unknown actions throw an error.',
    hint: 'Check at the top: if (state.status === "done" && action.type !== "restarted") return state. answers.with(step, value) fails on an empty array, so build it like this: const answers = [...state.answers]; answers[state.step] = action.answer.',
    file: 'app.jsx',
    starter: `import { useReducer } from 'react'

const QUESTIONS = ['Do you like coffee?', 'Do you like tea?', 'Do you like juice?']
export const START = { step: 0, answers: [], status: 'asking' }

export function quizReducer(state, action) {
  return state
}

export default function Quiz() {
  const [state, dispatch] = useReducer(quizReducer, START)

  if (state.status === 'done') {
    return (
      <main>
        <p>You said yes {state.answers.filter(a => a === 'yes').length} times.</p>
        <button onClick={() => dispatch({ type: 'restarted' })}>Again</button>
      </main>
    )
  }
  return (
    <main>
      <p>{state.step + 1} of 3: {QUESTIONS[state.step]}</p>
      <button onClick={() => dispatch({ type: 'answered', answer: 'yes' })}>Yes</button>
      <button onClick={() => dispatch({ type: 'answered', answer: 'no' })}>No</button>
      <button onClick={() => dispatch({ type: 'wentBack' })}>Back</button>
    </main>
  )
}`,
    tests: [
      { id: 'usereducer-1', label: 'three answers finish the quiz', expr: `(async () => { await $.click('Yes'); const two = $.text().includes('2 of 3'); await $.click('No'); await $.click('Yes'); return two && $.text().includes('You said yes 2 times') })()` },
      { id: 'usereducer-2', label: 'going back and answering again replaces the answer', expr: `(async () => { await $.click('Yes'); await $.click('Back'); await $.click('Back'); const first = $.text().includes('1 of 3'); await $.click('No'); await $.click('No'); await $.click('No'); return first && $.text().includes('You said yes 0 times') })()` },
      { id: 'usereducer-3', label: 'after the end only "restarted" works', expr: `(() => { const r = $.exports.quizReducer; const done = { step: 2, answers: ['yes', 'no', 'yes'], status: 'done' }; const back = r(done, { type: 'restarted' }); return r(done, { type: 'answered', answer: 'no' }) === done && r(done, { type: 'wentBack' }) === done && back.step === 0 && back.answers.length === 0 && back.status === 'asking' })()` },
      { id: 'usereducer-4', label: 'the old state is never changed', expr: `(() => { const r = $.exports.quizReducer; const s = Object.freeze({ step: 0, answers: Object.freeze([]), status: 'asking' }); const n = r(s, { type: 'answered', answer: 'yes' }); return n !== s && n.step === 1 && n.answers.join() === 'yes' })()` },
      { id: 'usereducer-5', label: 'an unknown action throws an error', expr: `(() => { try { $.exports.quizReducer($.exports.START, { type: 'typo' }); return false } catch { return true } })()` },
    ],
    solution: `import { useReducer } from 'react'

const QUESTIONS = ['Do you like coffee?', 'Do you like tea?', 'Do you like juice?']
export const START = { step: 0, answers: [], status: 'asking' }

export function quizReducer(state, action) {
  if (state.status === 'done' && action.type !== 'restarted') return state

  switch (action.type) {
    case 'answered': {
      const answers = [...state.answers]
      answers[state.step] = action.answer
      if (state.step === QUESTIONS.length - 1) return { ...state, answers, status: 'done' }
      return { ...state, answers, step: state.step + 1 }
    }
    case 'wentBack':
      return { ...state, step: Math.max(0, state.step - 1) }
    case 'restarted':
      return START
    default:
      throw new Error(\`Unknown action: \${action.type}\`)
  }
}

export default function Quiz() {
  const [state, dispatch] = useReducer(quizReducer, START)

  if (state.status === 'done') {
    return (
      <main>
        <p>You said yes {state.answers.filter(a => a === 'yes').length} times.</p>
        <button onClick={() => dispatch({ type: 'restarted' })}>Again</button>
      </main>
    )
  }
  return (
    <main>
      <p>{state.step + 1} of 3: {QUESTIONS[state.step]}</p>
      <button onClick={() => dispatch({ type: 'answered', answer: 'yes' })}>Yes</button>
      <button onClick={() => dispatch({ type: 'answered', answer: 'no' })}>No</button>
      <button onClick={() => dispatch({ type: 'wentBack' })}>Back</button>
    </main>
  )
}`,
  },
}

export const contextLesson = {
  id: 'context',
  title: 'Context: data for many components',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'The signed-in user, the theme, the language: dozens of components need them, at every depth. Passing them through every level as props is tiring. Context lets a parent provide a value, and any component below it can read it directly.' },
    { t: 'code', file: 'theme.jsx', code: `import { createContext, use, useState } from 'react'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light')
  const toggle = () => setTheme(t => t === 'light' ? 'dark' : 'light')
  return <ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>
}

export function useTheme() {
  const value = use(ThemeContext)
  if (!value) throw new Error('useTheme needs a ThemeProvider above it')
  return value
}`, explain: [
      'createContext(null) — creates the channel; null is what you get if nobody provides a value',
      '<ThemeContext value={…}> — everything inside can read this value',
      '{children} — the provider wraps the app without knowing what is in it',
      'use(ThemeContext) — reads the value from the nearest provider above',
      'if (!value) throw … — a clear message instead of "cannot read properties of null" somewhere else',
    ]},
    { t: 'code', lang: 'jsx', code: `// main.jsx
<ThemeProvider>
  <App />
</ThemeProvider>

// anywhere below
function ThemeButton() {
  const { theme, toggle } = useTheme()
  return <button onClick={toggle}>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
}` },
    { t: 'p', text: 'In code from before React 19 you will see <ThemeContext.Provider value={…}> and useContext(ThemeContext). They still work and do the same.' },
    { t: 'h', text: 'Always hide it behind a hook' },
    { t: 'p', text: 'Export the provider and the hook, not the context itself. The rest of the app does not have to know how the data travels, and you can replace it later without touching forty files.' },
    { t: 'h', text: 'What it costs' },
    { t: 'p', text: 'When the value changes, every component that reads it renders again. For a theme or a user that is fine. For text that changes with every key press, it makes the whole page work for each letter. Two things help:' },
    { t: 'list', items: [
      'Split by how often things change: one context for the user, another for the notifications',
      'Put the provider as low as possible. A cart context belongs around the shop, not around the settings page',
    ]},
    { t: 'h', text: 'Together with a reducer' },
    { t: 'p', text: 'A reducer in a provider gives you a small store: all changes in one place, readable from everywhere. Many apps need nothing more.' },
    { t: 'code', lang: 'jsx', code: `export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, [])
  return <CartContext value={{ items, dispatch }}>{children}</CartContext>
}` },
    { t: 'h', text: 'Ask first if you need it' },
    { t: 'p', text: 'For two levels, props are fine and easier to follow, because you can see where data comes from. For three or four levels, try composition: pass the finished element down as children. Context is for data that is truly needed all over the place.' },
    { t: 'tip', text: 'Data from a server is not a job for context. It has its own needs: caching, refreshing, loading states. TanStack Query does that, as you will see.' },
  ],
  exercise: {
    task: 'Build notifications. ToastProvider keeps a list of messages and shows them in a ul with role="status" at the end of the page. useToast() returns a function: toast("Saved") adds a message, which disappears by itself after 1 second. Used without a provider, useToast throws an error that mentions ToastProvider. Then make both buttons work.',
    hint: 'Give each message an id: crypto.randomUUID(). After adding it, call setTimeout(() => setToasts(list => list.filter(t => t.id !== id)), 1000). The updater form matters here.',
    file: 'app.jsx',
    starter: `import { createContext, use, useState } from 'react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  return children
}

export function useToast() {
}

function SaveButton() {
  return <button>Save</button>
}

function CopyButton() {
  return <button>Copy link</button>
}

export default function App() {
  return (
    <ToastProvider>
      <main>
        <SaveButton />
        <CopyButton />
      </main>
    </ToastProvider>
  )
}`,
    tests: [
      { id: 'context-1', label: 'Save shows a message in a status list', expr: `(async () => { await $.click('Save'); return $.all('[role=status] li').length === 1 && $.one('[role=status] li').textContent.trim().length > 0 })()` },
      { id: 'context-2', label: 'two messages can be visible at once', expr: `(async () => { await $.click('Save'); await $.click('Copy link'); return $.all('[role=status] li').length === 2 })()` },
      { id: 'context-3', label: 'each one disappears by itself', expr: `(async () => { await $.click('Save'); await $.wait(500); await $.click('Copy link'); await $.wait(650); const one = $.all('[role=status] li').length === 1; await $.wait(600); return one && $.all('[role=status] li').length === 0 })()` },
      { id: 'context-4', label: 'without a provider there is a clear error', expr: `(() => { try { $.renderHook(() => $.exports.useToast()); return false } catch (e) { return e.message.includes('ToastProvider') } })()` },
    ],
    solution: `import { createContext, use, useState } from 'react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  function toast(message) {
    const id = crypto.randomUUID()
    setToasts(list => [...list, { id, message }])
    setTimeout(() => setToasts(list => list.filter(t => t.id !== id)), 1000)
  }

  return (
    <ToastContext value={toast}>
      {children}
      <ul role="status">
        {toasts.map(t => <li key={t.id}>{t.message}</li>)}
      </ul>
    </ToastContext>
  )
}

export function useToast() {
  const toast = use(ToastContext)
  if (!toast) throw new Error('useToast needs a ToastProvider above it')
  return toast
}

function SaveButton() {
  const toast = useToast()
  return <button onClick={() => toast('Saved')}>Save</button>
}

function CopyButton() {
  const toast = useToast()
  return <button onClick={() => toast('Link copied')}>Copy link</button>
}

export default function App() {
  return (
    <ToastProvider>
      <main>
        <SaveButton />
        <CopyButton />
      </main>
    </ToastProvider>
  )
}`,
  },
}

export const externalStores = {
  id: 'external-stores',
  title: 'State libraries: Zustand & Redux',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'useState, lifting and context carry you a long way. Larger apps often add a store: state that lives outside the components, where each component subscribes to exactly the part it needs. You will meet two of them at work.' },
    { t: 'h', text: 'Do you need one?' },
    { t: 'list', items: [
      'Data from a server: use a query library instead',
      'Filters and tabs that should survive a reload or be shared as a link: put them in the URL',
      'A value for one part of the page: useState',
      'State that many distant parts read and change often, such as an editor, a cart or a player: a store helps',
    ]},
    { t: 'h', text: 'Zustand' },
    { t: 'code', file: 'cartStore.js', code: `import { create } from 'zustand'

export const useCart = create((set) => ({
  items: [],
  add: (product) => set(state => ({ items: [...state.items, product] })),
  remove: (id) => set(state => ({ items: state.items.filter(i => i.id !== id) })),
  clear: () => set({ items: [] }),
}))`, explain: [
      'create((set) => ({ … })) — returns a hook; state and the functions that change it sit together',
      'set(state => ({ items: … })) — merges the returned object into the store',
      'npm install zustand — small, and no provider needed',
    ]},
    { t: 'code', lang: 'jsx', code: `function CartBadge() {
  const count = useCart(state => state.items.length)
  return <span>{count}</span>
}

function BuyButton({ product }) {
  const add = useCart(state => state.add)
  return <button onClick={() => add(product)}>Buy</button>
}`, explain: [
      'useCart(state => state.items.length) — a selector: the badge renders again only when this number changes',
      'useCart(state => state.add) — the function never changes, so BuyButton never renders because of the cart',
    ]},
    { t: 'p', text: 'This is the difference with context. Every reader of a context renders on every change. A store asks each component: did your part change?' },
    { t: 'p', text: 'A selector must not build a new object or array each time, such as state => state.items.filter(…). It would be different on every call and render forever. Select the raw data and calculate in the component, or wrap the selector in useShallow from zustand/react/shallow.' },
    { t: 'h', text: 'Redux Toolkit' },
    { t: 'p', text: 'Redux is older and stricter, and very common in larger companies. Today you write it with Redux Toolkit. It is the reducer you know, plus one shared store.' },
    { t: 'code', file: 'cartSlice.js', code: `import { createSlice } from '@reduxjs/toolkit'

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    added(state, action) {
      state.items.push(action.payload)
    },
    removed(state, action) {
      state.items = state.items.filter(i => i.id !== action.payload)
    },
  },
})

export const { added, removed } = cartSlice.actions
export default cartSlice.reducer`, explain: [
      'createSlice — one topic of the store: its start value and everything that can happen to it',
      'state.items.push(…) — allowed here, and only here: the toolkit uses Immer and makes a proper copy',
      'action.payload — the data that came with the action',
    ]},
    { t: 'code', lang: 'jsx', code: `const count = useSelector(state => state.cart.items.length)
const dispatch = useDispatch()
<button onClick={() => dispatch(added(product))}>Buy</button>` },
    { t: 'p', text: 'What you get for the extra ceremony is a full history. The Redux DevTools show every action in order, and you can jump back in time. In a big team that is worth a lot.' },
    { t: 'tip', text: 'In an interview, do not say "I always use Redux" or "Redux is dead". Say what you would try first and what would make you reach for a store. That is the answer they are looking for.' },
  ],
  exercise: {
    task: 'Build a music queue with Zustand. The store has queue (a list of titles), current (an index, starting at 0), add(title), next() and remove(index). next() stops at the last song. Removing a song before the current one must keep the same song playing. NowPlaying shows "Playing: …" or "Nothing to play", and QueueSize shows "3 songs". Each component selects only what it needs.',
    hint: 'In remove: current: index < state.current ? state.current - 1 : state.current. Afterwards make sure it is not past the end of the new list. NowPlaying can select state.queue[state.current] directly, because a text is compared by value.',
    file: 'app.jsx',
    starter: `import { create } from 'zustand'

export const usePlayer = create((set) => ({
  queue: ['Intro', 'Sunrise', 'Rain'],
  current: 0,
}))

function NowPlaying() {
  return <p>Nothing to play</p>
}

function QueueSize() {
  return <p>0 songs</p>
}

export default function Player() {
  const queue = usePlayer(state => state.queue)
  return (
    <main>
      <NowPlaying />
      <QueueSize />
      <button>Next</button>
      <button>Add "Storm"</button>
      <ol>
        {queue.map((title, i) => (
          <li key={title}>{title} <button>Remove {title}</button></li>
        ))}
      </ol>
    </main>
  )
}`,
    tests: [
      { id: 'external-stores-1', label: 'Next plays the next song and stops at the last', expr: `(async () => { const a = $.text().includes('Playing: Intro'); await $.click('Next'); const b = $.text().includes('Playing: Sunrise'); await $.click('Next'); await $.click('Next'); return a && b && $.text().includes('Playing: Rain') })()` },
      { id: 'external-stores-2', label: 'adding a song updates the number of songs', expr: `(async () => { const a = $.text().includes('3 songs'); await $.click('Storm'); return a && $.text().includes('4 songs') && $.all('li').length === 4 })()` },
      { id: 'external-stores-3', label: 'removing an earlier song keeps the current one playing', expr: `(async () => { await $.click('Next'); await $.click('Remove Intro'); return $.text().includes('Playing: Sunrise') && $.text().includes('2 songs') })()` },
      { id: 'external-stores-4', label: 'removing everything says "Nothing to play"', expr: `(async () => { await $.click('Next'); await $.click('Next'); await $.click('Remove Rain'); const s = $.text().includes('Playing: Sunrise'); await $.click('Remove Intro'); await $.click('Remove Sunrise'); return s && $.text().includes('Nothing to play') })()` },
      { id: 'external-stores-5', label: 'nobody reads the whole store at once', expr: `!/usePlayer\\(\\s*\\)/.test($.source)` },
    ],
    solution: `import { create } from 'zustand'

export const usePlayer = create((set) => ({
  queue: ['Intro', 'Sunrise', 'Rain'],
  current: 0,
  add: (title) => set(state => ({ queue: [...state.queue, title] })),
  next: () => set(state => ({ current: Math.min(state.current + 1, state.queue.length - 1) })),
  remove: (index) => set(state => {
    const queue = state.queue.filter((_, i) => i !== index)
    const current = index < state.current ? state.current - 1 : state.current
    return { queue, current: Math.max(0, Math.min(current, queue.length - 1)) }
  }),
}))

function NowPlaying() {
  const title = usePlayer(state => state.queue[state.current])
  return <p>{title ? \`Playing: \${title}\` : 'Nothing to play'}</p>
}

function QueueSize() {
  const size = usePlayer(state => state.queue.length)
  return <p>{size} songs</p>
}

export default function Player() {
  const queue = usePlayer(state => state.queue)
  const add = usePlayer(state => state.add)
  const next = usePlayer(state => state.next)
  const remove = usePlayer(state => state.remove)
  return (
    <main>
      <NowPlaying />
      <QueueSize />
      <button onClick={next}>Next</button>
      <button onClick={() => add('Storm')}>Add "Storm"</button>
      <ol>
        {queue.map((title, i) => (
          <li key={title}>{title} <button onClick={() => remove(i)}>Remove {title}</button></li>
        ))}
      </ol>
    </main>
  )
}`,
  },
}

export const componentPatterns = {
  id: 'component-patterns',
  title: 'Patterns for reusable components',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Every company has its own set of buttons, tabs, menus and dialogs, used on hundreds of pages. Building those well is a different skill from building one page. These are the patterns you will find inside them.' },
    { t: 'h', text: '1. Behave like the real element' },
    { t: 'p', text: 'A shared button should accept everything a button accepts. Spread the rest, and join classes instead of replacing them.' },
    { t: 'code', lang: 'jsx', code: `function Button({ variant = 'primary', isLoading = false, className = '', children, ...rest }) {
  return (
    <button
      type="button"
      className={\`btn btn-\${variant} \${className}\`}
      disabled={isLoading}
      {...rest}
    >
      {isLoading ? 'Working…' : children}
    </button>
  )
}`, explain: [
      'type="button" before {...rest} — a safe default that the user can still replace with submit',
      'className joined with the others — a caller can add a class without losing the style',
      '{...rest} — onClick, aria-label and data-* attributes work without you thinking of them',
    ]},
    { t: 'h', text: '2. Compound components' },
    { t: 'p', text: 'Several components that belong together and share state behind the scenes, like <select> and <option> in HTML. The user decides the layout, the parts know about each other.' },
    { t: 'code', lang: 'jsx', code: `<Accordion>
  <Accordion.Item id="shipping" title="How long is shipping?">
    <p>Two to four days.</p>
  </Accordion.Item>
  <Accordion.Item id="returns" title="Can I return it?">
    <p>Yes, within 30 days.</p>
  </Accordion.Item>
</Accordion>` },
    { t: 'code', lang: 'jsx', code: `const AccordionContext = createContext(null)

function Accordion({ children }) {
  const [openId, setOpenId] = useState(null)
  return (
    <AccordionContext value={{ openId, setOpenId }}>
      <div>{children}</div>
    </AccordionContext>
  )
}

Accordion.Item = function Item({ id, title, children }) {
  const { openId, setOpenId } = use(AccordionContext)
  const isOpen = openId === id
  return (
    <section>
      <h3>
        <button aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? null : id)}>{title}</button>
      </h3>
      {isOpen && children}
    </section>
  )
}`, explain: [
      'AccordionContext — private to this file; the parts talk through it',
      'Accordion.Item = … — a component stored on another one, so they are found together',
      'openId === id — only one can be open, because there is only one openId',
    ]},
    { t: 'h', text: '3. Let the user take control' },
    { t: 'p', text: 'Good components work alone, but can also be steered from outside, exactly like <input> with defaultValue or value.' },
    { t: 'code', lang: 'jsx', code: `function Switch({ checked, defaultChecked = false, onChange, label }) {
  const [inner, setInner] = useState(defaultChecked)
  const isOn = checked ?? inner

  function toggle() {
    setInner(!isOn)
    onChange?.(!isOn)
  }
  return <button role="switch" aria-checked={isOn} onClick={toggle}>{label}</button>
}

<Switch label="Sound" />                                      // looks after itself
<Switch label="Dark mode" checked={isDark} onChange={setDark} /> // you decide`, explain: [
      'checked ?? inner — if the parent passes a value, that one counts; otherwise our own',
      'onChange?.(…) — calls the function only if there is one',
    ]},
    { t: 'h', text: '4. Let the user draw the row' },
    { t: 'p', text: 'A list component can handle the empty state, the keys and the layout, and ask you for a function that draws one item.' },
    { t: 'code', lang: 'jsx', code: `<DataList
  items={orders}
  empty="No orders yet"
  renderItem={order => <OrderRow order={order} />}
/>` },
    { t: 'h', text: 'Do not build everything' },
    { t: 'p', text: 'Menus, comboboxes and date pickers take weeks to get right with keyboard and screen reader. Teams use libraries that bring the behaviour and leave the look to you, such as Radix UI, React Aria and Base UI. shadcn/ui is a collection of ready-styled components built on that idea.' },
    { t: 'tip', text: 'Do not make it reusable on the first try. Copy it once, and when you need it a third time you will know which parts really differ.' },
  ],
  exercise: {
    task: 'Build Tabs as compound components. <Tabs defaultTab="a"> holds the state. <Tabs.List> has role="tablist". <Tabs.Tab id="a"> is a button with role="tab" and aria-selected. <Tabs.Panel id="a"> has role="tabpanel" and shows its children only when its tab is selected. Tabs also takes an optional onChange that is called with the new id. The page at the bottom should then work as it is.',
    hint: 'One context with { active, select }. select = (id) => { setActive(id); onChange?.(id) }. Panel returns null when it is not active.',
    file: 'app.jsx',
    starter: `import { createContext, use, useState } from 'react'

const TabsContext = createContext(null)

export function Tabs({ children }) {
  return <div>{children}</div>
}

Tabs.List = function List({ children }) {
  return <div>{children}</div>
}

Tabs.Tab = function Tab({ children }) {
  return <button>{children}</button>
}

Tabs.Panel = function Panel({ children }) {
  return <div>{children}</div>
}

export default function ProductPage() {
  const [log, setLog] = useState('')
  return (
    <main>
      <Tabs defaultTab="info" onChange={id => setLog(\`opened \${id}\`)}>
        <Tabs.List>
          <Tabs.Tab id="info">Info</Tabs.Tab>
          <Tabs.Tab id="reviews">Reviews</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id="info">A blue mug.</Tabs.Panel>
        <Tabs.Panel id="reviews">Five stars!</Tabs.Panel>
      </Tabs>
      <p>{log}</p>
    </main>
  )
}`,
    tests: [
      { id: 'component-patterns-1', label: 'the default tab is selected and only its panel shows', expr: `!!$.one('[role=tablist]') && $.all('[role=tab][aria-selected=true]').map(t => t.textContent).join() === 'Info' && $.all('[role=tabpanel]').length === 1 && $.text().includes('A blue mug.')` },
      { id: 'component-patterns-2', label: 'clicking Reviews switches', expr: `(async () => { await $.click($.screen.getByRole('tab', { name: 'Reviews' })); return $.text().includes('Five stars!') && !$.text().includes('A blue mug.') && $.one('[aria-selected=true]').textContent === 'Reviews' && $.all('[aria-selected=false]').length === 1 })()` },
      { id: 'component-patterns-3', label: 'onChange receives the new id', expr: `(async () => { await $.click($.screen.getByRole('tab', { name: 'Reviews' })); return $.text().includes('opened reviews') })()` },
      { id: 'component-patterns-4', label: 'it also works without onChange, and two sets do not disturb each other', expr: `(async () => { const { Tabs } = $.exports; const make = () => $.render($.h(Tabs, { defaultTab: 'x' }, $.h(Tabs.List, null, $.h(Tabs.Tab, { id: 'x' }, 'X'), $.h(Tabs.Tab, { id: 'y' }, 'Y')), $.h(Tabs.Panel, { id: 'x' }, 'panel x'), $.h(Tabs.Panel, { id: 'y' }, 'panel y'))); const a = make(), b = make(); await $.click(a.getByRole('tab', { name: 'Y' })); return a.container.textContent.includes('panel y') && b.container.textContent.includes('panel x') })()` },
    ],
    solution: `import { createContext, use, useState } from 'react'

const TabsContext = createContext(null)

export function Tabs({ defaultTab, onChange, children }) {
  const [active, setActive] = useState(defaultTab)

  function select(id) {
    setActive(id)
    onChange?.(id)
  }

  return (
    <TabsContext value={{ active, select }}>
      <div>{children}</div>
    </TabsContext>
  )
}

Tabs.List = function List({ children }) {
  return <div role="tablist">{children}</div>
}

Tabs.Tab = function Tab({ id, children }) {
  const { active, select } = use(TabsContext)
  return (
    <button role="tab" aria-selected={active === id} onClick={() => select(id)}>
      {children}
    </button>
  )
}

Tabs.Panel = function Panel({ id, children }) {
  const { active } = use(TabsContext)
  if (active !== id) return null
  return <div role="tabpanel">{children}</div>
}

export default function ProductPage() {
  const [log, setLog] = useState('')
  return (
    <main>
      <Tabs defaultTab="info" onChange={id => setLog(\`opened \${id}\`)}>
        <Tabs.List>
          <Tabs.Tab id="info">Info</Tabs.Tab>
          <Tabs.Tab id="reviews">Reviews</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id="info">A blue mug.</Tabs.Panel>
        <Tabs.Panel id="reviews">Five stars!</Tabs.Panel>
      </Tabs>
      <p>{log}</p>
    </main>
  )
}`,
  },
}
