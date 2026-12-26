// React lessons: React Router 8, nested layouts, state in the URL and protected pages.
export const routerStructure = {
  id: 'router-structure',
  title: 'Routing & project structure',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'A React app is one HTML page. Still, people expect addresses they can bookmark, a working back button, and links they can send to a friend. A router connects the address to the component that belongs on screen, without loading a new page.' },
    { t: 'code', lang: 'bash', code: `npm install react-router` },
    { t: 'code', file: 'App.jsx', code: `import { BrowserRouter, Link, Route, Routes, useParams } from 'react-router'

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/courses">Courses</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<CourseList />} />
        <Route path="/courses/:courseId" element={<Course />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

function Course() {
  const { courseId } = useParams()
  const course = courses.find(c => c.id === courseId)
  if (!course) return <NotFound />
  return <h1>{course.name}</h1>
}`, explain: [
      '<BrowserRouter> — watches the address bar; put it around the whole app, once',
      '<Link to="/courses"> — changes the address without loading the page again',
      '<Routes> — shows the one route that fits the address best',
      ':courseId — a gap that matches anything, such as /courses/react',
      'path="*" — everything that fits nowhere else; without it a wrong address gives an empty page',
      'useParams() — reads the gaps; the values are always text',
      'if (!course) return <NotFound /> — the address can contain anything, so always handle "does not exist"',
    ]},
    { t: 'p', text: 'You will see react-router-dom in many projects and tutorials. That was the package name up to version 7. From version 8, everything comes from react-router.' },
    { t: 'h', text: 'Links and buttons' },
    { t: 'list', items: [
      'Goes to another address: <Link>. It can be opened in a new tab and copied',
      'Does something: <button>',
      'A menu that shows where you are: <NavLink>. It adds aria-current="page" and the class active to the current one',
      'After an action, such as saving: const navigate = useNavigate(), then navigate("/orders")',
    ]},
    { t: 'p', text: 'Do not use a normal <a href> for your own pages. It loads the whole app again, and all state is lost.' },
    { t: 'h', text: 'A page is more than its content' },
    { t: 'p', text: 'When the browser loads a new page, it sets the title and moves the focus. With a router that is your job. In React 19 you can put <title> directly in your component and React moves it to the head.' },
    { t: 'code', lang: 'jsx', code: `function CourseList() {
  return (
    <>
      <title>All courses | Academy</title>
      <h1>All courses</h1>
    </>
  )
}` },
    { t: 'h', text: 'A structure that grows with you' },
    { t: 'code', lang: 'text', code: `src/
  main.jsx          starts the app
  App.jsx           providers and routes
  pages/            one component per route
  components/       shared pieces: Button, Card, Field
  features/
    orders/         everything about orders: components, hooks, api
    team/
  lib/              helpers without React: dates, money, api client` },
    { t: 'p', text: 'Begin with only pages, components and lib. When a topic has grown to five or more files, give it a folder under features. Files that change together should live together. A folder with sixty hooks from ten topics helps nobody.' },
    { t: 'tip', text: 'In the editor on this page the address bar is imitated, because the preview has none of its own. The code is the same as in a real project.' },
  ],
  exercise: {
    task: 'Add routing to this recipe site. "/" shows "Welcome", "/recipes" lists all recipes as links, "/recipes/:id" shows the name and time of one, and everything else, including an unknown recipe, shows "Page not found". The menu has links to Home and Recipes, with the current one marked by aria-current.',
    hint: 'NavLink sets aria-current by itself. For Home use <NavLink to="/" end>, so it does not count as current on every page. An id from the address is text, so compare with String(r.id).',
    file: 'app.jsx',
    starter: `import { BrowserRouter, Link, NavLink, Route, Routes, useParams } from 'react-router'

const recipes = [
  { id: 1, name: 'Pancakes', minutes: 20 },
  { id: 2, name: 'Tomato soup', minutes: 35 },
]

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        Home Recipes
      </nav>
      <h1>Welcome</h1>
    </BrowserRouter>
  )
}`,
    tests: [
      { id: 'router-structure-1', label: 'Home is shown first and marked as current', expr: `$.text().includes('Welcome') && $.all('nav a').length === 2 && $.all('nav [aria-current=page]').map(a => a.textContent).join() === 'Home'` },
      { id: 'router-structure-2', label: 'Recipes shows both as links', expr: `(async () => { await $.click($.screen.getByRole('link', { name: 'Recipes' })); return $.url === '/recipes' && !$.text().includes('Welcome') && !!$.screen.getByRole('link', { name: /pancakes/i }) && !!$.screen.getByRole('link', { name: /soup/i }) && $.one('nav [aria-current=page]').textContent === 'Recipes' })()` },
      { id: 'router-structure-3', label: 'a recipe has its own page', expr: `(async () => { await $.click($.screen.getByRole('link', { name: 'Recipes' })); await $.click($.screen.getByRole('link', { name: /soup/i })); return $.url === '/recipes/2' && $.text().includes('Tomato soup') && $.text().includes('35') && !$.text().includes('Pancakes') })()` },
      { id: 'router-structure-4', label: 'unknown addresses and unknown recipes are "Page not found"', expr: `(() => { const s = $.source; return /path=["']\\*["']/.test(s) && (s.match(/<NotFound|Page not found/g) ?? []).length >= 2 && /if \\(!|\\?|&&/.test(s) })()` },
    ],
    solution: `import { BrowserRouter, Link, NavLink, Route, Routes, useParams } from 'react-router'

const recipes = [
  { id: 1, name: 'Pancakes', minutes: 20 },
  { id: 2, name: 'Tomato soup', minutes: 35 },
]

function RecipeList() {
  return (
    <>
      <h1>All recipes</h1>
      <ul>
        {recipes.map(r => (
          <li key={r.id}><Link to={\`/recipes/\${r.id}\`}>{r.name}</Link></li>
        ))}
      </ul>
    </>
  )
}

function Recipe() {
  const { id } = useParams()
  const recipe = recipes.find(r => String(r.id) === id)
  if (!recipe) return <NotFound />
  return (
    <>
      <h1>{recipe.name}</h1>
      <p>{recipe.minutes} minutes</p>
    </>
  )
}

function NotFound() {
  return <h1>Page not found</h1>
}

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <NavLink to="/" end>Home</NavLink>{' '}
        <NavLink to="/recipes">Recipes</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<h1>Welcome</h1>} />
        <Route path="/recipes" element={<RecipeList />} />
        <Route path="/recipes/:id" element={<Recipe />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}`,
  },
}

export const nestedRoutes = {
  id: 'nested-routes',
  title: 'Nested routes & layouts',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Most apps have a frame that stays while the middle changes: a header, a side menu, tabs inside a settings page. With nested routes the address and the screen are built the same way, one level inside the other.' },
    { t: 'code', lang: 'jsx', code: `<Routes>
  <Route element={<AppLayout />}>
    <Route index element={<Dashboard />} />
    <Route path="settings" element={<SettingsLayout />}>
      <Route index element={<Profile />} />
      <Route path="billing" element={<Billing />} />
      <Route path="team" element={<Team />} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Route>
</Routes>`, explain: [
      '<Route element={<AppLayout />}> — no path: it only puts a frame around everything inside',
      'index — the page for the parent address itself, here "/"',
      'path="settings" — paths inside another route are added to it, without a slash at the start',
      'path="billing" — the full address is /settings/billing',
    ]},
    { t: 'h', text: 'Outlet: the gap in the frame' },
    { t: 'code', lang: 'jsx', code: `import { NavLink, Outlet } from 'react-router'

function SettingsLayout() {
  return (
    <section>
      <h1>Settings</h1>
      <nav aria-label="Settings">
        <NavLink to="/settings" end>Profile</NavLink>
        <NavLink to="billing">Billing</NavLink>
        <NavLink to="team">Team</NavLink>
      </nav>
      <Outlet />
    </section>
  )
}`, explain: [
      '<Outlet /> — the matching child route appears here',
      'to="billing" — without a slash it is relative to this route: /settings/billing',
      'end — only current for exactly /settings, not for everything below it',
    ]},
    { t: 'p', text: 'When you go from Billing to Team, only the part in the Outlet changes. The layouts stay, with their state and scroll position.' },
    { t: 'h', text: 'Passing data to the child' },
    { t: 'code', lang: 'jsx', code: `<Outlet context={{ project }} />

function ProjectFiles() {
  const { project } = useOutletContext()
  …
}` },
    { t: 'p', text: 'A project page with tabs loads the project once, in the layout, and each tab reads it.' },
    { t: 'h', text: 'Two styles of React Router' },
    { t: 'p', text: 'What you see here is called declarative mode. The router can also load data and handle forms per route. You then describe the routes as objects with createBrowserRouter, and give each a loader. It is worth knowing when you read existing projects.' },
    { t: 'code', lang: 'jsx', code: `const router = createBrowserRouter([
  {
    path: '/orders/:id',
    loader: ({ params }) => getOrder(params.id),
    Component: OrderPage,
    ErrorBoundary: OrderError,
  },
])

function OrderPage() {
  const order = useLoaderData()
  …
}` },
    { t: 'p', text: 'The advantage: data starts loading at the click, before the component is drawn. The choice between this and a query library is a matter of taste and team.' },
    { t: 'tip', text: 'Decide on the addresses before you build the pages. A list like /projects, /projects/7, /projects/7/files is a plan for your components at the same time.' },
  ],
  exercise: {
    task: 'Turn these pages into nested routes. AppLayout shows the header with links and an Outlet. "/" is the overview. "/projects/:id" uses ProjectLayout, which shows the project name in an h1 and links to "Tasks" and "Files". "/projects/1" itself shows the tasks, "/projects/1/files" the files. Load the project once in ProjectLayout, and hand it to the tabs through the Outlet.',
    hint: '<Route path="projects/:id" element={<ProjectLayout />}> with an index route for Tasks and path="files" for Files. In the tabs: const { project } = useOutletContext().',
    file: 'app.jsx',
    starter: `import { BrowserRouter, Link, NavLink, Outlet, Route, Routes, useOutletContext, useParams } from 'react-router'

const projects = [
  { id: '1', name: 'Website', tasks: ['Write texts', 'Choose fonts'], files: ['logo.svg'] },
  { id: '2', name: 'App', tasks: ['Draw screens'], files: ['plan.pdf', 'notes.txt'] },
]

function AppLayout() {
  return (
    <>
      <header>Planner</header>
    </>
  )
}

function Overview() {
  return (
    <ul>
      {projects.map(p => <li key={p.id}><Link to={\`/projects/\${p.id}\`}>{p.name}</Link></li>)}
    </ul>
  )
}

function ProjectLayout() {
  return <h1>Project</h1>
}

function Tasks() {
  return <ul />
}

function Files() {
  return <ul />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Overview />} />
      </Routes>
    </BrowserRouter>
  )
}`,
    tests: [
      { id: 'nested-routes-1', label: 'the header is on every page', expr: `(async () => { const a = !!$.one('header'); await $.click($.screen.getByRole('link', { name: 'App' })); return a && !!$.one('header') && $.one('h1').textContent === 'App' })()` },
      { id: 'nested-routes-2', label: 'a project opens on its tasks', expr: `(async () => { await $.click($.screen.getByRole('link', { name: 'Website' })); return $.url === '/projects/1' && $.text().includes('Write texts') && !$.text().includes('logo.svg') })()` },
      { id: 'nested-routes-3', label: 'Files has its own address and keeps the project name', expr: `(async () => { await $.click($.screen.getByRole('link', { name: 'App' })); await $.click($.screen.getByRole('link', { name: 'Files' })); return $.url === '/projects/2/files' && $.text().includes('plan.pdf') && !$.text().includes('Draw screens') && $.one('h1').textContent === 'App' })()` },
      { id: 'nested-routes-4', label: 'only the open tab is current, and going back works', expr: `(async () => { await $.click($.screen.getByRole('link', { name: 'App' })); await $.click($.screen.getByRole('link', { name: 'Files' })); const f = $.all('nav [aria-current=page]').map(a => a.textContent).join(); await $.click($.screen.getByRole('link', { name: 'Tasks' })); return f === 'Files' && $.text().includes('Draw screens') && $.all('nav [aria-current=page]').map(a => a.textContent).join() === 'Tasks' })()` },
    ],
    solution: `import { BrowserRouter, Link, NavLink, Outlet, Route, Routes, useOutletContext, useParams } from 'react-router'

const projects = [
  { id: '1', name: 'Website', tasks: ['Write texts', 'Choose fonts'], files: ['logo.svg'] },
  { id: '2', name: 'App', tasks: ['Draw screens'], files: ['plan.pdf', 'notes.txt'] },
]

function AppLayout() {
  return (
    <>
      <header>Planner <Link to="/">All projects</Link></header>
      <main><Outlet /></main>
    </>
  )
}

function Overview() {
  return (
    <ul>
      {projects.map(p => <li key={p.id}><Link to={\`/projects/\${p.id}\`}>{p.name}</Link></li>)}
    </ul>
  )
}

function ProjectLayout() {
  const { id } = useParams()
  const project = projects.find(p => p.id === id)
  if (!project) return <h1>Project not found</h1>
  return (
    <>
      <h1>{project.name}</h1>
      <nav aria-label="Project">
        <NavLink to={\`/projects/\${id}\`} end>Tasks</NavLink>{' '}
        <NavLink to="files">Files</NavLink>
      </nav>
      <Outlet context={{ project }} />
    </>
  )
}

function Tasks() {
  const { project } = useOutletContext()
  return <ul>{project.tasks.map(t => <li key={t}>{t}</li>)}</ul>
}

function Files() {
  const { project } = useOutletContext()
  return <ul>{project.files.map(f => <li key={f}>{f}</li>)}</ul>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Overview />} />
          <Route path="projects/:id" element={<ProjectLayout />}>
            <Route index element={<Tasks />} />
            <Route path="files" element={<Files />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}`,
  },
}

export const urlState = {
  id: 'url-state',
  title: 'Filters & search in the URL',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Someone filters a list of 400 orders down to 6, finds the problem, and sends the link to a colleague. The colleague sees all 400. The filter was in useState, and that is lost with every reload and every link. Put it in the address instead.' },
    { t: 'code', lang: 'jsx', code: `import { useSearchParams } from 'react-router'

function Orders({ orders }) {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const status = params.get('status') ?? 'all'

  const visible = orders.filter(o =>
    (status === 'all' || o.status === status) &&
    o.customer.toLowerCase().includes(query.toLowerCase()))

  return (…)
}`, explain: [
      'useSearchParams() — like useState, but the value lives after the ? in the address',
      "params.get('q') ?? '' — null when it is not there, so give it a default",
      'const visible = … — calculated, as always',
    ]},
    { t: 'h', text: 'Changing one without losing the rest' },
    { t: 'code', lang: 'jsx', code: `function setParam(name, value) {
  setParams(current => {
    const next = new URLSearchParams(current)
    if (value) next.set(name, value)
    else next.delete(name)
    next.delete('page')
    return next
  }, { replace: true })
}

<input value={query} onChange={e => setParam('q', e.target.value)} />`, explain: [
      'new URLSearchParams(current) — a copy that keeps the other filters',
      "else next.delete(name) — no ?q= left behind for an empty field",
      "next.delete('page') — with a new filter, page 7 may no longer exist",
      '{ replace: true } — replaces the current entry, so Back does not walk through every letter',
    ]},
    { t: 'p', text: 'Leave out replace for bigger steps, such as another tab or page. People expect Back to undo those.' },
    { t: 'h', text: 'Never trust the address' },
    { t: 'p', text: 'Anyone can type ?page=banana. Check each value where you read it, and fall back to something sensible.' },
    { t: 'code', lang: 'js', code: `const SORTS = ['newest', 'oldest', 'amount']
const sort = SORTS.includes(params.get('sort')) ? params.get('sort') : 'newest'

const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1)` },
    { t: 'h', text: 'What belongs where' },
    { t: 'list', items: [
      'In the address: search text, filters, sorting, page number, open tab, selected item',
      'In state: half-typed forms, open menus, hover',
      'In localStorage: preferences of this person, such as the theme',
      'Nowhere near the address: passwords, tokens, personal data. Addresses end up in histories and server logs',
    ]},
    { t: 'p', text: 'The question to ask: if I send this link to someone, what should they see?' },
    { t: 'tip', text: 'For links that set a filter, use <Link to="?status=late">. It works with a new tab and needs no handler.' },
  ],
  exercise: {
    task: 'Move the filters of this book list into the address: q for the search, sort for the order ("title" or "year", default title). An unknown sort counts as title. Defaults do not appear in the address: with an empty search and sort by title it is just "/". Changing one keeps the other. "Reset" clears both.',
    hint: 'Write setParam(name, value) as in the lesson. For sort, pass an empty string when the value is the default: setParam("sort", value === "title" ? "" : value). Reset is setParams({}).',
    file: 'app.jsx',
    starter: `import { useState } from 'react'
import { BrowserRouter, useSearchParams } from 'react-router'

const books = [
  { title: 'Emma', year: 1815 },
  { title: 'Dracula', year: 1897 },
  { title: 'Middlemarch', year: 1871 },
  { title: 'Frankenstein', year: 1818 },
]

function Books() {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('title')

  const visible = books
    .filter(b => b.title.toLowerCase().includes(query.toLowerCase()))
    .toSorted((a, b) => sort === 'year' ? a.year - b.year : a.title.localeCompare(b.title))

  return (
    <main>
      <label>Search <input value={query} onChange={e => setQuery(e.target.value)} /></label>
      <label>
        Sort by{' '}
        <select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="title">Title</option>
          <option value="year">Year</option>
        </select>
      </label>
      <button>Reset</button>
      <ul>{visible.map(b => <li key={b.title}>{b.title} ({b.year})</li>)}</ul>
    </main>
  )
}

export default function App() {
  return <BrowserRouter><Books /></BrowserRouter>
}`,
    tests: [
      { id: 'url-state-1', label: 'searching for "dra" puts ?q=dra in the address', expr: `(async () => { await $.fill('Search', 'dra'); return $.url === '/?q=dra' && $.all('li').length === 1 })()` },
      { id: 'url-state-2', label: 'search and sort keep each other', expr: `(async () => { await $.fill('Search', 'e'); await $.choose('Sort by', 'year'); const p = new URLSearchParams($.url.split('?')[1]); return p.get('q') === 'e' && p.get('sort') === 'year' && $.all('li')[0].textContent.includes('Emma') && $.all('li').length === 3 })()` },
      { id: 'url-state-3', label: 'defaults leave a clean address', expr: `(async () => { await $.fill('Search', 'e'); await $.choose('Sort by', 'year'); await $.fill('Search', ''); const a = $.url === '/?sort=year'; await $.choose('Sort by', 'title'); return a && $.url === '/' })()` },
      { id: 'url-state-4', label: 'Reset clears both', expr: `(async () => { await $.fill('Search', 'e'); await $.choose('Sort by', 'year'); await $.click('Reset'); return $.url === '/' && $.field('Search').value === '' && $.field('Sort by').value === 'title' && $.all('li').length === 4 })()` },
      { id: 'url-state-5', label: 'the filters are not in useState any more', expr: `!/useState\\(/.test($.source)` },
    ],
    solution: `import { BrowserRouter, useSearchParams } from 'react-router'

const books = [
  { title: 'Emma', year: 1815 },
  { title: 'Dracula', year: 1897 },
  { title: 'Middlemarch', year: 1871 },
  { title: 'Frankenstein', year: 1818 },
]

function Books() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const sort = params.get('sort') === 'year' ? 'year' : 'title'

  function setParam(name, value) {
    setParams(current => {
      const next = new URLSearchParams(current)
      if (value) next.set(name, value)
      else next.delete(name)
      return next
    }, { replace: true })
  }

  const visible = books
    .filter(b => b.title.toLowerCase().includes(query.toLowerCase()))
    .toSorted((a, b) => sort === 'year' ? a.year - b.year : a.title.localeCompare(b.title))

  return (
    <main>
      <label>Search <input value={query} onChange={e => setParam('q', e.target.value)} /></label>
      <label>
        Sort by{' '}
        <select value={sort} onChange={e => setParam('sort', e.target.value === 'title' ? '' : e.target.value)}>
          <option value="title">Title</option>
          <option value="year">Year</option>
        </select>
      </label>
      <button onClick={() => setParams({})}>Reset</button>
      <ul>{visible.map(b => <li key={b.title}>{b.title} ({b.year})</li>)}</ul>
    </main>
  )
}

export default function App() {
  return <BrowserRouter><Books /></BrowserRouter>
}`,
  },
}

export const protectedRoutes = {
  id: 'protected-routes',
  title: 'Signing in & protected pages',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Nearly every app you build at work has a login. The React side has three parts: knowing who is signed in, keeping others out of certain pages, and bringing people back to where they wanted to go.' },
    { t: 'h', text: '1. Who is signed in?' },
    { t: 'code', file: 'auth.jsx', code: `const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    let ignore = false
    getCurrentUser()
      .then(u => { if (!ignore) setUser(u) })
      .catch(() => { if (!ignore) setUser(null) })
    return () => { ignore = true }
  }, [])

  async function signIn(email, password) {
    setUser(await postLogin(email, password))
  }
  async function signOut() {
    await postLogout()
    setUser(null)
  }

  return <AuthContext value={{ user, signIn, signOut }}>{children}</AuthContext>
}`, explain: [
      'useState(undefined) — three situations: undefined is "not known yet", null is "nobody", an object is "this person"',
      'getCurrentUser() — asks the server when the app starts, because after a reload React knows nothing',
      '.catch(() => … setUser(null)) — if that fails, treat the visitor as signed out',
    ]},
    { t: 'h', text: '2. A route that guards other routes' },
    { t: 'code', lang: 'jsx', code: `function RequireUser() {
  const { user } = useAuth()
  const location = useLocation()

  if (user === undefined) return <p>Loading…</p>
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}

<Route path="/login" element={<Login />} />
<Route element={<RequireUser />}>
  <Route path="/orders" element={<Orders />} />
  <Route path="/settings" element={<Settings />} />
</Route>`, explain: [
      'user === undefined — wait for the answer; without this line, people who are signed in see the login page flash after each reload',
      '<Navigate to="/login" … /> — a redirect written as a component',
      'state={{ from: location }} — remembers where they wanted to go',
      'replace — Back does not lead them into the redirect again',
      '<Outlet /> — signed in: show the page they asked for',
    ]},
    { t: 'h', text: '3. Back to where they were going' },
    { t: 'code', lang: 'jsx', code: `function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  async function handleSubmit(formData) {
    await signIn(formData.get('email'), formData.get('password'))
    navigate(location.state?.from?.pathname ?? '/', { replace: true })
  }
  …
}` },
    { t: 'h', text: 'This is not security' },
    { t: 'p', text: 'All of your React code runs in the visitor\'s browser, where they can change it. A protected route keeps honest people from a confusing page. The data must be protected by the server, which checks on every single request who is asking and what they may see.' },
    { t: 'list', items: [
      'Hiding the Delete button is friendly. Refusing the delete request on the server is security',
      'If any request is answered with 401, the session has ended: set the user to null, and the guard does the rest',
      'Keep the session in an HttpOnly cookie set by the server. A token in localStorage can be read by any script that gets onto your page',
      'Never put a secret key in React code. Everything in the bundle is public',
    ]},
    { t: 'tip', text: 'Do not write your own password handling. Supabase, Clerk, Auth0 or your framework\'s auth library have solved the hard parts. Learn how the pieces fit, and let them do it.' },
  ],
  exercise: {
    task: 'Protect the /orders page. While getSession() from auth.js is still running, show "Loading…". Visitors who are not signed in go to /login. After signing in with the button they arrive at the page they wanted, and "Sign out" brings them back to the login. The header shows "Hi Ada" when someone is signed in.',
    hint: 'user starts as undefined. RequireUser returns "Loading…", <Navigate to="/login" replace state={{ from: location }} /> or <Outlet />. After signIn, navigate to location.state?.from?.pathname ?? "/".',
    file: 'app.jsx',
    files: {
      'auth.js': `// A pretend login server. It remembers the session in localStorage.
const wait = () => new Promise(resolve => setTimeout(resolve, 80))

export async function getSession() {
  await wait()
  return JSON.parse(localStorage.getItem('session'))
}
export async function signIn() {
  await wait()
  const user = { name: 'Ada' }
  localStorage.setItem('session', JSON.stringify(user))
  return user
}
export async function signOut() {
  await wait()
  localStorage.removeItem('session')
}`,
    },
    starter: `import { createContext, use, useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router'
import { getSession, signIn, signOut } from './auth.js'

const AuthContext = createContext(null)

function Header() {
  return <header><Link to="/">Home</Link> <Link to="/orders">Orders</Link></header>
}

function Login() {
  return <button>Sign in as Ada</button>
}

function Orders() {
  return <h1>Secret orders</h1>
}

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<h1>Welcome</h1>} />
        <Route path="/login" element={<Login />} />
        <Route path="/orders" element={<Orders />} />
      </Routes>
    </BrowserRouter>
  )
}`,
    tests: [
      { id: 'protected-routes-1', label: 'without a session, Orders leads to the login', expr: `(async () => { await $.wait(150); await $.click($.screen.getByRole('link', { name: 'Orders' })); return $.url === '/login' && !$.text().includes('Secret orders') && !!$.button('Sign in as Ada') })()` },
      { id: 'protected-routes-2', label: 'after signing in you arrive at Orders', expr: `(async () => { await $.wait(150); await $.click($.screen.getByRole('link', { name: 'Orders' })); await $.click('Sign in as Ada'); return (await $.sees('Secret orders')) && $.url === '/orders' && $.text().includes('Hi Ada') })()` },
      { id: 'protected-routes-3', label: 'while the session is loading it says "Loading…" and does not go to the login', expr: `(async () => { await $.click($.screen.getByRole('link', { name: 'Orders' })); const early = $.text().includes('Loading…') && $.url === '/orders' && !$.text().includes('Secret orders'); return early })()` },
      { id: 'protected-routes-4', label: '"Sign out" leads back to the login', expr: `(async () => { await $.wait(150); await $.click($.screen.getByRole('link', { name: 'Orders' })); await $.click('Sign in as Ada'); await $.sees('Secret orders'); await $.click('Sign out'); return (await $.eventually(() => $.url === '/login')) && !$.text().includes('Hi Ada') && !$.text().includes('Secret orders') })()` },
    ],
    solution: `import { createContext, use, useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router'
import { getSession, signIn, signOut } from './auth.js'

const AuthContext = createContext(null)

function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    let ignore = false
    getSession()
      .then(u => { if (!ignore) setUser(u) })
      .catch(() => { if (!ignore) setUser(null) })
    return () => { ignore = true }
  }, [])

  const value = {
    user,
    signIn: async () => setUser(await signIn()),
    signOut: async () => { await signOut(); setUser(null) },
  }
  return <AuthContext value={value}>{children}</AuthContext>
}

function RequireUser() {
  const { user } = use(AuthContext)
  const location = useLocation()
  if (user === undefined) return <p>Loading…</p>
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}

function Header() {
  const { user, signOut } = use(AuthContext)
  return (
    <header>
      <Link to="/">Home</Link> <Link to="/orders">Orders</Link>{' '}
      {user && <>Hi {user.name} <button onClick={signOut}>Sign out</button></>}
    </header>
  )
}

function Login() {
  const { signIn } = use(AuthContext)
  const navigate = useNavigate()
  const location = useLocation()

  async function handleClick() {
    await signIn()
    navigate(location.state?.from?.pathname ?? '/', { replace: true })
  }
  return <button onClick={handleClick}>Sign in as Ada</button>
}

function Orders() {
  return <h1>Secret orders</h1>
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<h1>Welcome</h1>} />
          <Route path="/login" element={<Login />} />
          <Route element={<RequireUser />}>
            <Route path="/orders" element={<Orders />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}`,
  },
}
