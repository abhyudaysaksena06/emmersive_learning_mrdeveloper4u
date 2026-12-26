// Final project. Code with a file name comes from examples/team-dashboard, which has the
// full tested app. npm test fails if they drift apart.

export const dashboardPlan = {
  id: 'dashboard-plan',
  title: "Plan the dashboard & write its rules",
  minutes: 60,
  blocks: [
    { t: 'p', text: "The final project is a team dashboard: what is everyone working on, who has too much to do, and what is late? Tools like this exist in every company, so an interviewer understands it at once, and it needs almost everything from this track." },
    { t: 'p', text: "Plan for two weeks of evenings. Work as you would in a job: one branch and one pull request per milestone." },
    { t: 'h', text: "What it must do" },
    { t: 'list', items: [
      "An overview: number of open, overdue and unassigned tasks, and the open tasks per person",
      "A list with search, filters and sorting, all kept in the address",
      "Change a status right in the list. It shows at once, and goes back if saving fails",
      "Add, edit and delete tasks, with a form that explains what to fix",
      "Loading, error and empty states on every page",
      "Completely usable with the keyboard, and on a phone 360 pixels wide",
      "TypeScript, tests for the rules, the components and one path in a real browser",
      "Live, with a README",
    ]},
    { t: 'h', text: "Where does each piece of state live?" },
    { t: 'p', text: "Answer this before the first component. It is the most important decision in a React app, and the first thing an experienced reviewer looks for." },
    { t: 'code', lang: "text", code: `tasks, members        → the server        → TanStack Query
search, filters, sort → the address       → useSearchParams
half-typed form       → the form          → useState
overdue, counts       → nowhere           → calculated from the tasks` },
    { t: 'h', text: "Set it up" },
    { t: 'code', lang: "bash", code: `npm create vite@latest team-dashboard -- --template react-ts
cd team-dashboard
npm install react-router @tanstack/react-query
npm install -D vitest jsdom @testing-library/react @testing-library/dom \\
  @testing-library/user-event @testing-library/jest-dom @playwright/test @types/node
npx playwright install chromium
git init -b main && git add . && git commit -m "Start from the Vite template"` },
    { t: 'p', text: "Push it to a public repository and publish it right away, even though there is only a template to see. From now on every pull request gets a preview link." },
    { t: 'h', text: "The data" },
    { t: 'code', file: "src/types.ts", code: `export const STATUSES = ['todo', 'doing', 'done'] as const
export type Status = (typeof STATUSES)[number]

export const STATUS_LABELS: Record<Status, string> = {
  todo: 'To do',
  doing: 'In progress',
  done: 'Done',
}

export type Member = { id: string; name: string }

export type Task = {
  id: string
  title: string
  notes: string
  status: Status
  memberId: string // '' when nobody has it yet
  due: string // YYYY-MM-DD, or '' without a date
}

export type TaskInput = Omit<Task, 'id'>`, explain: [
      "Record<Status, string> — TypeScript complains if a status has no label",
      "memberId: string — '' instead of null, because that is what an empty <select> gives you",
      "Omit<Task, 'id'> — what a form collects; the server hands out the id",
    ] },
    { t: 'h', text: "Rules first, screens later" },
    { t: 'p', text: "Filtering, counting and checking have nothing to do with React. Written as plain functions they are easy to test, and the components stay small. Notice that the date of today is passed in. A function that looks at the clock itself gives a different result tomorrow, and so does its test." },
    { t: 'h', text: "The finished example" },
    { t: 'p', text: "A complete version with all its tests is in this site's GitHub repo, in the folder examples/team-dashboard:" },
    { t: 'code', lang: "text", code: `https://github.com/abhyudaysaksena06/emmersive_learning_mrdeveloper4u/tree/main/examples/team-dashboard` },
    { t: 'tip', text: "Build each part yourself first, then compare. You will be asked about this code in interviews, so it has to be yours. A different subject is welcome: a club, a workshop, a shared flat." },
  ],
  exercise: {
    task: "Write the rules of the dashboard, checked right here. Then copy them into src/lib/tasks.ts of your project, and turn the checks into your own tests in src/lib/tasks.test.ts.",
    hint: "readFilters: params.get('search') ?? ''. For the dates, compare the texts: '2026-03-01' < '2026-03-10' is true. The default sort is 'due', and 'all' is the default for status and member. toSorted does not change the original.",
    file: 'app.tsx',
    source: 'src/lib/tasks.ts',
    files: { 'types.ts': `export const STATUSES = ['todo', 'doing', 'done'] as const
export type Status = (typeof STATUSES)[number]

export const STATUS_LABELS: Record<Status, string> = {
  todo: 'To do',
  doing: 'In progress',
  done: 'Done',
}

export type Member = { id: string; name: string }

export type Task = {
  id: string
  title: string
  notes: string
  status: Status
  memberId: string // '' when nobody has it yet
  due: string // YYYY-MM-DD, or '' without a date
}

export type TaskInput = Omit<Task, 'id'>` },
    starter: `import type { Member, Task, TaskInput } from './types'

export type Filters = {
  search: string
  status: string // 'all' or a status
  member: string // 'all', 'nobody' or a member's id
  sort: string // 'due' or 'title'
}

export function readFilters(params: URLSearchParams): Filters {
  // your code: every filter has a default
}

export function filterTasks(tasks: Task[], filters: Filters): Task[] {
  // your code
}

export function isOverdue(task: Task, day: string): boolean {
  // your code
}

export function summarize(tasks: Task[], members: Member[], day: string) {
  // your code: { open, done, overdue, unassigned, workload }
}

export type TaskErrors = Partial<Record<keyof TaskInput, string>>

export function validateTask(task: TaskInput): TaskErrors {
  // your code
}`,
    tests: [
      { id: 'dashboard-plan-1', label: "without filters: earliest date first, no date last", expr: `(()=>{const T=(id,title,status,memberId,due,notes='')=>({id,title,status,memberId,due,notes});const L=[T('1','Write docs','todo','ada','2026-03-10'),T('2','Fix login','doing','sam','2026-03-01','Safari only'),T('3','Buy a plant','todo','',''),T('4','Release','done','ada','2026-02-01')];const E=$.exports;const f=q=>E.filterTasks(L,E.readFilters(new URLSearchParams(q))).map(t=>t.id).join('');return f('')==='4213'})()` },
      { id: 'dashboard-plan-2', label: "search looks in title and notes, in any case", expr: `(()=>{const T=(id,title,status,memberId,due,notes='')=>({id,title,status,memberId,due,notes});const L=[T('1','Write docs','todo','ada','2026-03-10'),T('2','Fix login','doing','sam','2026-03-01','Safari only'),T('3','Buy a plant','todo','',''),T('4','Release','done','ada','2026-02-01')];const E=$.exports;const f=q=>E.filterTasks(L,E.readFilters(new URLSearchParams(q))).map(t=>t.id).join('');return f('search=LOGIN')==='2'&&f('search=%20safari%20')==='2'})()` },
      { id: 'dashboard-plan-3', label: "status, person and \"nobody\" filter, also together", expr: `(()=>{const T=(id,title,status,memberId,due,notes='')=>({id,title,status,memberId,due,notes});const L=[T('1','Write docs','todo','ada','2026-03-10'),T('2','Fix login','doing','sam','2026-03-01','Safari only'),T('3','Buy a plant','todo','',''),T('4','Release','done','ada','2026-02-01')];const E=$.exports;const f=q=>E.filterTasks(L,E.readFilters(new URLSearchParams(q))).map(t=>t.id).join('');return f('status=todo')==='13'&&f('member=ada')==='41'&&f('member=nobody')==='3'&&f('member=ada&status=done')==='4'})()` },
      { id: 'dashboard-plan-4', label: "sort by title, without changing the original list", expr: `(()=>{const T=(id,title,status,memberId,due,notes='')=>({id,title,status,memberId,due,notes});const L=[T('1','Write docs','todo','ada','2026-03-10'),T('2','Fix login','doing','sam','2026-03-01','Safari only'),T('3','Buy a plant','todo','',''),T('4','Release','done','ada','2026-02-01')];const E=$.exports;const f=q=>E.filterTasks(L,E.readFilters(new URLSearchParams(q))).map(t=>t.id).join('');return f('sort=title')==='3241'&&L[0].id==='1'})()` },
      { id: 'dashboard-plan-5', label: "overdue: open, with a date before today", expr: `(()=>{const T=(id,title,status,memberId,due,notes='')=>({id,title,status,memberId,due,notes});const L=[T('1','Write docs','todo','ada','2026-03-10'),T('2','Fix login','doing','sam','2026-03-01','Safari only'),T('3','Buy a plant','todo','',''),T('4','Release','done','ada','2026-02-01')];const E=$.exports;const f=q=>E.filterTasks(L,E.readFilters(new URLSearchParams(q))).map(t=>t.id).join('');return E.isOverdue(L[1],'2026-03-02')===true&&E.isOverdue(L[1],'2026-03-01')===false&&E.isOverdue(L[2],'2026-03-02')===false&&E.isOverdue(L[3],'2026-03-02')===false})()` },
      { id: 'dashboard-plan-6', label: "summarize counts, and puts the busiest person first", expr: `(()=>{const T=(id,title,status,memberId,due,notes='')=>({id,title,status,memberId,due,notes});const L=[T('1','Write docs','todo','ada','2026-03-10'),T('2','Fix login','doing','sam','2026-03-01','Safari only'),T('3','Buy a plant','todo','',''),T('4','Release','done','ada','2026-02-01')];const E=$.exports;const f=q=>E.filterTasks(L,E.readFilters(new URLSearchParams(q))).map(t=>t.id).join('');const s=E.summarize(L,[{id:'kim',name:'Kim'},{id:'ada',name:'Ada'}],'2026-03-05');return s.open===3&&s.done===1&&s.unassigned===1&&s.overdue.map(t=>t.id).join()==='2'&&s.workload.map(w=>w.member.name+w.count).join()==='Ada1,Kim0'})()` },
      { id: 'dashboard-plan-7', label: "validateTask wants a title of at most 80 characters, and a person once work has started", expr: `(()=>{const T=(id,title,status,memberId,due,notes='')=>({id,title,status,memberId,due,notes});const L=[T('1','Write docs','todo','ada','2026-03-10'),T('2','Fix login','doing','sam','2026-03-01','Safari only'),T('3','Buy a plant','todo','',''),T('4','Release','done','ada','2026-02-01')];const E=$.exports;const f=q=>E.filterTasks(L,E.readFilters(new URLSearchParams(q))).map(t=>t.id).join('');const v=(c)=>E.validateTask({...L[0],...c});return Object.keys(v({})).length===0&&!!v({title:'  '}).title&&!!v({title:'x'.repeat(81)}).title&&!!v({status:'doing',memberId:''}).memberId&&!v({status:'todo',memberId:''}).memberId})()` },
    ],
    solution: `import type { Member, Task, TaskInput } from './types'

export type Filters = {
  search: string
  status: string // 'all' or a status
  member: string // 'all', 'nobody' or a member's id
  sort: string // 'due' or 'title'
}

export function readFilters(params: URLSearchParams): Filters {
  return {
    search: params.get('search') ?? '',
    status: params.get('status') ?? 'all',
    member: params.get('member') ?? 'all',
    sort: params.get('sort') ?? 'due',
  }
}

export function filterTasks(tasks: Task[], { search, status, member, sort }: Filters): Task[] {
  const wanted = search.trim().toLowerCase()
  const memberId = member === 'nobody' ? '' : member
  return tasks
    .filter((t) => \`\${t.title} \${t.notes}\`.toLowerCase().includes(wanted))
    .filter((t) => status === 'all' || t.status === status)
    .filter((t) => member === 'all' || t.memberId === memberId)
    .toSorted((a, b) => (sort === 'due' && compareDue(a.due, b.due)) || a.title.localeCompare(b.title))
}

// earliest first, tasks without a date last
function compareDue(a: string, b: string): number {
  if (a === b) return 0
  if (!a) return 1
  if (!b) return -1
  return a < b ? -1 : 1
}

export function toISODate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return \`\${date.getFullYear()}-\${pad(date.getMonth() + 1)}-\${pad(date.getDate())}\`
}

export const today = () => toISODate(new Date())

export function isOverdue(task: Task, day: string): boolean {
  return task.status !== 'done' && task.due !== '' && task.due < day
}

export function summarize(tasks: Task[], members: Member[], day: string) {
  const open = tasks.filter((t) => t.status !== 'done')
  return {
    open: open.length,
    done: tasks.length - open.length,
    overdue: open.filter((t) => isOverdue(t, day)),
    unassigned: open.filter((t) => t.memberId === '').length,
    workload: members
      .map((member) => ({ member, count: open.filter((t) => t.memberId === member.id).length }))
      .toSorted((a, b) => b.count - a.count),
  }
}

export type TaskErrors = Partial<Record<keyof TaskInput, string>>

export function validateTask(task: TaskInput): TaskErrors {
  const errors: TaskErrors = {}
  if (!task.title.trim()) errors.title = 'Enter a title.'
  else if (task.title.trim().length > 80) errors.title = 'Use 80 characters or fewer.'
  if (task.status === 'doing' && !task.memberId) errors.memberId = 'Choose who is working on it.'
  return errors
}`,
  },
}

export const dashboardData = {
  id: 'dashboard-data',
  title: "Data layer, routes & overview",
  minutes: 90,
  blocks: [
    { t: 'p', text: "Milestone 2 connects everything once: data that comes from somewhere, pages with addresses, and a first screen with real numbers. After it, the app is small but complete, and everything else is an extension." },
    { t: 'h', text: "A server that is not there" },
    { t: 'p', text: "You do not need a backend for this project, but the app must not know that. So one file plays the server: it answers late, it can fail, and it keeps the data in localStorage. If you replace it with fetch calls later, no component changes." },
    { t: 'code', file: "src/api/db.ts", code: `async function respond<T>(work: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, DELAY))
  if (localStorage.getItem(\`\${KEY}-offline\`)) throw new Error('The server did not answer.')
  return work()
}`, explain: [
      "DELAY — without a delay you would never see your loading states, and would forget them",
      "-offline — a switch in localStorage that makes every request fail, so you can look at your error states",
      "respond<T>(work: () => T) — passes on whatever type the work returns",
    ] },
    { t: 'h', text: "Queries in one place" },
    { t: 'code', file: "src/api/queries.ts", code: `export const membersQuery = queryOptions({
  queryKey: ['members'],
  queryFn: () => db.getMembers(),
  staleTime: Infinity,
})

export const tasksQuery = queryOptions({
  queryKey: ['tasks'],
  queryFn: () => db.getTasks(),
}`, explain: [
      "queryOptions — key and function belong together, and TypeScript knows from the key what is stored under it",
      "staleTime: Infinity — the people in the team do not change while you look at the page",
    ] },
    { t: 'h', text: "The frame" },
    { t: 'code', file: "src/components/Layout.tsx", code: `  const { pathname } = useLocation()
  const shown = useRef(pathname)

  // After a change of page, a screen reader and the Tab key continue from the new heading.
  useEffect(() => {
    if (shown.current === pathname) return
    shown.current = pathname
    document.querySelector('h1')?.focus()
  }, [pathname])`, explain: [
      "shown.current === pathname — do nothing on the first load, and nothing when only a filter in the address changes",
      "focus() on the h1 — a page change in React is silent for a screen reader; now it reads the new title",
    ] },
    { t: 'code', file: "src/components/PageTitle.tsx", code: `export function PageTitle({ children }: { children: string }) {
  return (
    <>
      <title>{\`\${children} · Team dashboard\`}</title>
      <h1 tabIndex={-1}>{children}</h1>
    </>
  )
}`, explain: [
      "<title> — React moves it into the head of the page by itself",
      "tabIndex={-1} — lets code focus the heading, without making it a stop for the Tab key",
    ] },
    { t: 'h', text: "An overview with four states" },
    { t: 'p', text: "Look at the order in the finished component: data first, then the error, then loading. If a refetch in the background fails, the old numbers stay, which is better than an error page where the numbers were." },
    { t: 'p', text: "The bars need no chart library. They are elements with a width in percent, hidden from screen readers, because the number stands next to them." },
    { t: 'tip', text: "Commit when something works, not when the day is over. \"Show open tasks per person\" is a good commit. \"Changes\" is not." },
  ],
  exercise: {
    task: "Build milestone 2: the pretend server with sample tasks, the queries, the layout with navigation, the routes including a 404, and the overview. Check the error state by running localStorage.setItem('team-dashboard-offline', '1') in the console. Make sure at least one sample task is always overdue, whatever today's date is.",
    hint: "Give the sample tasks dates relative to today. Handle data before the error, and the error before loading. The solution contains every file of this milestone.",
    solution: `// ──── src/api/db.ts ────
// Stands in for a server: answers after a moment, can fail, and keeps the data in this browser.
// To use a real one, give these five functions a fetch call each. Nothing else has to change.
import { toISODate } from '../lib/tasks'
import type { Member, Task, TaskInput } from '../types'

const KEY = 'team-dashboard'
const DELAY = Number(import.meta.env.VITE_API_DELAY ?? 400)

const members: Member[] = [
  { id: 'ada', name: 'Ada Obi' },
  { id: 'kim', name: 'Kim Lund' },
  { id: 'sam', name: 'Sam Rao' },
]

async function respond<T>(work: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, DELAY))
  if (localStorage.getItem(\`\${KEY}-offline\`)) throw new Error('The server did not answer.')
  return work()
}

function read(): Task[] {
  const saved = localStorage.getItem(KEY)
  return saved ? JSON.parse(saved) : sampleTasks()
}

function write(tasks: Task[]) {
  localStorage.setItem(KEY, JSON.stringify(tasks))
}

export const db = {
  getMembers: () => respond(() => members),
  getTasks: () => respond(read),

  createTask: (input: TaskInput) =>
    respond(() => {
      const task = { ...input, id: crypto.randomUUID() }
      write([...read(), task])
      return task
    }),

  updateTask: (id: string, changes: Partial<TaskInput>) =>
    respond(() => {
      const tasks = read()
      if (!tasks.some((t) => t.id === id)) throw new Error('This task no longer exists.')
      write(tasks.map((t) => (t.id === id ? { ...t, ...changes } : t)))
    }),

  deleteTask: (id: string) => respond(() => write(read().filter((t) => t.id !== id))),
}

function sampleTasks(): Task[] {
  const inDays = (days: number) => {
    const date = new Date()
    date.setDate(date.getDate() + days)
    return toISODate(date)
  }
  return [
    { id: '1', title: 'Fix login on Safari', notes: 'Only on version 18.', status: 'doing', memberId: 'ada', due: inDays(-2) },
    { id: '2', title: 'Write the release notes', notes: '', status: 'todo', memberId: 'kim', due: inDays(3) },
    { id: '3', title: 'Update the price page', notes: 'New prices start next month.', status: 'todo', memberId: 'ada', due: inDays(7) },
    { id: '4', title: 'Answer the accessibility report', notes: '', status: 'todo', memberId: '', due: inDays(-1) },
    { id: '5', title: 'Interview two customers', notes: 'Ask about the export.', status: 'doing', memberId: 'sam', due: inDays(1) },
    { id: '6', title: 'Make the images smaller', notes: '', status: 'done', memberId: 'sam', due: inDays(-5) },
    { id: '7', title: 'Plan the team day', notes: '', status: 'todo', memberId: '', due: '' },
  ]
}

// ──── src/main.tsx ────
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import './style.css'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)

// ──── src/App.tsx ────
import { Link, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { PageTitle } from './components/PageTitle'
import { OverviewPage } from './pages/OverviewPage'
import { TaskPage } from './pages/TaskPage'
import { TasksPage } from './pages/TasksPage'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<OverviewPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="tasks/new" element={<TaskPage />} />
        <Route path="tasks/:taskId" element={<TaskPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

function NotFound() {
  return (
    <>
      <PageTitle>Page not found</PageTitle>
      <p><Link to="/">Go to the overview</Link></p>
    </>
  )
}

// ──── src/components/Layout.tsx ────
import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'

export function Layout() {
  const { pathname } = useLocation()
  const shown = useRef(pathname)

  // After a change of page, a screen reader and the Tab key continue from the new heading.
  useEffect(() => {
    if (shown.current === pathname) return
    shown.current = pathname
    document.querySelector('h1')?.focus()
  }, [pathname])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header>
        <strong>Team dashboard</strong>
        <nav aria-label="Main">
          <NavLink to="/" end>Overview</NavLink>
          <NavLink to="/tasks">Tasks</NavLink>
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
    </>
  )
}

// ──── src/components/PageTitle.tsx ────
export function PageTitle({ children }: { children: string }) {
  return (
    <>
      <title>{\`\${children} · Team dashboard\`}</title>
      <h1 tabIndex={-1}>{children}</h1>
    </>
  )
}

// ──── src/components/LoadError.tsx ────
export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="notice">
      <p>Could not load the tasks. Check your connection.</p>
      <button type="button" onClick={onRetry}>Try again</button>
    </div>
  )
}

// ──── src/pages/OverviewPage.tsx ────
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { membersQuery, tasksQuery } from '../api/queries'
import { LoadError } from '../components/LoadError'
import { PageTitle } from '../components/PageTitle'
import { summarize, today } from '../lib/tasks'

export function OverviewPage() {
  return (
    <>
      <PageTitle>Overview</PageTitle>
      <Overview />
    </>
  )
}

function Overview() {
  const tasks = useQuery(tasksQuery)
  const members = useQuery(membersQuery)

  if (tasks.data && members.data) {
    const summary = summarize(tasks.data, members.data, today())
    const most = Math.max(1, ...summary.workload.map((w) => w.count))
    return (
      <>
        <dl className="numbers">
          <div><dt>Open</dt><dd>{summary.open}</dd></div>
          <div><dt>Overdue</dt><dd>{summary.overdue.length}</dd></div>
          <div><dt>Nobody yet</dt><dd>{summary.unassigned}</dd></div>
          <div><dt>Done</dt><dd>{summary.done}</dd></div>
        </dl>

        <h2>Overdue</h2>
        {summary.overdue.length === 0 ? <p>Nothing is late. 🎉</p> : (
          <ul>
            {summary.overdue.map((t) => <li key={t.id}><Link to={\`/tasks/\${t.id}\`}>{t.title}</Link></li>)}
          </ul>
        )}

        <h2>Open tasks per person</h2>
        <ul className="workload">
          {summary.workload.map(({ member, count }) => (
            <li key={member.id}>
              <Link to={\`/tasks?member=\${member.id}\`}>{member.name}</Link>
              <span className="bar" aria-hidden="true" style={{ width: \`\${(count / most) * 100}%\` }} />
              <span>{count}</span>
            </li>
          ))}
        </ul>
      </>
    )
  }

  if (tasks.isError || members.isError) {
    return <LoadError onRetry={() => { tasks.refetch(); members.refetch() }} />
  }
  return <p role="status">Loading…</p>
}`,
  },
}

export const dashboardList = {
  id: 'dashboard-list',
  title: "The task list",
  minutes: 90,
  blocks: [
    { t: 'p', text: "The list is the page people will have open all day. Milestone 3 gives it filters that survive a reload and can be sent as a link, and a status you can change without opening the task." },
    { t: 'h', text: "Filters without state" },
    { t: 'code', file: "src/pages/TasksPage.tsx", code: `  function changeFilter(name: keyof Filters, value: string) {
    const next = new URLSearchParams(params)
    const isDefault = value === readFilters(new URLSearchParams())[name]
    if (isDefault) next.delete(name)
    else next.set(name, value)
    setParams(next, { replace: true })
  }`, explain: [
      "new URLSearchParams(params) — a copy, for the same reason you copy state",
      "isDefault … delete — keeps the address short: /tasks instead of /tasks?search=&status=all",
      "replace: true — or the Back button would go through the search letter by letter",
    ] },
    { t: 'p', text: "There is no useState on this page. The address holds the filters, the query holds the tasks, and the visible list is worked out from both on each render." },
    { t: 'h', text: "Changing a status at once" },
    { t: 'code', file: "src/api/queries.ts", code: `// Shows the new status at once, and puts the old one back if saving fails.
export function useSetStatus(task: Task) {
  const client = useQueryClient()
  const show = (status: Status) =>
    client.setQueryData(tasksQuery.queryKey, (tasks) =>
      tasks?.map((t) => (t.id === task.id ? { ...t, status } : t)),
    )

  return useMutation({
    mutationKey: ['set-status'],
    mutationFn: (status: Status) => db.updateTask(task.id, { status }),
    onMutate: async (status) => {
      await client.cancelQueries({ queryKey: tasksQuery.queryKey })
      show(status)
      return { previous: task.status }
    },
    onError: (_error, _status, saved) => {
      if (saved) show(saved.previous)
    },
    onSettled: () => {
      // with several changes under way, only the last one fetches the list again
      if (client.isMutating({ mutationKey: ['set-status'] }) === 1) {
        return client.invalidateQueries({ queryKey: tasksQuery.queryKey })
      }
    },
  })
}`, explain: [
      "cancelQueries — an answer that is still on its way must not overwrite the new status",
      "return { previous: task.status } — remember only this one value; restoring the whole list would undo other changes made meanwhile",
      "onError … show(saved.previous) — the select jumps back",
      "isMutating(…) === 1 — after five quick changes the list is loaded once, not five times",
    ] },
    { t: 'h', text: "When there is nothing to show" },
    { t: 'list', items: [
      "Still loading: say so, but keep the filters visible and usable",
      "Loading failed: a message and a button",
      "No tasks at all: invite people to add the first one",
      "No match: a button that clears the filters. Otherwise people think their data is gone",
    ]},
    { t: 'p', text: "The line \"Showing 2 of 7 tasks\" has role=\"status\". It tells everyone that the filter worked, including those who cannot see the list getting shorter." },
    { t: 'tip', text: "Try it badly: change three statuses quickly, switch the offline flag on, change one more. The three must stay and the last one must go back." },
  ],
  exercise: {
    task: "Build milestone 3: the filters in the address, the list with its empty and error states, and the select that changes a status at once and goes back with a message if saving fails. A link to /tasks?member=ada&status=todo must show the right tasks in a new window.",
    hint: "One component for the filters, one for a row. The row calls useSetStatus(task), so that each row has its own error message. The select takes its value from task.status, never from its own state.",
    solution: `// ──── src/api/queries.ts ────
import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Status, Task, TaskInput } from '../types'
import { db } from './db'

export const membersQuery = queryOptions({
  queryKey: ['members'],
  queryFn: () => db.getMembers(),
  staleTime: Infinity,
})

export const tasksQuery = queryOptions({
  queryKey: ['tasks'],
  queryFn: () => db.getTasks(),
})

export function useSaveTask(id?: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (input: TaskInput) => {
      if (id) await db.updateTask(id, input)
      else await db.createTask(input)
    },
    onSuccess: () => client.invalidateQueries({ queryKey: tasksQuery.queryKey }),
  })
}

export function useDeleteTask() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => db.deleteTask(id),
    onSuccess: () => client.invalidateQueries({ queryKey: tasksQuery.queryKey }),
  })
}

// Shows the new status at once, and puts the old one back if saving fails.
export function useSetStatus(task: Task) {
  const client = useQueryClient()
  const show = (status: Status) =>
    client.setQueryData(tasksQuery.queryKey, (tasks) =>
      tasks?.map((t) => (t.id === task.id ? { ...t, status } : t)),
    )

  return useMutation({
    mutationKey: ['set-status'],
    mutationFn: (status: Status) => db.updateTask(task.id, { status }),
    onMutate: async (status) => {
      await client.cancelQueries({ queryKey: tasksQuery.queryKey })
      show(status)
      return { previous: task.status }
    },
    onError: (_error, _status, saved) => {
      if (saved) show(saved.previous)
    },
    onSettled: () => {
      // with several changes under way, only the last one fetches the list again
      if (client.isMutating({ mutationKey: ['set-status'] }) === 1) {
        return client.invalidateQueries({ queryKey: tasksQuery.queryKey })
      }
    },
  })
}

// ──── src/pages/TasksPage.tsx ────
import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useSearchParams } from 'react-router'
import { membersQuery, tasksQuery } from '../api/queries'
import { LoadError } from '../components/LoadError'
import { PageTitle } from '../components/PageTitle'
import { TaskFilters } from '../components/TaskFilters'
import { TaskItem } from '../components/TaskItem'
import { filterTasks, readFilters, type Filters } from '../lib/tasks'

export function TasksPage() {
  const [params, setParams] = useSearchParams()
  const { search } = useLocation()
  const filters = readFilters(params)
  const tasks = useQuery(tasksQuery)
  const members = useQuery(membersQuery)

  function changeFilter(name: keyof Filters, value: string) {
    const next = new URLSearchParams(params)
    const isDefault = value === readFilters(new URLSearchParams())[name]
    if (isDefault) next.delete(name)
    else next.set(name, value)
    setParams(next, { replace: true })
  }

  const visible = tasks.data && filterTasks(tasks.data, filters)
  const nameOf = (id: string) => members.data?.find((m) => m.id === id)?.name ?? 'Nobody yet'

  return (
    <>
      <div className="title-row">
        <PageTitle>Tasks</PageTitle>
        <Link className="button primary" to="/tasks/new" state={{ search }}>New task</Link>
      </div>
      <TaskFilters filters={filters} members={members.data ?? []} onChange={changeFilter} />

      <p role="status">
        {tasks.isPending && 'Loading…'}
        {visible && \`Showing \${visible.length} of \${tasks.data.length} tasks\`}
      </p>
      {tasks.isLoadingError && <LoadError onRetry={tasks.refetch} />}
      {tasks.data?.length === 0 && <p>No tasks yet. Add the first one.</p>}
      {visible?.length === 0 && tasks.data?.length !== 0 && (
        <button type="button" onClick={() => setParams({}, { replace: true })}>Clear all filters</button>
      )}
      <ul className="tasks">
        {visible?.map((task) => <TaskItem key={task.id} task={task} memberName={nameOf(task.memberId)} />)}
      </ul>
    </>
  )
}

// ──── src/components/TaskFilters.tsx ────
import type { Filters } from '../lib/tasks'
import { STATUS_LABELS, STATUSES, type Member } from '../types'

type Props = {
  filters: Filters
  members: Member[]
  onChange: (name: keyof Filters, value: string) => void
}

export function TaskFilters({ filters, members, onChange }: Props) {
  return (
    <search className="filters">
      <label>
        Search
        <input type="search" value={filters.search} onChange={(e) => onChange('search', e.target.value)} />
      </label>
      <label>
        Status
        <select value={filters.status} onChange={(e) => onChange('status', e.target.value)}>
          <option value="all">All</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
      </label>
      <label>
        Person
        <select value={filters.member} onChange={(e) => onChange('member', e.target.value)}>
          <option value="all">Everyone</option>
          <option value="nobody">Nobody yet</option>
          {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </label>
      <label>
        Sort by
        <select value={filters.sort} onChange={(e) => onChange('sort', e.target.value)}>
          <option value="due">Due date</option>
          <option value="title">Title</option>
        </select>
      </label>
    </search>
  )
}

// ──── src/components/TaskItem.tsx ────
import { Link, useLocation } from 'react-router'
import { useSetStatus } from '../api/queries'
import { isOverdue, today } from '../lib/tasks'
import { STATUS_LABELS, STATUSES, type Status, type Task } from '../types'

const dateFormat = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' })

export function TaskItem({ task, memberName }: { task: Task; memberName: string }) {
  const { search } = useLocation()
  const setStatus = useSetStatus(task)
  const late = isOverdue(task, today())

  return (
    <li className="task">
      <div>
        <Link to={\`/tasks/\${task.id}\`} state={{ search }}>{task.title}</Link>
        <p>
          {memberName}
          {task.due && (
            <>
              {' · '}
              <span className={late ? 'late' : undefined}>
                {late ? 'Overdue since' : 'Due'}{' '}
                <time dateTime={task.due}>{dateFormat.format(new Date(\`\${task.due}T00:00\`))}</time>
              </span>
            </>
          )}
        </p>
        {setStatus.isError && <p role="alert" className="error">Not saved. {setStatus.error.message}</p>}
      </div>
      <select
        aria-label={\`Status of \${task.title}\`}
        value={task.status}
        onChange={(e) => setStatus.mutate(e.target.value as Status)}
      >
        {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
      </select>
    </li>
  )
}`,
  },
}

export const dashboardEdit = {
  id: 'dashboard-edit',
  title: "Add, edit & delete",
  minutes: 90,
  blocks: [
    { t: 'p', text: "Forms are where people put in effort, so losing what they typed is the worst thing an app can do. Milestone 4 is one form for new and existing tasks, and a delete button that asks first." },
    { t: 'h', text: "One field, always labelled correctly" },
    { t: 'code', file: "src/components/Field.tsx", code: `import { useId, type ReactNode } from 'react'

type FieldProps = {
  label: string
  error?: string
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby': string }) => ReactNode
}

export function Field({ label, error, children }: FieldProps) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': \`\${id}-error\` })}
      <p className="error" id={\`\${id}-error\`}>{error}</p>
    </div>
  )
}`, explain: [
      "children: (props) => ReactNode — the field hands its ids to whatever is inside: an input, a select or a textarea",
      "aria-describedby — connects the error to the field, so it is read aloud together with the label",
      "{error} — the paragraph is always there, only its text comes and goes",
    ] },
    { t: 'h', text: "Checking and saving" },
    { t: 'code', file: "src/components/TaskForm.tsx", code: `  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (save.isPending) return
    const found = validateTask(values)
    setErrors(found)
    const [firstWrong] = Object.keys(found)
    if (firstWrong) {
      formRef.current?.querySelector<HTMLElement>(\`[name="\${firstWrong}"]\`)?.focus()
      return
    }
    save.mutate({ ...values, title: values.title.trim() }, { onSuccess: onSaved })
  }`, explain: [
      "if (save.isPending) return — pressing Enter twice does not create two tasks",
      "focus() on the first wrong field — people see and hear at once what to fix",
      "{ onSuccess: onSaved } — leave the page only when it is really saved; on an error the form stays, with everything in it",
    ] },
    { t: 'p', text: "Look at the button too: it uses aria-disabled while saving, not disabled. A disabled button loses the focus, and a keyboard user would be thrown out of the form." },
    { t: 'h', text: "One page for two addresses" },
    { t: 'code', file: "src/pages/TaskPage.tsx", code: `  const back = \`/tasks\${location.state?.search ?? ''}\` // the list as it was, with its filters
  const task = tasks.data?.find((t) => t.id === taskId)`, explain: [
      "location.state?.search — the list put its filters into the link; so \"Back\" returns to the list as it was",
    ] },
    { t: 'code', lang: "jsx", code: `<TaskForm key={taskId} task={task} members={members.data} onSaved={() => navigate(back)} />`, explain: [
      "key={taskId} — going from one task to another starts a new form; without it, the old text would stay in the fields",
      "only rendered when the data is there — so useState(task ?? EMPTY) starts with the right values, and no effect has to copy them later",
    ] },
    { t: 'h', text: "Deleting" },
    { t: 'p', text: "The browser's own <dialog> does the difficult parts: it keeps the focus inside, closes with Escape and gives the focus back. The dialog says what is about to be deleted, and the button says \"Yes, delete\", not \"OK\"." },
    { t: 'tip', text: "Try your form with the keyboard only, then with the offline flag on. If you never lose a word, it is good." },
  ],
  exercise: {
    task: "Build milestone 4: /tasks/new and /tasks/:taskId with the same form, validation with the focus on the first error, saving with a visible waiting and error state, and deleting with a dialog. After saving, you are back on the list with the same filters. A task that does not exist gets a clear message.",
    hint: "Start with the form for a new task only. Editing is then one prop: task. Pass the filters on with <Link state={{ search }}>.",
    solution: `// ──── src/components/Field.tsx ────
import { useId, type ReactNode } from 'react'

type FieldProps = {
  label: string
  error?: string
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby': string }) => ReactNode
}

export function Field({ label, error, children }: FieldProps) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': \`\${id}-error\` })}
      <p className="error" id={\`\${id}-error\`}>{error}</p>
    </div>
  )
}

// ──── src/components/TaskForm.tsx ────
import { useRef, useState, type SubmitEvent } from 'react'
import { useSaveTask } from '../api/queries'
import { validateTask, type TaskErrors } from '../lib/tasks'
import { STATUS_LABELS, STATUSES, type Member, type Status, type Task, type TaskInput } from '../types'
import { Field } from './Field'

const EMPTY: TaskInput = { title: '', notes: '', status: 'todo', memberId: '', due: '' }

type Props = { task?: Task; members: Member[]; onSaved: () => void }

export function TaskForm({ task, members, onSaved }: Props) {
  const [values, setValues] = useState<TaskInput>(task ?? EMPTY)
  const [errors, setErrors] = useState<TaskErrors>({})
  const formRef = useRef<HTMLFormElement>(null)
  const save = useSaveTask(task?.id)

  function change<K extends keyof TaskInput>(name: K, value: TaskInput[K]) {
    const next = { ...values, [name]: value }
    setValues(next)
    // once errors are on screen, they disappear as soon as they are solved
    if (Object.keys(errors).length > 0) setErrors(validateTask(next))
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (save.isPending) return
    const found = validateTask(values)
    setErrors(found)
    const [firstWrong] = Object.keys(found)
    if (firstWrong) {
      formRef.current?.querySelector<HTMLElement>(\`[name="\${firstWrong}"]\`)?.focus()
      return
    }
    save.mutate({ ...values, title: values.title.trim() }, { onSuccess: onSaved })
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <Field label="Title" error={errors.title}>
        {(props) => (
          <input {...props} name="title" value={values.title} onChange={(e) => change('title', e.target.value)} />
        )}
      </Field>
      <Field label="Status">
        {(props) => (
          <select {...props} name="status" value={values.status} onChange={(e) => change('status', e.target.value as Status)}>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
        )}
      </Field>
      <Field label="Person" error={errors.memberId}>
        {(props) => (
          <select {...props} name="memberId" value={values.memberId} onChange={(e) => change('memberId', e.target.value)}>
            <option value="">Nobody yet</option>
            {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        )}
      </Field>
      <Field label="Due date (optional)">
        {(props) => (
          <input {...props} name="due" type="date" value={values.due} onChange={(e) => change('due', e.target.value)} />
        )}
      </Field>
      <Field label="Notes (optional)">
        {(props) => (
          <textarea {...props} name="notes" rows={4} value={values.notes} onChange={(e) => change('notes', e.target.value)} />
        )}
      </Field>

      {save.isError && <p role="alert" className="error">Not saved. {save.error.message} Your text is still here.</p>}
      <button className="primary" aria-disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save'}</button>
    </form>
  )
}

// ──── src/components/DeleteTask.tsx ────
import { useId, useRef } from 'react'
import { useDeleteTask } from '../api/queries'
import type { Task } from '../types'

export function DeleteTask({ task, onDeleted }: { task: Task; onDeleted: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const remove = useDeleteTask()

  return (
    <>
      <button type="button" className="danger" onClick={() => dialogRef.current?.showModal()}>
        Delete task
      </button>
      <dialog ref={dialogRef} aria-labelledby={titleId}>
        <h2 id={titleId}>Delete “{task.title}”?</h2>
        <p>You cannot undo this.</p>
        {remove.isError && <p role="alert" className="error">Not deleted. {remove.error.message}</p>}
        <div className="actions">
          <button type="button" onClick={() => dialogRef.current?.close()}>Cancel</button>
          <button
            type="button"
            className="danger"
            disabled={remove.isPending}
            onClick={() => remove.mutate(task.id, { onSuccess: onDeleted })}
          >
            {remove.isPending ? 'Deleting…' : 'Yes, delete'}
          </button>
        </div>
      </dialog>
    </>
  )
}

// ──── src/pages/TaskPage.tsx ────
import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { membersQuery, tasksQuery } from '../api/queries'
import { DeleteTask } from '../components/DeleteTask'
import { LoadError } from '../components/LoadError'
import { PageTitle } from '../components/PageTitle'
import { TaskForm } from '../components/TaskForm'

export function TaskPage() {
  const { taskId } = useParams() // missing on /tasks/new
  const location = useLocation()
  const navigate = useNavigate()
  const tasks = useQuery(tasksQuery)
  const members = useQuery(membersQuery)

  const back = \`/tasks\${location.state?.search ?? ''}\` // the list as it was, with its filters
  const task = tasks.data?.find((t) => t.id === taskId)

  function renderBody() {
    if (tasks.data && members.data) {
      if (taskId && !task) return <p>This task does not exist, or somebody deleted it.</p>
      return (
        <>
          <TaskForm key={taskId} task={task} members={members.data} onSaved={() => navigate(back)} />
          {task && <DeleteTask task={task} onDeleted={() => navigate(back, { replace: true })} />}
        </>
      )
    }
    if (tasks.isError || members.isError) {
      return <LoadError onRetry={() => { tasks.refetch(); members.refetch() }} />
    }
    return <p role="status">Loading…</p>
  }

  return (
    <>
      <p><Link to={back}>← All tasks</Link></p>
      <PageTitle>{taskId ? 'Edit task' : 'New task'}</PageTitle>
      {renderBody()}
    </>
  )
}`,
  },
}

export const dashboardShip = {
  id: 'dashboard-ship',
  title: "Test, publish & present",
  minutes: 90,
  blocks: [
    { t: 'p', text: "The app works. The last milestone makes sure it keeps working, puts it online, and turns it into something you can show." },
    { t: 'h', text: "Test the promises" },
    { t: 'p', text: "Go back to the list of what it must do. Each promise that would hurt if it broke gets a test. These run the whole app, with only the network pretended." },
    { t: 'code', file: "src/App.test.tsx", code: `function open(route: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[route]}><App /></MemoryRouter>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}`, explain: [
      "open('/tasks?member=ada') — starts the app at any address",
      "a new QueryClient — nothing left over from the test before",
      "retry: false — an expected failure shows at once",
    ] },
    { t: 'code', file: "src/App.test.tsx", code: `test('a status that cannot be saved goes back to what it was', async () => {
  const user = open('/tasks')
  const status = await screen.findByLabelText('Status of Plan the team day')
  vi.spyOn(db, 'updateTask').mockRejectedValueOnce(new Error('No connection.'))

  await user.selectOptions(status, 'done')

  expect(await screen.findByRole('alert')).toHaveTextContent('Not saved. No connection.')
  expect(status).toHaveValue('todo')
})`, explain: [
      "vi.spyOn(db, 'updateTask') — replaces one function of the pretend server",
      "mockRejectedValueOnce — fails exactly once",
      "the test reads like the promise — it shows at once and goes back if saving fails",
    ] },
    { t: 'h', text: "One path in a real browser" },
    { t: 'p', text: "jsdom has no layout, no real focus and no real dialog. So one Playwright test walks the most important path in a real browser, on a desktop and on a phone, and a second one checks that no page scrolls sideways." },
    { t: 'code', file: "e2e/dashboard.spec.ts", code: `  // delete, after changing your mind once
  await page.getByRole('link', { name: 'Prepare the demo' }).press('Enter')
  const askDelete = page.getByRole('button', { name: 'Delete task' })
  await askDelete.press('Enter')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(askDelete).toBeFocused()`, explain: [
      "askDelete — a locator is a description, not an element, so you can use it again and again",
      "keyboard.press('Escape') — changing your mind has to work as well",
    ] },
    { t: 'h', text: "Put it online" },
    { t: 'list', items: [
      "The workflow runs lint, unit, component and browser tests on every pull request",
      "vercel.json answers every address with index.html, so a reload of /tasks works",
      "Open the live site on your phone, in a private window, and on slow mobile data",
      "Run Lighthouse. Aim for 95 or more in accessibility and best practices",
    ]},
    { t: 'h', text: "The README is part of the work" },
    { t: 'p', text: "Many people decide in one minute whether to look further. They want to see: what it is, a picture, a live link, how to start it, and why you built it this way. The last one is what sets you apart. Write down three decisions with the reason, and one thing you would do next." },
    { t: 'h', text: "Telling the story" },
    { t: 'p', text: "Practise a two-minute tour: the problem, one click through the app, one decision you are proud of, one mistake and what you learned from it. Then prepare for these questions, because they will come:" },
    { t: 'list', items: [
      "Why is there no useEffect for loading the tasks?",
      "What happens if two people change the same task?",
      "What would you change for 50,000 tasks?",
      "How do you know that it works for someone who uses a screen reader?",
      "Which part would you write differently today?",
    ]},
    { t: 'tip', text: "Let someone use it while you watch, without helping. Five silent minutes show you more than a week of polishing. Fix the first thing that made them stop." },
  ],
  exercise: {
    task: "Finish the project: tests for your promises, one browser test, a green check on GitHub, a live link that works on a phone, and a README with a screenshot and three decisions. Then ask one developer for a code review, and answer each comment.",
    hint: "Break the code on purpose to see if a test notices: remove the line that puts the old status back. If everything stays green, a test is missing.",
    solution: `// ──── vite.config.ts ────
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['src/**/*.test.{ts,tsx}'], // leave e2e/ to Playwright
    environment: 'jsdom',
    globals: true, // lets Testing Library clean up after each test
    setupFiles: './src/test-setup.ts',
    env: { VITE_API_DELAY: '0' },
  },
})

// ──── src/test-setup.ts ────
import '@testing-library/jest-dom/vitest'

// ──── src/App.test.tsx ────
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { db } from './api/db'
import { App } from './App'

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

function open(route: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[route]}><App /></MemoryRouter>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

test('the overview shows what is late and who has how much to do', async () => {
  open('/')
  expect(await screen.findByRole('link', { name: 'Fix login on Safari' })).toBeInTheDocument()
  const ada = screen.getByRole('link', { name: 'Ada Obi' }).closest('li')!
  expect(ada).toHaveTextContent('2')
})

test('filters come from the address and can be cleared', async () => {
  const user = open('/tasks?member=ada')
  expect(await screen.findByText('Showing 2 of 7 tasks')).toBeInTheDocument()

  await user.type(screen.getByLabelText('Search'), 'nothing like this')
  expect(screen.getByRole('status')).toHaveTextContent('Showing 0 of 7 tasks')

  await user.click(screen.getByRole('button', { name: 'Clear all filters' }))
  expect(screen.getAllByRole('listitem')).toHaveLength(7)
})

test('loading can fail and be tried again', async () => {
  vi.spyOn(db, 'getTasks').mockRejectedValueOnce(new Error('500'))
  const user = open('/tasks')
  await user.click(await screen.findByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('Showing 7 of 7 tasks')).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('a status that cannot be saved goes back to what it was', async () => {
  const user = open('/tasks')
  const status = await screen.findByLabelText('Status of Plan the team day')
  vi.spyOn(db, 'updateTask').mockRejectedValueOnce(new Error('No connection.'))

  await user.selectOptions(status, 'done')

  expect(await screen.findByRole('alert')).toHaveTextContent('Not saved. No connection.')
  expect(status).toHaveValue('todo')
})

test('the form explains what is wrong, then saves and returns to the filtered list', async () => {
  const user = open('/tasks?search=demo')
  await user.click(await screen.findByRole('link', { name: 'New task' }))
  await user.click(await screen.findByRole('button', { name: 'Save' }))

  const title = screen.getByLabelText('Title')
  expect(title).toHaveFocus()
  expect(title).toHaveAccessibleDescription('Enter a title.')

  await user.type(title, 'Prepare the demo{Enter}')

  expect(await screen.findByText('Showing 1 of 8 tasks')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Prepare the demo' })).toBeInTheDocument()
})

test('what you typed is still there when saving fails', async () => {
  vi.spyOn(db, 'createTask').mockRejectedValueOnce(new Error('No connection.'))
  const user = open('/tasks/new')
  await user.type(await screen.findByLabelText('Title'), 'Important')
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('No connection.')
  expect(screen.getByLabelText('Title')).toHaveValue('Important')
})

test('an existing task can be changed', async () => {
  const user = open('/tasks/2')
  const title = await screen.findByLabelText('Title')
  expect(title).toHaveValue('Write the release notes')
  await user.clear(title)
  await user.type(title, 'Publish the release notes')
  await user.click(screen.getByRole('button', { name: 'Save' }))
  const list = await screen.findByRole('link', { name: 'Publish the release notes' })
  expect(within(list.closest('li')!).getByText(/Kim Lund/)).toBeInTheDocument()
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Tasks' })).toHaveFocus())
})

test('an unknown task says so', async () => {
  open('/tasks/999')
  expect(await screen.findByText(/does not exist/)).toBeInTheDocument()
})

// ──── playwright.config.ts ────
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4173' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})

// ──── e2e/dashboard.spec.ts ────
import { expect, test } from '@playwright/test'

test('add a task, move it, reload and delete it, with the keyboard', async ({ page }) => {
  await page.goto('/tasks')
  await expect(page.getByRole('status')).toHaveText('Showing 7 of 7 tasks')

  // add
  await page.getByRole('link', { name: 'New task' }).press('Enter')
  await expect(page.getByRole('heading', { name: 'New task' })).toBeFocused()
  await page.getByLabel('Title').fill('Prepare the demo')
  await page.getByLabel('Title').press('Enter')
  await expect(page.getByRole('status')).toHaveText('Showing 8 of 8 tasks')

  // find and move it; both survive a reload
  await page.getByLabel('Search').fill('demo')
  await expect(page).toHaveURL(/search=demo/)
  await page.getByLabel('Status of Prepare the demo').selectOption('done')
  await page.waitForFunction(() => localStorage.getItem('team-dashboard')?.includes('"title":"Prepare the demo","notes":"","status":"done"'))
  await page.reload()
  await expect(page.getByLabel('Status of Prepare the demo')).toHaveValue('done')

  // delete, after changing your mind once
  await page.getByRole('link', { name: 'Prepare the demo' }).press('Enter')
  const askDelete = page.getByRole('button', { name: 'Delete task' })
  await askDelete.press('Enter')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(askDelete).toBeFocused()
  await askDelete.press('Enter')
  await page.getByRole('button', { name: 'Yes, delete' }).press('Enter')
  await expect(page.getByRole('status')).toHaveText('Showing 0 of 7 tasks')
})

test('no page scrolls sideways, even with a very long title', async ({ page }) => {
  await page.goto('/tasks/new')
  await page.getByLabel('Title').fill('x'.repeat(80))
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('status')).toHaveText('Showing 8 of 8 tasks')
  for (const path of ['/', '/tasks', '/tasks/1']) {
    await page.goto(path)
    await expect(page.getByText('Loading…')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  }
})

// ──── .github/workflows/ci.yml ────
name: CI
on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e

// ──── vercel.json ────
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}

// ──── README.md ────
# Team dashboard

See what a team is working on, who has too much to do, and what is late.

This is the finished example for the final project of the React track. If you are a learner, build your
own version first and use this one to compare.

## What it does

- An overview with the numbers, the overdue tasks and the open tasks per person
- A task list with search, filters and sorting, all kept in the address
- Changes a status at once, and puts it back if saving fails
- Add, edit and delete tasks, with a form that explains what to fix
- Loading, error and empty states everywhere
- Works from the keyboard, with a screen reader, and on a phone 360 pixels wide

There is no server. \`src/api/db.ts\` pretends to be one and keeps the data in your browser.

## Run it

\`\`\`bash
npm install
npx playwright install chromium   # once, for the browser tests

npm run dev        # start the app
npm test           # unit and component tests
npm run test:e2e   # browser tests, desktop and phone size
npm run lint
npm run build
\`\`\`

To see the error states, run \`localStorage.setItem('team-dashboard-offline', '1')\` in the browser console.
\`localStorage.removeItem('team-dashboard-offline')\` ends the outage.

## Decisions

- **Three homes for state.** Tasks live in TanStack Query, filters in the address, and half-typed text in
  the form. Nothing is stored twice.
- **The rules are plain functions.** \`src/lib/tasks.ts\` knows nothing about React, so its tests take
  milliseconds.
- **The whole list is loaded, then filtered in the browser.** That is instant for a few hundred tasks. With
  thousands, the filters would go into the query key and the server would do the work.
- **No component library.** The browser's own \`<dialog>\`, \`<select>\` and date field are accessible and free.

## Next

A real backend with sign-in, comments on tasks, and a warning before you leave a form with unsaved changes.`,
  },
}
