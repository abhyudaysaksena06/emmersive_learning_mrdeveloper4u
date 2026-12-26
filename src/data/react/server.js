// React lessons: TanStack Query, mutations, optimistic updates, error boundaries and Suspense.
export const tanstackQuery = {
  id: 'tanstack-query',
  title: 'Server data with TanStack Query',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Data from a server is not really your state. It is a copy of something that lives elsewhere and can change without you. You need to load it, share it between components, refresh it, retry it, and throw away old answers. Writing that by hand in every component is how apps get slow and buggy. TanStack Query does it for you.' },
    { t: 'code', file: 'main.jsx', code: `import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>,
)`, explain: [
      'new QueryClient() — holds the cache, one place for all server data',
      '<QueryClientProvider> — makes it available to every component, using context',
      'npm install @tanstack/react-query — older code calls it React Query',
    ]},
    { t: 'h', text: 'A query' },
    { t: 'code', lang: 'jsx', code: `import { useQuery } from '@tanstack/react-query'

async function getOrder(id) {
  const res = await fetch(\`/api/orders/\${id}\`)
  if (!res.ok) throw new Error(\`Server answered \${res.status}\`)
  return res.json()
}

function Order({ id }) {
  const { data: order, isPending, error, refetch } = useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrder(id),
  })

  if (isPending) return <p>Loading…</p>
  if (error) return <LoadError error={error} onRetry={refetch} />
  return <h1>Order {order.number}</h1>
}`, explain: [
      "queryKey: ['order', id] — the name of this data in the cache; include everything the request depends on",
      'queryFn — any function that returns a promise; it must throw when something fails',
      'isPending — there is no data yet',
      'refetch — load it again, for a "Try again" button',
    ]},
    { t: 'p', text: 'Compare this with the effect version. No race, because each id has its own key and its own answer. No cleanup, no three states. And if five components ask for the same order, one request is sent.' },
    { t: 'h', text: 'Think of the key as an address' },
    { t: 'p', text: 'When the key changes, Query shows what it has under the new key, or loads it. So never call refetch after changing a filter. Put the filter into the key.' },
    { t: 'code', lang: 'jsx', code: `const { data } = useQuery({
  queryKey: ['orders', { status, page }],
  queryFn: () => getOrders({ status, page }),
  placeholderData: keepPreviousData,
})`, explain: [
      '{ status, page } — objects are fine; they are compared by content',
      'placeholderData: keepPreviousData — keeps the old page on screen while the next one loads, instead of a flash of "Loading…"',
    ]},
    { t: 'h', text: 'Fresh and stale' },
    { t: 'p', text: 'By default data is considered old immediately. Query still shows it at once, and refreshes it quietly in the background when a component appears, when the window gets the focus, or when the connection returns. That surprises people: "why so many requests?" Say how long the data may be trusted:' },
    { t: 'code', lang: 'jsx', code: `useQuery({ queryKey: ['countries'], queryFn: getCountries, staleTime: Infinity })
useQuery({ queryKey: ['orders'], queryFn: getOrders, staleTime: 30_000 })` },
    { t: 'list', items: [
      'staleTime: how long the data counts as fresh. Set this one',
      'gcTime: how long unused data stays in memory, five minutes by default. You rarely touch it',
      'enabled: false: wait, for example until an id is known or a search has two letters',
      'A failed request is repeated three times before you get the error. In tests, switch that off with retry: false',
    ]},
    { t: 'h', text: 'Keep queries in hooks' },
    { t: 'code', file: 'features/orders/queries.js', code: `export const useOrder = (id) =>
  useQuery({ queryKey: ['order', id], queryFn: () => getOrder(id), staleTime: 30_000 })` },
    { t: 'p', text: 'Components then call useOrder(7), and the key is written in exactly one place.' },
    { t: 'tip', text: 'Install @tanstack/react-query-devtools as well. It shows every key, its data and its age. Ten minutes of looking at it explain more than any text.' },
  ],
  exercise: {
    task: 'Show a team member with TanStack Query. getMember(id) in api.js answers slowly and fails for id 3. Show "Loading…", then the name and role, or for a failure "Could not load this person" with a "Try again" button. A person who was already loaded must appear at once when you go back, without a new request.',
    hint: 'useQuery({ queryKey: ["member", id], queryFn: () => getMember(id), staleTime: 60_000 }). The client below already has retry switched off.',
    file: 'app.jsx',
    files: {
      'api.js': `const MEMBERS = { 1: { name: 'Ada', role: 'Engineer' }, 2: { name: 'Sam', role: 'Designer' } }
export const server = { requests: [] }

export async function getMember(id) {
  server.requests.push(id)
  await new Promise(resolve => setTimeout(resolve, 100))
  if (!MEMBERS[id]) throw new Error('Server answered 500')
  return MEMBERS[id]
}`,
    },
    starter: `import { useState } from 'react'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { getMember } from './api.js'

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

function Member({ id }) {
  return <p>Member {id}</p>
}

function Team() {
  const [id, setId] = useState(1)
  return (
    <main>
      {[1, 2, 3].map(n => <button key={n} onClick={() => setId(n)}>Person {n}</button>)}
      <Member id={id} />
    </main>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Team />
    </QueryClientProvider>
  )
}`,
    tests: [
      { id: 'tanstack-query-1', label: 'shows "Loading…" and then the person', expr: `(async () => { const l = $.text().includes('Loading…'); return l && (await $.sees('Ada')) && $.text().includes('Engineer') && !$.text().includes('Loading…') })()` },
      { id: 'tanstack-query-2', label: 'another person is loaded separately', expr: `(async () => { await $.sees('Ada'); await $.click('Person 2'); const l = $.text().includes('Loading…') && !$.text().includes('Ada'); return l && (await $.sees('Sam')) })()` },
      { id: 'tanstack-query-3', label: 'going back shows Ada at once, without a new request', expr: `(async () => { await $.sees('Ada'); await $.click('Person 2'); await $.sees('Sam'); await $.click('Person 1'); const now = $.text().includes('Ada'); await $.wait(150); return now && $.module('./api.js').server.requests.join() === '1,2' })()` },
      { id: 'tanstack-query-4', label: 'a failure can be tried again', expr: `(async () => { await $.click('Person 3'); const e = await $.sees('Could not load this person'); await $.click('Try again'); await $.wait(200); return e && $.module('./api.js').server.requests.filter(r => r === 3).length === 2 })()` },
    ],
    solution: `import { useState } from 'react'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { getMember } from './api.js'

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

const useMember = (id) =>
  useQuery({ queryKey: ['member', id], queryFn: () => getMember(id), staleTime: 60_000 })

function Member({ id }) {
  const { data: member, isPending, error, refetch } = useMember(id)

  if (isPending) return <p>Loading…</p>
  if (error) {
    return (
      <div role="alert">
        <p>Could not load this person</p>
        <button onClick={() => refetch()}>Try again</button>
      </div>
    )
  }
  return <p>{member.name}, {member.role}</p>
}

function Team() {
  const [id, setId] = useState(1)
  return (
    <main>
      {[1, 2, 3].map(n => <button key={n} onClick={() => setId(n)}>Person {n}</button>)}
      <Member id={id} />
    </main>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Team />
    </QueryClientProvider>
  )
}`,
  },
}

export const queryMutations = {
  id: 'query-mutations',
  title: 'Changing data on the server',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Reading is half the job. When someone adds, edits or deletes something, the server changes, and every copy on screen has to follow. A mutation sends the change, and then tells the cache what is no longer right.' },
    { t: 'code', lang: 'jsx', code: `import { useMutation, useQueryClient } from '@tanstack/react-query'

function AddTask() {
  const queryClient = useQueryClient()
  const addTask = useMutation({
    mutationFn: (title) => postTask({ title }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  })

  function handleSubmit(e) {
    e.preventDefault()
    const form = e.target
    addTask.mutate(new FormData(form).get('title'), { onSuccess: () => form.reset() })
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>Task <input name="title" required /></label>
      <button disabled={addTask.isPending}>{addTask.isPending ? 'Adding…' : 'Add'}</button>
      {addTask.isError && <p role="alert">Could not add the task. Please try again.</p>}
    </form>
  )
}`, explain: [
      'mutationFn — the request that changes something; it runs when you ask, not by itself',
      "invalidateQueries({ queryKey: ['tasks'] }) — marks every query whose key starts with tasks as old, and reloads those on screen",
      'addTask.mutate(title) — sends it; the second argument can hold what this one form wants to do afterwards',
      'form.reset() only after success — if it fails, nobody has to type it again',
      'addTask.isPending — disables the button, so a double click does not add two',
    ]},
    { t: 'h', text: 'Why keys are lists' },
    { t: 'p', text: "Invalidating ['tasks'] also hits ['tasks', { status: 'open' }] and ['tasks', 7], because they begin the same way. So order your keys from general to specific, and one line refreshes everything about a topic." },
    { t: 'h', text: 'Using the answer' },
    { t: 'p', text: 'Often the server replies with the changed record. Put it into the cache and save a request.' },
    { t: 'code', lang: 'jsx', code: `onSuccess: (task) => {
  queryClient.setQueryData(['tasks', task.id], task)
  queryClient.invalidateQueries({ queryKey: ['tasks', 'list'] })
}` },
    { t: 'h', text: 'What can go wrong' },
    { t: 'list', items: [
      'The connection drops: show a message near the button, and keep what was typed',
      'The server says the data is not valid (400 or 422): show its messages at the right fields',
      'Not signed in any more (401): go to the login page',
      'Someone else changed it first (409): say so, and offer the newest version',
    ]},
    { t: 'p', text: 'Mutations are not repeated automatically, on purpose. A repeated payment would be worse than a failed one.' },
    { t: 'h', text: 'Deleting' },
    { t: 'p', text: 'Ask before you delete something that cannot be restored, and name it in the question: "Delete the project Website?" Where it is possible, delete at once and offer Undo instead. People click OK on questions without reading them.' },
    { t: 'tip', text: 'Never keep server data in useState as well. As soon as you copy data from a query into state, you have two versions, and invalidating refreshes only one.' },
  ],
  exercise: {
    task: 'Connect this guest list to the server in api.js. Show the guests with a query. The form adds one with a mutation: the button says "Adding…" and is disabled meanwhile, the list is refreshed, and the field is emptied. If it fails, show the server\'s message with role="alert" and keep the text. "Remove Ada" removes a guest the same way.',
    hint: 'Two mutations, both with onSuccess: () => queryClient.invalidateQueries({ queryKey: ["guests"] }). The message is in add.error.message.',
    file: 'app.jsx',
    files: {
      'api.js': `let guests = [{ id: 1, name: 'Ada' }]
const wait = () => new Promise(resolve => setTimeout(resolve, 80))

export async function getGuests() {
  await wait()
  return [...guests]
}
export async function addGuest(name) {
  await wait()
  if (guests.some(g => g.name === name)) throw new Error(\`\${name} is already on the list\`)
  guests = [...guests, { id: Date.now(), name }]
}
export async function removeGuest(id) {
  await wait()
  guests = guests.filter(g => g.id !== id)
}`,
    },
    starter: `import { useState } from 'react'
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addGuest, getGuests, removeGuest } from './api.js'

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

function Guests() {
  const [name, setName] = useState('')
  const guests = []

  return (
    <main>
      <form onSubmit={e => e.preventDefault()}>
        <label>Name <input value={name} onChange={e => setName(e.target.value)} /></label>
        <button>Add</button>
      </form>
      <ul>
        {guests.map(g => <li key={g.id}>{g.name} <button>Remove {g.name}</button></li>)}
      </ul>
    </main>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Guests />
    </QueryClientProvider>
  )
}`,
    tests: [
      { id: 'query-mutations-1', label: 'the guests come from the server', expr: `$.sees('Ada')` },
      { id: 'query-mutations-2', label: 'adding shows "Adding…", then the new guest and an empty field', expr: `(async () => { await $.sees('Ada'); await $.fill('Name', 'Grace'); await $.click('Add'); const b = $.one('form button'); const busy = b.disabled && b.textContent.includes('Adding'); return busy && (await $.eventually(() => $.all('li').length === 2)) && $.text().includes('Grace') && $.field('Name').value === '' })()` },
      { id: 'query-mutations-3', label: 'a failure shows the message and keeps the text', expr: `(async () => { await $.sees('Ada'); await $.fill('Name', 'Ada'); await $.click($.one('form button')); await $.sees('Ada is already on the list'); return $.one('[role=alert]').textContent.includes('already on the list') && $.field('Name').value === 'Ada' && $.all('li').length === 1 })()` },
      { id: 'query-mutations-4', label: 'removing works', expr: `(async () => { await $.sees('Ada'); await $.click('Remove Ada'); return $.eventually(() => $.all('li').length === 0) })()` },
    ],
    solution: `import { useState } from 'react'
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addGuest, getGuests, removeGuest } from './api.js'

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

function Guests() {
  const [name, setName] = useState('')
  const client = useQueryClient()
  const { data: guests = [], isPending, error } = useQuery({ queryKey: ['guests'], queryFn: getGuests })

  const refresh = () => client.invalidateQueries({ queryKey: ['guests'] })
  const add = useMutation({
    mutationFn: addGuest,
    onSuccess: () => { setName(''); return refresh() },
  })
  const remove = useMutation({ mutationFn: removeGuest, onSuccess: refresh })

  return (
    <main>
      <form onSubmit={e => { e.preventDefault(); add.mutate(name.trim()) }}>
        <label>Name <input required value={name} onChange={e => setName(e.target.value)} /></label>
        <button disabled={add.isPending}>{add.isPending ? 'Adding…' : 'Add'}</button>
        {add.isError && <p role="alert">{add.error.message}</p>}
      </form>
      {isPending && <p>Loading…</p>}
      {error && <p role="alert">Could not load the guests</p>}
      <ul>
        {guests.map(g => (
          <li key={g.id}>
            {g.name} <button disabled={remove.isPending} onClick={() => remove.mutate(g.id)}>Remove {g.name}</button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Guests />
    </QueryClientProvider>
  )
}`,
  },
}

export const optimisticUi = {
  id: 'optimistic-ui',
  title: 'Optimistic updates',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'When you like a post in a good app, the heart turns red under your finger, not half a second later. The app assumes that it will work, shows the result right away, and takes it back in the rare case that it fails.' },
    { t: 'h', text: 'useOptimistic' },
    { t: 'p', text: 'React has a hook for this. It shows a temporary value while an action is running, and returns to the real one afterwards.' },
    { t: 'code', lang: 'jsx', code: `import { startTransition, useOptimistic, useState } from 'react'

function LikeButton({ initial, onLike }) {
  const [likes, setLikes] = useState(initial)
  const [shown, setShown] = useOptimistic(likes)

  function handleClick() {
    startTransition(async () => {
      setShown(shown + 1)
      const saved = await onLike()
      startTransition(() => setLikes(saved))
    })
  }

  return <button onClick={handleClick}>♥ {shown}</button>
}`, explain: [
      'useOptimistic(likes) — normally the same as likes',
      'startTransition(async () => …) — marks the work as an action; the temporary value lives exactly as long as it runs',
      'setShown(shown + 1) — visible immediately',
      'startTransition(() => setLikes(saved)) — after an await, updates need their own startTransition',
      'if onLike() fails — setLikes never runs, and the old number comes back by itself',
    ]},
    { t: 'p', text: 'Inside a form action you do not need startTransition, because the action already is one. You then only call setShown.' },
    { t: 'h', text: 'With TanStack Query' },
    { t: 'p', text: 'If the data is in the query cache, change it there. The simple way is to show what the mutation is busy with.' },
    { t: 'code', lang: 'jsx', code: `const add = useMutation({
  mutationFn: postTask,
  onSettled: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
})

<ul>
  {tasks.map(t => <li key={t.id}>{t.title}</li>)}
  {add.isPending && <li style={{ opacity: 0.5 }}>{add.variables.title}</li>}
</ul>`, explain: [
      'add.variables — what you passed to mutate, available while it is running',
      'return or => invalidateQueries — the mutation stays pending until the fresh list has arrived, so the item never flickers',
    ]},
    { t: 'p', text: 'If the change must be visible in several places, change the cache itself and keep the old version for the way back.' },
    { t: 'code', lang: 'jsx', code: `onMutate: async (id) => {
  await queryClient.cancelQueries({ queryKey: ['tasks'] })
  const previous = queryClient.getQueryData(['tasks'])
  queryClient.setQueryData(['tasks'], old =>
    old.map(t => t.id === id ? { ...t, done: !t.done } : t))
  return { previous }
},
onError: (error, id, context) => {
  queryClient.setQueryData(['tasks'], context.previous)
},
onSettled: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),`, explain: [
      'cancelQueries — stops a reload that is under way, or it would overwrite our change with old data',
      'return { previous } — handed to onError as context',
      'onSettled — runs after success and after failure; the server has the last word',
    ]},
    { t: 'h', text: 'When to do it' },
    { t: 'list', items: [
      'Good: likes, ticking off a task, reordering, renaming. It nearly always works and is easy to undo',
      'Bad: payments, bookings, deleting an account. There people want to know that it really happened',
      'Always tell people when it was taken back. A tick that silently disappears destroys trust',
    ]},
    { t: 'tip', text: 'Set the network to "Slow 4G" and use your app for a minute. The places that annoy you are the ones that deserve an optimistic update. Leave the rest alone, because this code is not free.' },
  ],
  exercise: {
    task: 'Make this to-do list optimistic with useOptimistic. A tick must be visible at once, while toggleOnServer still takes its time. If the server refuses (it does for "Taxes"), the tick disappears again and an element with role="alert" says: Could not save "Taxes".',
    hint: 'const [shown, toggleShown] = useOptimistic(tasks, (current, id) => current.map(…)). In the handler: startTransition(async () => { toggleShown(id); try { … } catch { … } }). Update tasks from the server answer inside its own startTransition.',
    file: 'app.jsx',
    files: {
      'api.js': `// Returns the changed task after a while. The tax office never makes things easy.
export async function toggleOnServer(task) {
  await new Promise(resolve => setTimeout(resolve, 200))
  if (task.title === 'Taxes') throw new Error('Refused')
  return { ...task, done: !task.done }
}`,
    },
    starter: `import { startTransition, useOptimistic, useState } from 'react'
import { toggleOnServer } from './api.js'

export default function Tasks() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Laundry', done: false },
    { id: 2, title: 'Taxes', done: false },
  ])
  const [error, setError] = useState('')

  async function toggle(task) {
    const saved = await toggleOnServer(task)
    setTasks(current => current.map(t => t.id === saved.id ? saved : t))
  }

  return (
    <main>
      {tasks.map(task => (
        <label key={task.id}>
          <input type="checkbox" checked={task.done} onChange={() => toggle(task)} />
          {task.title}
        </label>
      ))}
    </main>
  )
}`,
    tests: [
      { id: 'optimistic-ui-1', label: 'the tick is visible at once', expr: `(async () => { $.field('Laundry').click(); await $.wait(50); return $.field('Laundry').checked })()` },
      { id: 'optimistic-ui-2', label: 'and it stays after the server has answered', expr: `(async () => { $.field('Laundry').click(); await $.wait(50); const early = $.field('Laundry').checked; await $.wait(350); return early && $.field('Laundry').checked && !$.one('[role=alert]')?.textContent })()` },
      { id: 'optimistic-ui-3', label: 'a refused tick appears, then goes away', expr: `(async () => { $.field('Taxes').click(); await $.wait(50); const early = $.field('Taxes').checked; await $.wait(350); return early && !$.field('Taxes').checked })()` },
      { id: 'optimistic-ui-4', label: 'and the message explains why', expr: `(async () => { $.field('Taxes').click(); return (await $.sees('Could not save "Taxes"')) && !!$.one('[role=alert]') })()` },
    ],
    solution: `import { startTransition, useOptimistic, useState } from 'react'
import { toggleOnServer } from './api.js'

export default function Tasks() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Laundry', done: false },
    { id: 2, title: 'Taxes', done: false },
  ])
  const [error, setError] = useState('')
  const [shown, toggleShown] = useOptimistic(tasks, (current, id) =>
    current.map(t => t.id === id ? { ...t, done: !t.done } : t))

  function toggle(task) {
    startTransition(async () => {
      toggleShown(task.id)
      setError('')
      try {
        const saved = await toggleOnServer(task)
        startTransition(() => {
          setTasks(current => current.map(t => t.id === saved.id ? saved : t))
        })
      } catch {
        startTransition(() => setError(\`Could not save "\${task.title}"\`))
      }
    })
  }

  return (
    <main>
      {shown.map(task => (
        <label key={task.id}>
          <input type="checkbox" checked={task.done} onChange={() => toggle(task)} />
          {task.title}
        </label>
      ))}
      {error && <p role="alert">{error}</p>}
    </main>
  )
}`,
  },
}

export const errorsSuspense = {
  id: 'errors-suspense',
  title: 'Error boundaries & Suspense',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'If one component throws an error while rendering, React removes the whole app and leaves a white page. A broken chart should not take the navigation with it. Error boundaries limit the damage, and Suspense does the same for waiting.' },
    { t: 'h', text: 'Error boundaries' },
    { t: 'p', text: 'A boundary catches errors from everything below it and shows something else instead. It is the one thing in React that still needs a class. Most teams use the small package react-error-boundary, but you should have seen the inside once.' },
    { t: 'code', file: 'ErrorBoundary.jsx', code: `import { Component } from 'react'

export class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    reportToServer(error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert">
          <p>This part could not be shown.</p>
          <button onClick={() => this.setState({ error: null })}>Try again</button>
        </div>
      )
    }
    return this.props.children
  }
}`, explain: [
      'getDerivedStateFromError — called when something below throws; what it returns becomes the state',
      'componentDidCatch — the place to report the error, so you hear about it before your users write',
      "setState({ error: null }) — tries to draw the children again",
      'this.props.children — normally the boundary is invisible',
    ]},
    { t: 'code', lang: 'jsx', code: `<Layout>
  <ErrorBoundary><SalesChart /></ErrorBoundary>
  <ErrorBoundary><LatestOrders /></ErrorBoundary>
</Layout>` },
    { t: 'p', text: 'Put one around the whole app as a last resort, one around each page, and one around parts that can live without each other.' },
    { t: 'h', text: 'What a boundary does not catch' },
    { t: 'list', items: [
      'Errors in event handlers, such as onClick. Use try and catch there and set a state',
      'Errors after an await in an effect, or in a timer',
      'Errors in the boundary itself',
      'It does catch errors thrown in form actions and in startTransition',
    ]},
    { t: 'h', text: 'Suspense' },
    { t: 'p', text: 'Suspense shows a fallback while something below it is not ready yet: data, or code that is still being downloaded. The component itself no longer deals with loading.' },
    { t: 'code', lang: 'jsx', code: `import { Suspense } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'

function LatestOrders() {
  const { data: orders } = useSuspenseQuery({ queryKey: ['orders'], queryFn: getOrders })
  return <OrderTable orders={orders} />
}

<ErrorBoundary>
  <Suspense fallback={<TableSkeleton />}>
    <LatestOrders />
  </Suspense>
</ErrorBoundary>`, explain: [
      'useSuspenseQuery — there is always data; if not, the component waits and the nearest Suspense shows its fallback',
      'if the request fails — it throws, and the nearest error boundary takes over',
      'LatestOrders — only describes the good case, in two lines',
    ]},
    { t: 'p', text: 'A place for Suspense is a design decision: what should appear together? One boundary around a page gives one skeleton and then everything. Three boundaries let each part appear when it is ready.' },
    { t: 'h', text: 'use: reading a promise' },
    { t: 'p', text: 'Underneath is the function use. Give it a promise and it waits with Suspense. But the promise must come from outside the component, or be cached. A promise created while rendering would be a new one each time, and never finish.' },
    { t: 'code', lang: 'jsx', code: `const newsPromise = getNews()          // outside the component, once

function News() {
  const items = use(newsPromise)
  return items.map(i => <p key={i.id}>{i.title}</p>)
}` },
    { t: 'tip', text: 'Test your boundaries: put throw new Error("test") at the top of a component and look at the page. In development React shows its own red overlay first. Close it to see what your users would see.' },
  ],
  exercise: {
    task: 'Protect this dashboard. Write an ErrorBoundary with "This part is not available" (role="alert") and a "Try again" button. Give Weather and News each their own boundary and Suspense, with the fallbacks "Loading weather…" and "Loading news…". The weather fails the first time and works the second. News must appear in any case.',
    hint: 'Copy the class from the lesson. For "Try again", a new promise is needed too: keep the promise in the state of Dashboard, and let the boundary call an onReset prop that makes a new one with setWeather(getWeather()).',
    file: 'app.jsx',
    files: {
      'api.js': `let attempts = 0

export async function getWeather() {
  attempts++
  const failing = attempts === 1
  await new Promise(resolve => setTimeout(resolve, 60))
  if (failing) throw new Error('Weather service is down')
  return { text: 'Sunny, 21 °C' }
}

export async function getNews() {
  await new Promise(resolve => setTimeout(resolve, 150))
  return ['React 19.3 is out', 'Local team wins']
}`,
    },
    starter: `import { Component, Suspense, use, useState } from 'react'
import { getNews, getWeather } from './api.js'

const firstWeather = getWeather()
firstWeather.catch(() => {}) // the boundary will show the error
const newsPromise = getNews()

function Weather({ promise }) {
  const weather = use(promise)
  return <p>{weather.text}</p>
}

function News() {
  const items = use(newsPromise)
  return <ul>{items.map(i => <li key={i}>{i}</li>)}</ul>
}

export default function Dashboard() {
  const [weather, setWeather] = useState(firstWeather)

  return (
    <main>
      <h1>Good morning</h1>
      <Weather promise={weather} />
      <News />
    </main>
  )
}`,
    tests: [
      { id: 'errors-suspense-1', label: 'at the start both parts say they are loading', expr: `$.text().includes('Good morning') && $.text().includes('Loading weather…') && $.text().includes('Loading news…')` },
      { id: 'errors-suspense-2', label: 'the failed weather does not harm the news', expr: `(async () => (await $.sees('Local team wins')) && $.text().includes('Good morning') && $.one('[role=alert]').textContent.includes('This part is not available'))()` },
      { id: 'errors-suspense-3', label: 'the error stays in its own part: the news is a list outside the alert', expr: `(async () => { await $.sees('This part is not available'); await $.sees('Local team wins'); return $.all('[role=alert]').length === 1 && !$.one('[role=alert]').textContent.includes('Local team') && $.all('li').length === 2 })()` },
      { id: 'errors-suspense-4', label: '"Try again" brings the weather', expr: `(async () => { await $.sees('This part is not available'); await $.click('Try again'); return (await $.sees('Sunny')) && !$.one('[role=alert]') })()` },
    ],
    solution: `import { Component, Suspense, use, useState } from 'react'
import { getNews, getWeather } from './api.js'

const firstWeather = getWeather()
firstWeather.catch(() => {}) // the boundary will show the error
const newsPromise = getNews()

class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  reset = () => {
    this.props.onReset?.()
    this.setState({ error: null })
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert">
          <p>This part is not available</p>
          <button onClick={this.reset}>Try again</button>
        </div>
      )
    }
    return this.props.children
  }
}

function Weather({ promise }) {
  const weather = use(promise)
  return <p>{weather.text}</p>
}

function News() {
  const items = use(newsPromise)
  return <ul>{items.map(i => <li key={i}>{i}</li>)}</ul>
}

export default function Dashboard() {
  const [weather, setWeather] = useState(firstWeather)

  return (
    <main>
      <h1>Good morning</h1>
      <ErrorBoundary onReset={() => setWeather(getWeather())}>
        <Suspense fallback={<p>Loading weather…</p>}>
          <Weather promise={weather} />
        </Suspense>
      </ErrorBoundary>
      <ErrorBoundary>
        <Suspense fallback={<p>Loading news…</p>}>
          <News />
        </Suspense>
      </ErrorBoundary>
    </main>
  )
}`,
  },
}
