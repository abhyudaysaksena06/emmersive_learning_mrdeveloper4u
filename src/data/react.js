export default {
  id: 'react',
  name: 'React + Vite',
  color: 'react',
  emoji: '⚛️',
  tagline: 'Build interfaces from reusable, stateful components.',
  level: 'Beginner (after JS) → Intermediate',
  modules: [
    {
      title: 'Thinking in components',
      lessons: [
        {
          id: 'vite-setup',
          title: 'Setup with Vite',
          minutes: 10,
          blocks: [
            { t: 'p', text: 'Vite is a lightning-fast dev server + build tool. One command scaffolds a React project with hot reload (save a file → browser updates instantly).' },
            { t: 'code', lang: 'bash', code: `npm create vite@latest my-app -- --template react\ncd my-app\nnpm install\nnpm run dev     # → http://localhost:5173` },
            { t: 'list', items: [
              'index.html — the single page; React injects everything into #root',
              'src/main.jsx — the entry point that mounts <App />',
              'src/App.jsx — your first component; edit it and watch the browser',
              'npm run build — creates the optimized dist/ folder for deployment',
            ]},
            { t: 'tip', text: 'You need Node.js installed (nodejs.org, LTS version). Check with node -v.' },
          ],
          exercise: {
            task: 'Scaffold a Vite React app, run the dev server, and change App.jsx to render your own heading. Watch it hot-reload.',
            hint: 'Delete the boilerplate JSX inside App and return your own.',
            solution: `npm create vite@latest hello-react -- --template react\ncd hello-react && npm install && npm run dev\n\n// src/App.jsx\nexport default function App() {\n  return <h1>I'm writing React 🎉</h1>\n}`,
          },
        },
        {
          id: 'jsx-components',
          title: 'JSX & components',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'JSX looks like HTML inside JavaScript. A component is just a function that returns JSX — name it with a Capital letter and you can use it like a tag.' },
            { t: 'code', file: 'App.jsx', code: `function Badge() {\n  return <span className="badge">beginner</span>\n}\n\nexport default function App() {\n  const name = "Ada"\n  const lessons = 12\n  return (\n    <main>\n      <h1>Welcome, {name}</h1>          {/* {} = escape hatch to JS */}\n      <p>{lessons * 25} XP earned</p>\n      <Badge />                          {/* your component as a tag */}\n    </main>\n  )\n}`, explain: [
              'function Badge() — a component is literally just a function that returns JSX',
              'className="badge" — JSX\'s version of class= (class is a reserved word in JS)',
              'export default function App() — the main component this file offers to others',
              'const name = "Ada" — plain JS lives above the return; compute anything you need here',
              '{name} — curly braces punch a hole in the HTML and drop a JS value in',
              '{lessons * 25} — any expression works inside the braces, not just variables',
              '<Badge /> — Capital letter = your component; React swaps in whatever Badge returns',
            ]},
            { t: 'list', items: [
              'className instead of class (class is a JS keyword)',
              'One root element per return (or a fragment <>...</>)',
              'Anything in {curly braces} is real JavaScript',
              'Self-close empty tags: <img />, <br />, <Badge />',
            ]},
          ],
          exercise: {
            task: 'Create a ProfileCard component (name, role, a fun fact) and render it three times in App with different hardcoded content — then notice the repetition. Props fix that next.',
            hint: 'For now, make ProfileCardAda, ProfileCardSam… feel the pain.',
            solution: `function ProfileCard() {\n  return (\n    <div className="card">\n      <h2>Ada</h2>\n      <p>Frontend learner</p>\n      <p>Fun fact: names variables after planets</p>\n    </div>\n  )\n}\n// App: <ProfileCard /><ProfileCard /><ProfileCard />`,
          },
        },
        {
          id: 'props',
          title: 'Props: configuring components',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'Props are the attributes you pass to a component — its inputs. They flow one way: parent → child. The child reads them, never modifies them.' },
            { t: 'code', lang: 'jsx', code: `function ProfileCard({ name, role, fact }) {   // destructure props\n  return (\n    <div className="card">\n      <h2>{name}</h2>\n      <p>{role}</p>\n      <p>Fun fact: {fact}</p>\n    </div>\n  )\n}\n\nexport default function App() {\n  return (\n    <>\n      <ProfileCard name="Ada" role="Frontend learner" fact="loves puzzles" />\n      <ProfileCard name="Sam" role="Designer" fact="collects fonts" />\n    </>\n  )\n}` },
            { t: 'h', text: 'Rendering lists' },
            { t: 'code', lang: 'jsx', code: `const people = [\n  { id: 1, name: "Ada", role: "Frontend learner", fact: "loves puzzles" },\n  { id: 2, name: "Sam", role: "Designer", fact: "collects fonts" },\n]\n\n{people.map(p => (\n  <ProfileCard key={p.id} name={p.name} role={p.role} fact={p.fact} />\n))}` },
            { t: 'tip', text: 'key helps React track list items across re-renders. Use a stable id, not the array index, whenever you can.' },
          ],
          exercise: {
            task: 'Refactor your three cards into one ProfileCard with props, then render them from an array with .map().',
            hint: 'Array of objects + map + key.',
            solution: `const people = [\n  { id: 1, name: "Ada", role: "Learner", fact: "puzzles" },\n  { id: 2, name: "Sam", role: "Designer", fact: "fonts" },\n  { id: 3, name: "Kai", role: "Gamer", fact: "speedruns" },\n]\nexport default function App() {\n  return people.map(p => <ProfileCard key={p.id} {...p} />)\n}`,
          },
        },
      ],
    },
    {
      title: 'State & interactivity',
      lessons: [
        {
          id: 'usestate',
          title: 'useState: memory that re-renders',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'State is data that changes over time. When state changes, React re-runs your component and updates the screen. useState gives you a value and a setter — always change state through the setter.' },
            { t: 'code', lang: 'jsx', code: `import { useState } from 'react'\n\nfunction Counter() {\n  const [count, setCount] = useState(0)   // [value, setter]\n\n  return (\n    <button onClick={() => setCount(count + 1)}>\n      Clicked {count} times\n    </button>\n  )\n}`, explain: [
              "import { useState } — pull the state hook out of React (once per file)",
              'useState(0) — creates a piece of memory starting at 0, and returns two things…',
              'const [count, setCount] — …the current value, and the ONLY legal way to change it',
              'onClick={() => …} — JSX events take a function in braces (camelCase: onClick, onChange)',
              'setCount(count + 1) — updates the state AND tells React "re-render me with the new value"',
              '{count} — on every re-render, the fresh value is dropped back into the text',
            ]},
            { t: 'list', items: [
              'Never mutate: setCount(count + 1), not count++',
              'For arrays/objects, create new ones: setItems([...items, newItem])',
              'Each component instance gets its OWN state — render two Counters, they count separately',
            ]},
            { t: 'code', lang: 'jsx', code: `// controlled input: the input's value lives in state\nconst [text, setText] = useState("")\n<input value={text} onChange={e => setText(e.target.value)} />\n<p>You typed: {text}</p>` },
          ],
          exercise: {
            task: 'Build a "mood switcher": a piece of state holding an emoji, and three buttons (😀 😴 🤯) that set it. Display the current mood large.',
            hint: 'One useState, three onClick handlers calling the same setter.',
            solution: `function MoodSwitcher() {\n  const [mood, setMood] = useState("😀")\n  return (\n    <div>\n      <p style={{ fontSize: 64 }}>{mood}</p>\n      {["😀", "😴", "🤯"].map(m => (\n        <button key={m} onClick={() => setMood(m)}>{m}</button>\n      ))}\n    </div>\n  )\n}`,
          },
        },
        {
          id: 'conditional-lifting',
          title: 'Conditional rendering & lifting state',
          minutes: 15,
          blocks: [
            { t: 'code', lang: 'jsx', code: `// show/hide with && and ternaries\n{isLoading && <Spinner />}\n{error ? <p className="error">{error}</p> : <Results data={data} />}\n{items.length === 0 && <p>Nothing here yet — add your first item!</p>}` },
            { t: 'h', text: 'Lifting state up' },
            { t: 'p', text: 'When two components need the same data, move the state to their closest common parent, then pass the value down as a prop and the setter down as a callback. This one pattern solves most "how do components talk?" questions.' },
            { t: 'code', lang: 'jsx', code: `function App() {\n  const [query, setQuery] = useState("")\n  return (\n    <>\n      <SearchBar query={query} onChange={setQuery} />\n      <ResultsList query={query} />\n    </>\n  )\n}\n\nfunction SearchBar({ query, onChange }) {\n  return <input value={query} onChange={e => onChange(e.target.value)} />\n}` },
          ],
          exercise: {
            task: 'Build a live filter: an input at the top, a list of course names below that filters as you type. State lives in the parent.',
            hint: 'filter with .toLowerCase().includes(query.toLowerCase()).',
            solution: `const COURSES = ["Git", "HTML", "CSS", "JavaScript", "React", "Tailwind", "Three.js"]\nfunction App() {\n  const [q, setQ] = useState("")\n  const shown = COURSES.filter(c => c.toLowerCase().includes(q.toLowerCase()))\n  return (\n    <>\n      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search courses" />\n      <ul>{shown.map(c => <li key={c}>{c}</li>)}</ul>\n      {shown.length === 0 && <p>No matches.</p>}\n    </>\n  )\n}`,
          },
        },
        {
          id: 'useeffect',
          title: 'useEffect: side effects & data fetching',
          minutes: 18,
          blocks: [
            { t: 'p', text: 'Rendering should be pure. Anything that reaches OUTSIDE the component — fetching data, timers, localStorage, document.title — is a side effect and belongs in useEffect.' },
            { t: 'code', lang: 'jsx', code: `import { useState, useEffect } from 'react'\n\nfunction GitHubUser({ username }) {\n  const [user, setUser] = useState(null)\n  const [error, setError] = useState(null)\n\n  useEffect(() => {\n    const controller = new AbortController()\n    setUser(null)\n    setError(null)\n\n    fetch(\`https://api.github.com/users/\${username}\`, { signal: controller.signal })\n      .then(r => {\n        if (!r.ok) throw new Error(\`GitHub answered \${r.status}\`)\n        return r.json()\n      })\n      .then(setUser)\n      .catch(err => {\n        if (err.name !== 'AbortError') setError(err.message)\n      })\n\n    return () => controller.abort()   // cleanup: cancel the old request\n  }, [username])   // re-run only when username changes\n\n  if (error) return <p>Could not load {username}: {error}</p>\n  if (!user) return <p>Loading…</p>\n  return <h2>{user.name ?? user.login} — {user.public_repos} repos</h2>\n}`, explain: [
              '{ username } — destructured prop: the parent passes <GitHubUser username="…" />',
              'useState(null) — no user yet; null is honest about that until the fetch lands',
              'useEffect(() => {…}, [username]) — run this side effect after render; re-run ONLY when username changes',
              'if (!r.ok) throw … — fetch does NOT fail on a 404 or 500, so check r.ok yourself',
              '.then(setUser) — landing the data in state triggers the re-render that shows it',
              '.catch(err => …) — no connection, or the error thrown above: remember it so the user sees what went wrong',
              'return () => controller.abort() — cleanup runs before the next effect and on unmount; without it a slow old reply could overwrite a newer user',
              'user.name ?? user.login — ?? means "if missing, use this instead"; many GitHub users never set a name',
              'if (!user) return … — an early return is the cleanest loading screen',
            ]},
            { t: 'list', items: [
              'Dependency array: [] = run once on mount; [x] = run when x changes; none = every render (rarely wanted)',
              'Return a cleanup function for timers/subscriptions',
              'If you only transform existing state/props, you do NOT need an effect — just compute during render',
            ]},
          ],
          exercise: {
            task: 'Build a Pokémon viewer: an input for the name and a component that fetches from PokeAPI whenever the (debounced or submitted) name changes, showing name + sprite image.',
            hint: 'Fetch inside useEffect with [name] as deps; guard against empty input, check r.ok, and cancel the old request in the cleanup.',
            solution: `function Pokemon({ name }) {\n  const [p, setP] = useState(null)\n  const [error, setError] = useState(null)\n  useEffect(() => {\n    setP(null)\n    setError(null)\n    if (!name) return\n    const controller = new AbortController()\n    fetch(\`https://pokeapi.co/api/v2/pokemon/\${name.toLowerCase()}\`, { signal: controller.signal })\n      .then(r => {\n        if (!r.ok) throw new Error(r.status === 404 ? 'No Pokémon with that name' : 'Something went wrong')\n        return r.json()\n      })\n      .then(setP)\n      .catch(err => { if (err.name !== 'AbortError') setError(err.message) })\n    return () => controller.abort()\n  }, [name])\n  if (!name) return <p>Type a Pokémon and submit…</p>\n  if (error) return <p>{error}</p>\n  if (!p) return <p>Loading…</p>\n  return <><h2>{p.name}</h2><img src={p.sprites.front_default} alt={p.name} /></>\n}`,
          },
        },
      ],
    },
    {
      title: 'Real apps',
      lessons: [
        {
          id: 'react-todo',
          title: 'Project: to-do app, the React way',
          minutes: 30,
          blocks: [
            { t: 'p', text: 'Rebuild the vanilla JS to-do app in React and feel the difference: no manual DOM surgery — you describe the UI from state, React keeps the screen in sync.' },
            { t: 'code', file: 'TodoApp.jsx', code: `import { useState, useEffect } from 'react'\n\nexport default function TodoApp() {\n  const [todos, setTodos] = useState(() =>\n    JSON.parse(localStorage.getItem('todos')) ?? []\n  )\n  const [text, setText] = useState('')\n\n  useEffect(() => {\n    localStorage.setItem('todos', JSON.stringify(todos))\n  }, [todos])\n\n  const add = (e) => {\n    e.preventDefault()\n    if (!text.trim()) return\n    setTodos([...todos, { id: Date.now(), text: text.trim(), done: false }])\n    setText('')\n  }\n  const toggle = (id) =>\n    setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t))\n  const remove = (id) => setTodos(todos.filter(t => t.id !== id))\n\n  return (\n    <main>\n      <form onSubmit={add}>\n        <input value={text} onChange={e => setText(e.target.value)} />\n        <button>Add</button>\n      </form>\n      <ul>\n        {todos.map(t => (\n          <li key={t.id}>\n            <span\n              onClick={() => toggle(t.id)}\n              style={{ textDecoration: t.done ? 'line-through' : 'none' }}\n            >{t.text}</span>\n            <button onClick={() => remove(t.id)}>✕</button>\n          </li>\n        ))}\n      </ul>\n    </main>\n  )\n}` },
            { t: 'tip', text: 'Every state update creates NEW arrays/objects (map, filter, spread). That immutability is what lets React detect changes cheaply.' },
          ],
          exercise: {
            task: 'Build it, then add a filter bar: All / Active / Done buttons that control which todos render.',
            hint: 'A second state for the filter; derive the visible list during render — no extra effect needed.',
            solution: `const [filter, setFilter] = useState('all')\nconst visible = todos.filter(t =>\n  filter === 'all' ? true : filter === 'done' ? t.done : !t.done\n)\n// render buttons: onClick={() => setFilter('active')} etc., map over visible`,
          },
        },
        {
          id: 'router-structure',
          title: 'Routing & project structure',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'Single-page apps swap components instead of loading new pages. react-router-dom maps URLs to components.' },
            { t: 'code', lang: 'bash', code: `npm install react-router-dom` },
            { t: 'code', file: 'main.jsx', code: `import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'\n\n<BrowserRouter>\n  <nav>\n    <Link to="/">Home</Link>\n    <Link to="/about">About</Link>\n  </nav>\n  <Routes>\n    <Route path="/" element={<Home />} />\n    <Route path="/about" element={<About />} />\n    <Route path="/course/:id" element={<Course />} />  {/* useParams() reads :id */}\n  </Routes>\n</BrowserRouter>` },
            { t: 'h', text: 'A structure that scales' },
            { t: 'code', lang: 'text', code: `src/\n  components/   # reusable UI (Button, Card, Navbar)\n  pages/        # one component per route\n  lib/          # helpers, api calls\n  data/         # static content\n  App.jsx` },
          ],
          exercise: {
            task: 'Add routing to your to-do project: a Home page, the TodoApp at /todos, and a nav that links both.',
            hint: 'Wrap the app in BrowserRouter in main.jsx.',
            solution: `<BrowserRouter>\n  <nav><Link to="/">Home</Link> <Link to="/todos">Todos</Link></nav>\n  <Routes>\n    <Route path="/" element={<h1>Welcome</h1>} />\n    <Route path="/todos" element={<TodoApp />} />\n  </Routes>\n</BrowserRouter>`,
          },
        },
      ],
    },
  ],
}
