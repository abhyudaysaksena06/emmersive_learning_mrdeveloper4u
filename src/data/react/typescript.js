// React lessons: TypeScript with React.
export const tsProps = {
  id: 'ts-props',
  title: 'Typing props & events',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Most React jobs use TypeScript. The good news: if you finished the TypeScript lessons of the JavaScript track, you know nearly everything. With React you mainly describe props, and in return the editor tells you what a component accepts and complains before the browser does.' },
    { t: 'code', lang: 'bash', code: `npm create vite@latest my-app -- --template react-ts` },
    { t: 'code', file: 'OrderRow.tsx', code: `type OrderRowProps = {
  customer: string
  total: number
  status: 'open' | 'paid' | 'late'
  note?: string
  onOpen: (id: string) => void
}

export function OrderRow({ customer, total, status, note, onOpen }: OrderRowProps) {
  …
}

<OrderRow customer="Ada" total="12" status="payed" onOpen={open} />
//                       ~~~~~      ~~~~~~`, explain: [
      "'open' | 'paid' | 'late' — only these words; the editor suggests them, and \"payed\" is an error",
      'note?: string — optional',
      'onOpen: (id: string) => void — a function that receives a text and returns nothing useful',
      '}: OrderRowProps — the type goes after the destructured props',
    ]},
    { t: 'p', text: 'You do not have to write what a component returns. TypeScript works it out. In older code you will meet React.FC. It is not wrong, but nobody needs it.' },
    { t: 'h', text: 'Children and elements' },
    { t: 'code', lang: 'tsx', code: `import type { ReactNode } from 'react'

type CardProps = {
  title: string
  icon?: ReactNode
  children: ReactNode
}`, explain: [
      'ReactNode — anything React can show: text, numbers, elements, lists, null',
      'import type — only for the type checker; it disappears from the finished code',
    ]},
    { t: 'h', text: 'Everything a real button can do' },
    { t: 'code', lang: 'tsx', code: `import type { ComponentProps } from 'react'

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'quiet'
}

export function Button({ variant = 'primary', ...rest }: ButtonProps) {
  return <button className={\`btn btn-\${variant}\`} {...rest} />
}`, explain: [
      "ComponentProps<'button'> — every prop of a real button: onClick, disabled, type, aria-label…",
      '& { … } — plus your own',
    ]},
    { t: 'p', text: 'ComponentProps<typeof OrderRow> gives you the props of one of your own components. Omit<…, "size"> leaves one out.' },
    { t: 'h', text: 'Events' },
    { t: 'p', text: 'Inside the JSX you need no types, because TypeScript knows what onChange passes. A handler that stands on its own does need one. Hover over onChange in your editor and copy what it says.' },
    { t: 'code', lang: 'tsx', code: `import type { ChangeEvent, KeyboardEvent, SubmitEvent } from 'react'

function handleChange(e: ChangeEvent<HTMLInputElement>) {
  setQuery(e.target.value)
}
function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
  e.preventDefault()
}` },
    { t: 'p', text: 'In existing projects you will often see FormEvent for submit handlers. It is the older name for the same job.' },
    { t: 'h', text: 'Props that depend on each other' },
    { t: 'p', text: 'A button that is sometimes a link needs either onClick or href, never both. A union of two shapes says exactly that.' },
    { t: 'code', lang: 'tsx', code: `type ActionProps =
  | { kind: 'link'; href: string; label: string }
  | { kind: 'button'; onClick: () => void; label: string }

function Action(props: ActionProps) {
  if (props.kind === 'link') return <a href={props.href}>{props.label}</a>
  return <button onClick={props.onClick}>{props.label}</button>
}`, explain: [
      "kind: 'link' — the field that tells the two apart",
      'props.href inside the if — allowed only there, because TypeScript now knows which one it is',
    ]},
    { t: 'tip', text: 'The preview on this page runs your code but does not check the types. In your own project, npm run build does, and so does your editor while you type. Do the exercises there as well.' },
  ],
  exercise: {
    task: 'Turn this JavaScript component into good TypeScript. Write a type AlertProps with: tone ("info", "success" or "error", default "info"), title, an optional onClose function, and children. For errors the role is "alert", otherwise "status". The "Close" button exists only with onClose. Then write a type for the props of IconButton that accepts everything a button accepts plus a required label, used as aria-label.',
    hint: 'type AlertProps = { tone?: "info" | "success" | "error"; … children: ReactNode }. For the second: ComponentProps<"button"> & { label: string }.',
    file: 'app.tsx',
    starter: `import type { ComponentProps, ReactNode } from 'react'

export function IconButton({ label, ...rest }) {
  return <button />
}

export function Alert({ tone, title, onClose, children }) {
  return (
    <section>
      <strong>{title}</strong>
    </section>
  )
}

export default function App() {
  return (
    <main>
      <Alert title="Saved" tone="success">Your changes are live.</Alert>
      <Alert title="Payment failed" tone="error" onClose={() => console.log('closed')}>
        Please check your card.
      </Alert>
    </main>
  )
}`,
    tests: [
      { id: 'ts-props-1', label: 'success is a status, an error is an alert', expr: `$.one('[role=status]')?.textContent.includes('Your changes are live.') && $.one('[role=alert]')?.textContent.includes('Please check your card.')` },
      { id: 'ts-props-2', label: '"Close" exists only with onClose, and calls it', expr: `(() => { let n = 0; const { Alert } = $.exports; const a = $.render($.h(Alert, { title: 'x', onClose: () => { n++ } }, 'y')); const b = $.render($.h(Alert, { title: 'x' }, 'y')); a.getByRole('button', { name: /close/i }).click(); return n === 1 && !b.queryByRole('button') && !!b.queryByRole('status') })()` },
      { id: 'ts-props-3', label: 'IconButton passes everything on and uses the label', expr: `(() => { let n = 0; const r = $.render($.h($.exports.IconButton, { label: 'Search', className: 'big', onClick: () => { n++ } }, '?')); const b = r.getByRole('button', { name: 'Search' }); b.click(); return n === 1 && b.classList.contains('big') && b.textContent === '?' })()` },
      { id: 'ts-props-4', label: 'the props have types: a union for tone, ReactNode and ComponentProps', expr: `/tone\\?:\\s*\\|?\\s*['"](info|success|error)['"]\\s*\\|/.test($.source) && /children\\??:\\s*ReactNode/.test($.source) && /ComponentProps<\\s*['"]button['"]\\s*>/.test($.source) && !/:\\s*any\\b/.test($.source)` },
    ],
    solution: `import type { ComponentProps, ReactNode } from 'react'

type IconButtonProps = ComponentProps<'button'> & {
  label: string
}

export function IconButton({ label, ...rest }: IconButtonProps) {
  return <button type="button" aria-label={label} {...rest} />
}

type AlertProps = {
  tone?: 'info' | 'success' | 'error'
  title: string
  onClose?: () => void
  children: ReactNode
}

export function Alert({ tone = 'info', title, onClose, children }: AlertProps) {
  return (
    <section role={tone === 'error' ? 'alert' : 'status'} className={\`alert alert-\${tone}\`}>
      <strong>{title}</strong>
      <div>{children}</div>
      {onClose && <IconButton label="Close" onClick={onClose}>✕</IconButton>}
    </section>
  )
}

export default function App() {
  return (
    <main>
      <Alert title="Saved" tone="success">Your changes are live.</Alert>
      <Alert title="Payment failed" tone="error" onClose={() => console.log('closed')}>
        Please check your card.
      </Alert>
    </main>
  )
}`,
  },
}

export const tsHooks = {
  id: 'ts-hooks',
  title: 'Typing state, reducers & context',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Hooks usually need no types at all. TypeScript sees useState(0) and knows it is a number. You only help in the few places where the first value does not tell the whole story.' },
    { t: 'code', lang: 'tsx', code: `const [count, setCount] = useState(0)                    // number, nothing to do
const [user, setUser] = useState<User | null>(null)      // null now, a User later
const [items, setItems] = useState<Item[]>([])           // an empty list says nothing about its items
const [status, setStatus] = useState<'idle' | 'sending' | 'failed'>('idle')`, explain: [
      'useState<User | null>(null) — without the type, TypeScript believes it will always be null',
      'user.name — an error until you have checked that user is not null; that check is the point',
      "<'idle' | 'sending' | 'failed'> — setStatus('done') is now a mistake you see right away",
    ]},
    { t: 'h', text: 'Refs' },
    { t: 'code', lang: 'tsx', code: `const inputRef = useRef<HTMLInputElement>(null)
inputRef.current?.focus()

const timer = useRef<number | undefined>(undefined)` },
    { t: 'p', text: 'The ?. is not decoration. The element really can be missing, before the first render and after the last.' },
    { t: 'h', text: 'Impossible states, with types' },
    { t: 'code', lang: 'tsx', code: `type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; orders: Order[] }

const [state, setState] = useState<LoadState>({ status: 'loading' })

if (state.status === 'loading') return <Spinner />
if (state.status === 'error') return <p>{state.message}</p>
return <OrderTable orders={state.orders} />`, explain: [
      "status: 'ready'; orders — orders exist only together with ready, so you cannot forget to check",
      'the last line — TypeScript knows it can only be ready here',
    ]},
    { t: 'h', text: 'Reducers' },
    { t: 'code', lang: 'tsx', code: `type Action =
  | { type: 'added'; product: Product }
  | { type: 'removed'; id: string }
  | { type: 'cleared' }

function cartReducer(items: CartItem[], action: Action): CartItem[] {
  switch (action.type) {
    case 'added': return [...items, { ...action.product, quantity: 1 }]
    case 'removed': return items.filter(i => i.id !== action.id)
    case 'cleared': return []
  }
}

const [items, dispatch] = useReducer(cartReducer, [])
dispatch({ type: 'removed' })      // error: id is missing`, explain: [
      'action.product — exists only in the "added" branch',
      '): CartItem[] — if you add an action and forget its case, this return type makes it an error',
    ]},
    { t: 'h', text: 'Context' },
    { t: 'code', lang: 'tsx', code: `type Auth = { user: User | null; signOut: () => Promise<void> }
const AuthContext = createContext<Auth | null>(null)

export function useAuth(): Auth {
  const auth = use(AuthContext)
  if (!auth) throw new Error('useAuth needs an AuthProvider above it')
  return auth
}` },
    { t: 'p', text: 'The throw also removes null from the type. Everyone who calls useAuth gets a complete Auth and has nothing to check.' },
    { t: 'h', text: 'Hooks that return a pair' },
    { t: 'code', lang: 'tsx', code: `function useToggle(start = false) {
  const [isOn, setIsOn] = useState(start)
  return [isOn, () => setIsOn(v => !v)] as const
}` },
    { t: 'p', text: 'Without as const the result is "a list of booleans and functions", in any order. With it, first is the boolean and second is the function.' },
    { t: 'tip', text: 'If you are about to write as SomeType or any to silence an error, wait a moment. In nine cases out of ten the error is right, and the code would have failed for a user.' },
  ],
  exercise: {
    task: 'Type this upload queue and finish the reducer. Upload is a union: { status: "waiting" }, { status: "uploading"; percent: number }, { status: "failed"; reason: string } or { status: "done"; url: string }, each together with id and name. Write the Action union for "progressed" (id, percent), "failed" (id, reason) and "finished" (id, url). At "finished" the link appears, at "failed" the reason.',
    hint: 'type Upload = { id: string; name: string } & ( { status: "waiting" } | … ). In the reducer, build the new item from id and name only, so that old fields such as percent do not stay behind.',
    file: 'app.tsx',
    starter: `import { useReducer } from 'react'

type Upload = any
type Action = any

export function uploadsReducer(uploads: Upload[], action: Action): Upload[] {
  return uploads
}

function UploadRow({ upload }: { upload: Upload }) {
  return <li>{upload.name}</li>
}

const START: Upload[] = [
  { id: 'a', name: 'cat.png', status: 'waiting' },
  { id: 'b', name: 'dog.png', status: 'waiting' },
]

export default function Uploads() {
  const [uploads, dispatch] = useReducer(uploadsReducer, START)
  return (
    <main>
      <ul>{uploads.map(u => <UploadRow key={u.id} upload={u} />)}</ul>
      <button onClick={() => dispatch({ type: 'progressed', id: 'a', percent: 40 })}>Cat 40%</button>
      <button onClick={() => dispatch({ type: 'finished', id: 'a', url: '/files/cat.png' })}>Cat done</button>
      <button onClick={() => dispatch({ type: 'failed', id: 'b', reason: 'File is too large' })}>Dog fails</button>
    </main>
  )
}`,
    tests: [
      { id: 'ts-hooks-1', label: 'progress is shown as 40%', expr: `(async () => { await $.click('Cat 40%'); return $.all('li')[0].textContent.includes('40%') && !$.all('li')[1].textContent.includes('%') })()` },
      { id: 'ts-hooks-2', label: 'a finished upload is a link', expr: `(async () => { await $.click('Cat 40%'); await $.click('Cat done'); return $.one('li a')?.getAttribute('href') === '/files/cat.png' && !$.all('li')[0].textContent.includes('%') })()` },
      { id: 'ts-hooks-3', label: 'a failed upload shows the reason', expr: `(async () => { await $.click('Dog fails'); return $.all('li')[1].textContent.includes('File is too large') })()` },
      { id: 'ts-hooks-4', label: 'old fields do not stay behind', expr: `(() => { const r = $.exports.uploadsReducer; const next = r([{ id: 'a', name: 'x', status: 'uploading', percent: 40 }], { type: 'finished', id: 'a', url: '/u' })[0]; return next.status === 'done' && next.url === '/u' && !('percent' in next) })()` },
      { id: 'ts-hooks-5', label: 'both unions are written, and there is no any', expr: `!/\\bany\\b/.test($.source.replace(/\\/\\/.*/g, '')) && /status:\\s*['"]uploading['"];?,?\\s*percent:\\s*number/.test($.source) && /type:\\s*['"]failed['"][^}]*reason:\\s*string/.test($.source)` },
    ],
    solution: `import { useReducer } from 'react'

type Upload = { id: string; name: string } & (
  | { status: 'waiting' }
  | { status: 'uploading'; percent: number }
  | { status: 'failed'; reason: string }
  | { status: 'done'; url: string }
)

type Action =
  | { type: 'progressed'; id: string; percent: number }
  | { type: 'failed'; id: string; reason: string }
  | { type: 'finished'; id: string; url: string }

export function uploadsReducer(uploads: Upload[], action: Action): Upload[] {
  return uploads.map((upload): Upload => {
    if (upload.id !== action.id) return upload
    const { id, name } = upload
    switch (action.type) {
      case 'progressed': return { id, name, status: 'uploading', percent: action.percent }
      case 'failed': return { id, name, status: 'failed', reason: action.reason }
      case 'finished': return { id, name, status: 'done', url: action.url }
    }
  })
}

function UploadRow({ upload }: { upload: Upload }) {
  switch (upload.status) {
    case 'waiting': return <li>{upload.name}: waiting</li>
    case 'uploading': return <li>{upload.name}: {upload.percent}%</li>
    case 'failed': return <li>{upload.name}: {upload.reason}</li>
    case 'done': return <li><a href={upload.url}>{upload.name}</a></li>
  }
}

const START: Upload[] = [
  { id: 'a', name: 'cat.png', status: 'waiting' },
  { id: 'b', name: 'dog.png', status: 'waiting' },
]

export default function Uploads() {
  const [uploads, dispatch] = useReducer(uploadsReducer, START)
  return (
    <main>
      <ul>{uploads.map(u => <UploadRow key={u.id} upload={u} />)}</ul>
      <button onClick={() => dispatch({ type: 'progressed', id: 'a', percent: 40 })}>Cat 40%</button>
      <button onClick={() => dispatch({ type: 'finished', id: 'a', url: '/files/cat.png' })}>Cat done</button>
      <button onClick={() => dispatch({ type: 'failed', id: 'b', reason: 'File is too large' })}>Dog fails</button>
    </main>
  )
}`,
  },
}

export const tsData = {
  id: 'ts-data',
  title: 'API data & generic components',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'TypeScript checks your code, not the server. At the border, where data arrives, types are only a promise that nobody has verified. This lesson makes that border safe, and then builds components that work with any type.' },
    { t: 'h', text: 'The lie in every fetch' },
    { t: 'code', lang: 'ts', code: `const res = await fetch('/api/orders')
const orders: Order[] = await res.json()` },
    { t: 'p', text: 'This compiles, whatever the server sends. If total arrives as "12.50" instead of 12.5, you find out in a calculation three components later. So check once, right where the data comes in. Many teams use Zod for that.' },
    { t: 'code', file: 'orders/api.ts', code: `import { z } from 'zod'

const Order = z.object({
  id: z.string(),
  customer: z.string(),
  total: z.number(),
  status: z.enum(['open', 'paid', 'late']),
  note: z.string().optional(),
})
export type Order = z.infer<typeof Order>

export async function getOrders(): Promise<Order[]> {
  const res = await fetch('/api/orders')
  if (!res.ok) throw new Error(\`Server answered \${res.status}\`)
  return z.array(Order).parse(await res.json())
}`, explain: [
      'z.object({ … }) — a description that exists while the program runs, unlike a type',
      'z.infer<typeof Order> — the TypeScript type, made from it, so you write the shape once',
      '.parse(…) — returns checked data or throws an error that names the wrong field',
    ]},
    { t: 'p', text: 'With TanStack Query you then write no types at all. useQuery sees what getOrders returns, and data is Order[] | undefined.' },
    { t: 'h', text: 'Generic components' },
    { t: 'p', text: 'A table that works for orders, people and products cannot know the type of its rows. But it can promise that everything fits together.' },
    { t: 'code', lang: 'tsx', code: `type Column<T> = {
  header: string
  cell: (row: T) => ReactNode
}

type TableProps<T> = {
  rows: T[]
  columns: Column<T>[]
  getKey: (row: T) => string
}

function Table<T>({ rows, columns, getKey }: TableProps<T>) {
  return (
    <table>
      <thead>
        <tr>{columns.map(c => <th key={c.header}>{c.header}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map(row => (
          <tr key={getKey(row)}>
            {columns.map(c => <td key={c.header}>{c.cell(row)}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}`, explain: [
      '<T> — a placeholder: "some type, decided by whoever uses me"',
      'rows: T[] and cell: (row: T) => … — the same T, so the columns must fit the rows',
      'getKey — the table does not know which field is unique, so it asks',
    ]},
    { t: 'code', lang: 'tsx', code: `<Table
  rows={orders}
  getKey={order => order.id}
  columns={[
    { header: 'Customer', cell: order => order.customer },
    { header: 'Total', cell: order => formatMoney(order.total) },
  ]}
/>` },
    { t: 'p', text: 'Nobody wrote a type here. T is Order because rows is Order[], and order.custmer is underlined in red.' },
    { t: 'h', text: 'Making types from types' },
    { t: 'code', lang: 'ts', code: `type NewOrder = Omit<Order, 'id'>          // what the form produces
type OrderPatch = Partial<Order>           // some of the fields
type Status = Order['status']              // 'open' | 'paid' | 'late'
const LABELS: Record<Status, string> = { open: 'Open', paid: 'Paid', late: 'Late' }` },
    { t: 'p', text: 'The last line is one of the most useful in practice. When someone adds the status "refunded", TypeScript lists every place that has no label for it yet.' },
    { t: 'tip', text: 'Bring strictness in slowly in an old project: rename one file at a time to .tsx and fix what turns red. A repository that is half converted is normal and fine.' },
  ],
  exercise: {
    task: 'Write a generic Select<T>. Props: label, options (T[]), value (T), getKey, getLabel and onChange, which receives the whole object and not the text. Then write parseCity(data: unknown): City. It returns { id, name } if id is a number and name a non-empty text, and otherwise throws an Error that names the wrong field. App must work without changes.',
    hint: 'In the select, use getKey(option) as the value of each option, and find the object in onChange: options.find(o => getKey(o) === e.target.value). In parseCity check typeof data !== "object" || data === null first.',
    file: 'app.tsx',
    starter: `import { useState } from 'react'

export type City = { id: number; name: string }

export function parseCity(data: unknown): City {
  return data as City
}

type SelectProps<T> = {
  label: string
  options: T[]
}

export function Select<T>({ label, options }: SelectProps<T>) {
  return <label>{label} <select /></label>
}

const cities = [{ id: 1, name: 'Oslo' }, { id: 2, name: 'Rome' }, { id: 3, name: 'Lima' }].map(parseCity)

export default function App() {
  const [city, setCity] = useState(cities[0])
  return (
    <main>
      <Select
        label="City"
        options={cities}
        value={city}
        getKey={c => String(c.id)}
        getLabel={c => c.name}
        onChange={setCity}
      />
      <p>You chose {city.name}, number {city.id}</p>
    </main>
  )
}`,
    tests: [
      { id: 'ts-data-1', label: 'the select shows three cities', expr: `$.all('option').map(o => o.textContent).join() === 'Oslo,Rome,Lima' && $.field('City').value === '1'` },
      { id: 'ts-data-2', label: 'choosing gives back the whole object', expr: `(async () => { await $.choose('City', '3'); return $.text().includes('You chose Lima, number 3') })()` },
      { id: 'ts-data-3', label: 'it works with another type too', expr: `(() => { const got = []; const opts = ['s', 'm']; const r = $.render($.h($.exports.Select, { label: 'Size', options: opts, value: 'm', getKey: x => x, getLabel: x => x.toUpperCase(), onChange: x => got.push(x) })); const s = r.getByLabelText('Size'); const start = s.value === 'm'; $.fireEvent.change(s, { target: { value: 's' } }); return start && got.join() === 's' })()` },
      { id: 'ts-data-4', label: 'parseCity accepts good data and rejects bad data', expr: `(() => { const p = $.exports.parseCity; const err = d => { try { p(d); return '' } catch (e) { return e.message } }; return p({ id: 4, name: 'Bonn' }).name === 'Bonn' && err({ id: '4', name: 'Bonn' }).includes('id') && err({ id: 4, name: '' }).includes('name') && !!err(null) && !!err('Bonn') })()` },
    ],
    solution: `import { useState } from 'react'

export type City = { id: number; name: string }

export function parseCity(data: unknown): City {
  if (typeof data !== 'object' || data === null) throw new Error('A city must be an object')
  if (!('id' in data) || typeof data.id !== 'number') throw new Error('id must be a number')
  if (!('name' in data) || typeof data.name !== 'string' || !data.name) throw new Error('name must not be empty')
  return { id: data.id, name: data.name }
}

type SelectProps<T> = {
  label: string
  options: T[]
  value: T
  getKey: (option: T) => string
  getLabel: (option: T) => string
  onChange: (option: T) => void
}

export function Select<T>({ label, options, value, getKey, getLabel, onChange }: SelectProps<T>) {
  function handleChange(key: string) {
    const option = options.find(o => getKey(o) === key)
    if (option !== undefined) onChange(option)
  }
  return (
    <label>
      {label}{' '}
      <select value={getKey(value)} onChange={e => handleChange(e.target.value)}>
        {options.map(o => <option key={getKey(o)} value={getKey(o)}>{getLabel(o)}</option>)}
      </select>
    </label>
  )
}

const cities = [{ id: 1, name: 'Oslo' }, { id: 2, name: 'Rome' }, { id: 3, name: 'Lima' }].map(parseCity)

export default function App() {
  const [city, setCity] = useState(cities[0])
  return (
    <main>
      <Select
        label="City"
        options={cities}
        value={city}
        getKey={c => String(c.id)}
        getLabel={c => c.name}
        onChange={setCity}
      />
      <p>You chose {city.name}, number {city.id}</p>
    </main>
  )
}`,
  },
}
