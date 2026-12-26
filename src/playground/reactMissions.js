// React missions that go with the modules of the React track.
// Snippets are starting points with the thinking left out. `solution` is the whole file after the step.
// The checks run while the learner types, so none of them may depend on which element has the focus.

const STYLE = `<style>
  body { margin: 0; padding: 20px; background: #0f1117; color: #e8ebf4; font: 16px/1.5 system-ui, sans-serif; }
  button, input, select { font: inherit; padding: 8px 14px; border-radius: 8px; border: 1px solid #3a4258; background: #1a2032; color: inherit; }
  button { cursor: pointer; }
  button[aria-pressed="true"], a[aria-current] { background: #56d4dd; color: #0f1117; }
  a { color: #56d4dd; padding: 4px 8px; border-radius: 6px; }
  ul { list-style: none; padding: 0; }
  li { background: #1a2032; margin: 8px 0; padding: 10px 14px; border-radius: 10px; }
  label { display: block; margin: 10px 0; }
  [role="alert"], .error { color: #ff9b9b; }
</style>
`

// ── cart ──
const cartHead = (imports) => `${imports}

const PRODUCTS = [
  { id: 1, name: 'Mug', price: 8 },
  { id: 2, name: 'Pen', price: 3 },
  { id: 3, name: 'Cap', price: 12 },
]
`
const cartStart = `${cartHead("import { useState } from 'react'")}
export default function Shop() {
  return (
    <main>
      <h1>Shop</h1>
    </main>
  )
}
`
const cart1 = `${cartHead("import { useState } from 'react'")}
export default function Shop() {
  return (
    <main>
      <h1>Shop</h1>
      <ul>
        {PRODUCTS.map(p => (
          <li key={p.id}>
            {p.name} €{p.price} <button>Add {p.name}</button>
          </li>
        ))}
      </ul>
    </main>
  )
}
`
const cartReducer = (more = '') => `
function cartReducer(items, action) {
  switch (action.type) {
    case 'added': {
      const known = items.some(i => i.id === action.id)
      if (!known) return [...items, { id: action.id, quantity: 1 }]
      return items.map(i => i.id === action.id ? { ...i, quantity: i.quantity + 1 } : i)
    }${more}
    default:
      throw new Error(\`Unknown action \${action.type}\`)
  }
}
`
const cartView = (list) => `
export default function Shop() {
  const [items, dispatch] = useReducer(cartReducer, [])

  return (
    <main>
      <h1>Shop</h1>
      <ul>
        {PRODUCTS.map(p => (
          <li key={p.id}>
            {p.name} €{p.price}{' '}
            <button onClick={() => dispatch({ type: 'added', id: p.id })}>Add {p.name}</button>
          </li>
        ))}
      </ul>
${list}    </main>
  )
}
`
const cart2 = cartHead("import { useReducer } from 'react'") + cartReducer() + cartView(`
      <h2>Cart</h2>
      <ul id="cart">
        {items.map(i => (
          <li key={i.id}>{i.quantity} × {PRODUCTS.find(p => p.id === i.id).name}</li>
        ))}
      </ul>
`)
const removed = `
    case 'removed':
      return items
        .map(i => i.id === action.id ? { ...i, quantity: i.quantity - 1 } : i)
        .filter(i => i.quantity > 0)`
const cart3 = cartHead("import { useReducer } from 'react'") + cartReducer(removed) + cartView(`
      <h2>Cart</h2>
      <ul id="cart">
        {items.map(i => {
          const { name } = PRODUCTS.find(p => p.id === i.id)
          return (
            <li key={i.id}>
              {i.quantity} × {name}{' '}
              <button onClick={() => dispatch({ type: 'removed', id: i.id })}>Remove {name}</button>
            </li>
          )
        })}
      </ul>
`)
const cart4 = cart3
  .replace("useReducer(cartReducer, [])\n", `useReducer(cartReducer, [])
  const total = items.reduce((sum, i) => sum + i.quantity * PRODUCTS.find(p => p.id === i.id).price, 0)
`)
  .replace(`        })}
      </ul>
`, `        })}
      </ul>
      {items.length === 0 ? <p>Your cart is empty</p> : <p>Total: €{total}</p>}
`)

// ── signup form ──
const signupStart = `import { useState } from 'react'

export default function Signup() {
  return (
    <form noValidate>
      <h1>Join the club</h1>
    </form>
  )
}
`
const signup1 = `import { useState } from 'react'

export default function Signup() {
  const [values, setValues] = useState({ name: '', email: '' })

  function handleChange(e) {
    setValues({ ...values, [e.target.name]: e.target.value })
  }

  return (
    <form noValidate>
      <h1>Join the club</h1>
      <label>Name <input name="name" value={values.name} onChange={handleChange} /></label>
      <label>Email <input name="email" type="email" value={values.email} onChange={handleChange} /></label>
      {values.name && <p>Hello, {values.name}!</p>}
      <button>Join</button>
    </form>
  )
}
`
const signupRules = `import { useState } from 'react'

function validate({ name, email }) {
  const errors = {}
  if (!name.trim()) errors.name = 'Enter your name.'
  if (!/^\\S+@\\S+\\.\\S+$/.test(email)) errors.email = 'Enter an email such as ada@example.com.'
  return errors
}

export default function Signup() {
  const [values, setValues] = useState({ name: '', email: '' })
  const [wasSent, setWasSent] = useState(false)
`
const signupFields = `      <label>
        Name{' '}
        <input name="name" value={values.name} onChange={handleChange}
          aria-invalid={Boolean(errors.name)} aria-describedby="name-error" />
      </label>
      <p className="error" id="name-error">{errors.name}</p>
      <label>
        Email{' '}
        <input name="email" type="email" value={values.email} onChange={handleChange}
          aria-invalid={Boolean(errors.email)} aria-describedby="email-error" />
      </label>
      <p className="error" id="email-error">{errors.email}</p>
`
const signup2 = `${signupRules}
  const errors = wasSent ? validate(values) : {}

  function handleChange(e) {
    setValues({ ...values, [e.target.name]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    setWasSent(true)
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <h1>Join the club</h1>
${signupFields}      <button>Join</button>
    </form>
  )
}
`
const signup3 = `${signupRules.replace("import { useState } from 'react'\n", "import { useState } from 'react'\nimport { join } from './api.js'\n")}  const [status, setStatus] = useState('editing') // editing, sending, done
  const [serverError, setServerError] = useState('')

  const errors = wasSent ? validate(values) : {}

  function handleChange(e) {
    setValues({ ...values, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setWasSent(true)
    if (Object.keys(validate(values)).length > 0) return

    setStatus('sending')
    setServerError('')
    try {
      await join(values)
      setStatus('done')
    } catch (err) {
      setServerError(err.message)
      setStatus('editing')
    }
  }

  if (status === 'done') return <h1>Welcome, {values.name}!</h1>

  return (
    <form noValidate onSubmit={handleSubmit}>
      <h1>Join the club</h1>
${signupFields}      {serverError && <p role="alert">{serverError}</p>}
      <button disabled={status === 'sending'}>{status === 'sending' ? 'Joining…' : 'Join'}</button>
    </form>
  )
}
`

// ── search ──
const searchStart = `import { useEffect, useState } from 'react'
import { searchBooks } from './api.js'

export default function BookSearch() {
  return (
    <main>
      <h1>Books</h1>
    </main>
  )
}
`
const search = ({ states, race, wait }) => `import { useEffect, useState } from 'react'
import { searchBooks } from './api.js'

export default function BookSearch() {
  const [query, setQuery] = useState('')
  const [books, setBooks] = useState([])
${states ? "  const [status, setStatus] = useState('loading') // loading, ready, error\n" : ''}
  useEffect(() => {
${race ? '    let ignore = false\n' : ''}${states && !wait ? "    setStatus('loading')\n" : ''}${wait ? `    setStatus('loading')
    const timer = setTimeout(() => {
      searchBooks(query)
        .then(found => {
          if (ignore) return
          setBooks(found)
          setStatus('ready')
        })
        .catch(() => { if (!ignore) setStatus('error') })
    }, 200)
    return () => {
      ignore = true
      clearTimeout(timer)
    }
` : states ? `    searchBooks(query)
      .then(found => {
${race ? '        if (ignore) return\n' : ''}        setBooks(found)
        setStatus('ready')
      })
      .catch(() => ${race ? "{ if (!ignore) setStatus('error') }" : "setStatus('error')"})
${race ? '    return () => { ignore = true }\n' : ''}` : '    searchBooks(query).then(setBooks)\n'}  }, [query])

  return (
    <main>
      <h1>Books</h1>
      <label>Search <input value={query} onChange={e => setQuery(e.target.value)} /></label>
${states ? `      {status === 'loading' && <p>Loading…</p>}
      {status === 'error' && <p role="alert">Could not load the books.</p>}
      {status === 'ready' && books.length === 0 && <p>No books found</p>}
      {status === 'ready' && <ul>{books.map(b => <li key={b}>{b}</li>)}</ul>}
` : '      <ul>{books.map(b => <li key={b}>{b}</li>)}</ul>\n'}    </main>
  )
}
`

// ── routes ──
const routesStart = `import { BrowserRouter, Link, NavLink, Outlet, Route, Routes, useParams, useSearchParams } from 'react-router'

const RECIPES = [
  { id: 'soup', name: 'Tomato soup', minutes: 20 },
  { id: 'curry', name: 'Chickpea curry', minutes: 35 },
  { id: 'toast', name: 'Cheese toast', minutes: 5 },
]

export default function App() {
  return (
    <BrowserRouter>
      <h1>Recipes</h1>
    </BrowserRouter>
  )
}
`
const routesHead = routesStart.slice(0, routesStart.indexOf('export default'))
const routesApp = (more = '') => `export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="recipes" element={<RecipeList />} />
${more}        </Route>
      </Routes>
    </BrowserRouter>
  )
}
`
const routesLayout = `function Layout() {
  return (
    <>
      <nav>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/recipes">Recipes</NavLink>
      </nav>
      <Outlet />
    </>
  )
}

function Home() {
  return <h1>Welcome</h1>
}
`
const routes1 = `${routesHead}${routesLayout}
function RecipeList() {
  return (
    <>
      <h1>All recipes</h1>
      <ul>{RECIPES.map(r => <li key={r.id}>{r.name}</li>)}</ul>
    </>
  )
}

${routesApp()}`
const routesDetail = `
function Recipe() {
  const { recipeId } = useParams()
  const recipe = RECIPES.find(r => r.id === recipeId)
  if (!recipe) return <h1>Recipe not found</h1>
  return (
    <>
      <h1>{recipe.name}</h1>
      <p>{recipe.minutes} minutes</p>
    </>
  )
}
`
const routes2 = `${routesHead}${routesLayout}
function RecipeList() {
  return (
    <>
      <h1>All recipes</h1>
      <ul>{RECIPES.map(r => <li key={r.id}><Link to={\`/recipes/\${r.id}\`}>{r.name}</Link></li>)}</ul>
    </>
  )
}
${routesDetail}
${routesApp('          <Route path="recipes/:recipeId" element={<Recipe />} />\n')}`
const routes3 = `${routesHead}${routesLayout}
function RecipeList() {
  const [params, setParams] = useSearchParams()
  const isQuick = params.get('quick') === '1'
  const visible = isQuick ? RECIPES.filter(r => r.minutes <= 20) : RECIPES

  return (
    <>
      <h1>All recipes</h1>
      <label>
        <input type="checkbox" checked={isQuick}
          onChange={e => setParams(e.target.checked ? { quick: '1' } : {})} />{' '}
        Quick only
      </label>
      <ul>{visible.map(r => <li key={r.id}><Link to={\`/recipes/\${r.id}\`}>{r.name}</Link></li>)}</ul>
    </>
  )
}
${routesDetail}
${routesApp('          <Route path="recipes/:recipeId" element={<Recipe />} />\n')}`

const cartText = `$.one('#cart').textContent.replace(/\\s+/g, ' ')`
const slowApi = `const api = $.module('./api.js');`

export const reactMissions = [
  {
    id: 'react-cart',
    title: '11 · React cart',
    type: 'code',
    mode: 'react',
    track: 'react',
    heading: 'Mission 11 · A cart that adds up',
    blurb: 'Lists, a reducer and calculated values: the shop task that many interviews use.',
    files: { 'app.jsx': cartStart, 'index.html': STYLE },
    steps: [
      {
        title: 'Fill the shelves',
        text: 'Show every product in a <ul>: its name, its price and a button that says "Add Mug", "Add Pen" and so on.',
        hint: 'Curly braces let you run `map` over the products, right inside the list. Every item it makes needs a `key`. Which part of a product is different for each one?',
        snippet: { file: 'app.jsx', code: `// <ul>\n//   {PRODUCTS.map(p => …one <li> with a key…)}\n// </ul>\n` },
        solution: { 'app.jsx': cart1 },
        tests: [
          { id: 'react-cart-list', label: 'three products with their prices', expr: `$.all('li').length === 3 && $.all('li')[2].textContent.includes('Cap') && $.all('li')[2].textContent.includes('12')` },
          { id: 'react-cart-buttons', label: 'each one has its own "Add" button', expr: `['Add Mug', 'Add Pen', 'Add Cap'].every(n => $.button(n))` },
        ],
      },
      {
        title: 'Into the cart',
        text: 'Write cartReducer and use it with useReducer. The action { type: "added", id } puts a product in the cart. Adding it again raises the quantity. Show the cart in a second list with id="cart", with lines such as "2 × Mug".',
        hint: 'The cart is an array of objects, each with an `id` and a `quantity`. First ask if the product is already in it. If so, use `map` to give back a new object for that one item. If not, copy the old items into a new array and add one at the end.',
        snippet: { file: 'app.jsx', code: `function cartReducer(items, action) {\n  switch (action.type) {\n    case 'added':\n      // is it in the cart already?\n      return items\n    default:\n      throw new Error('Unknown action ' + action.type)\n  }\n}\n` },
        solution: { 'app.jsx': cart2 },
        tests: [
          { id: 'react-cart-add', label: 'a click puts "1 × Pen" in the cart', expr: `(async () => { await $.click('Add Pen'); return ${cartText}.includes('1 × Pen') })()` },
          { id: 'react-cart-twice', label: 'twice the same product is one line with "2 ×"', expr: `(async () => { await $.click('Add Mug'); await $.click('Add Cap'); await $.click('Add Mug'); return $.all('#cart li').length === 2 && ${cartText}.includes('2 × Mug') })()` },
        ],
      },
      {
        title: 'Changed my mind',
        text: 'Give each line in the cart a button "Remove Mug". It lowers the quantity by one. At zero the line disappears.',
        hint: 'Add an action "removed". Lower the quantity with map, then throw out everything that has reached zero with filter.',
        snippet: { file: 'app.jsx', code: `// in the reducer:\n// case 'removed':\n//   lower the quantity, then drop the items with none left\n` },
        solution: { 'app.jsx': cart3 },
        tests: [
          { id: 'react-cart-less', label: 'from 2 to 1', expr: `(async () => { await $.click('Add Mug'); await $.click('Add Mug'); await $.click('Remove Mug'); return ${cartText}.includes('1 × Mug') })()` },
          { id: 'react-cart-gone', label: 'at zero the line is gone, the others stay', expr: `(async () => { await $.click('Add Mug'); await $.click('Add Pen'); await $.click('Remove Mug'); return $.all('#cart li').length === 1 && ${cartText}.includes('Pen') })()` },
        ],
      },
      {
        title: 'Boss check: the total',
        text: 'Under the cart, show "Total: €19", without a new useState. When the cart is empty, show "Your cart is empty" instead.',
        hint: 'The total follows from the items, so calculate it on each render instead of storing it. `reduce` can add up quantity times price. Then ask how many items there are to choose between the two texts.',
        solution: { 'app.jsx': cart4 },
        tests: [
          { id: 'react-cart-empty', label: 'an empty cart says so', expr: `$.text().includes('Your cart is empty') && !$.text().includes('Total')` },
          { id: 'react-cart-total', label: '2 mugs and a pen cost €19', expr: `(async () => { await $.click('Add Mug'); await $.click('Add Mug'); await $.click('Add Pen'); return /Total: ?€19\\b/.test($.text()) && !$.text().includes('empty') })()` },
          { id: 'react-cart-derived', label: 'the total is calculated, not stored', expr: `!/useState\\(|useEffect\\(/.test($.source)` },
        ],
      },
    ],
  },
  {
    id: 'react-signup',
    title: '12 · React form',
    type: 'code',
    mode: 'react',
    track: 'react',
    heading: 'Mission 12 · A form people like',
    blurb: 'Fields, helpful errors, waiting and failing. Every company has this form.',
    files: {
      'app.jsx': signupStart,
      'api.js': `// Pretends to be the server.\nexport async function join({ email }) {\n  await new Promise(resolve => setTimeout(resolve, 300))\n  if (email === 'taken@example.com') throw new Error('This email already has an account.')\n}\n`,
      'index.html': STYLE,
    },
    steps: [
      {
        title: 'Two fields, one state',
        text: 'Add the fields "Name" and "Email" with labels, and a button "Join". Keep both values in one state object. As soon as there is a name, show "Hello, Ada!".',
        hint: 'Give each input a name. One handler can then serve both, with [e.target.name] as the property. Spread the old values, or the other field loses its text.',
        snippet: { file: 'app.jsx', code: `// const [values, setValues] = useState({ name: '', email: '' })\n//\n// function handleChange(e) {\n//   copy the old values and change the one with this name\n// }\n` },
        solution: { 'app.jsx': signup1 },
        tests: [
          { id: 'react-signup-fields', label: 'both fields keep what you type', expr: `(async () => { await $.fill('Name', 'Ada'); await $.fill('Email', 'ada@x.org'); return $.field('Name').value === 'Ada' && $.field('Email').value === 'ada@x.org' && !!$.button('Join') })()` },
          { id: 'react-signup-hello', label: 'the greeting follows the name', expr: `(async () => { const before = $.text().includes('Hello'); await $.fill('Name', 'Ada'); return !before && $.text().includes('Hello, Ada!') })()` },
        ],
      },
      {
        title: 'Say what is wrong',
        text: 'On submit, show an error under each wrong field: the name must not be empty, and the email needs the shape a@b.c. No errors before the first try. A corrected field loses its error while typing. Wrong fields have aria-invalid="true".',
        hint: 'Write validate(values) as a plain function that returns an object with messages. Remember in a state that the form was sent once, and calculate the errors on each render from then on.',
        snippet: { file: 'app.jsx', code: `function validate({ name, email }) {\n  const errors = {}\n  // errors.name = '…'  errors.email = '…'\n  return errors\n}\n` },
        solution: { 'app.jsx': signup2 },
        tests: [
          { id: 'react-signup-calm', label: 'no errors before the first try', expr: `$.all('[aria-invalid="true"]').length === 0 && $.all('input').length === 2` },
          { id: 'react-signup-errors', label: 'an empty form shows two errors', expr: `(async () => { const before = $.text().length; await $.click('Join'); return $.all('[aria-invalid="true"]').length === 2 && $.text().length > before + 10 })()` },
          { id: 'react-signup-fixed', label: 'fixing the name removes only that error', expr: `(async () => { await $.fill('Email', 'ada'); await $.click('Join'); await $.fill('Name', 'Ada'); return $.field('Name').getAttribute('aria-invalid') !== 'true' && $.field('Email').getAttribute('aria-invalid') === 'true' })()` },
        ],
      },
      {
        title: 'Boss check: the server',
        text: 'Import join from ./api.js and call it when everything is right. While waiting, the button says "Joining…" and is disabled. Then the page says "Welcome, Ada!". If join throws, show its message with role="alert" and keep what was typed. Try taken@example.com.',
        hint: 'An async handler with try and catch. One status (editing, sending, done) is easier to keep right than several true or false values. Check for errors before you call the server.',
        solution: { 'app.jsx': signup3 },
        tests: [
          { id: 'react-signup-busy', label: 'it waits, then welcomes you', expr: `(async () => { await $.fill('Name', 'Ada'); await $.fill('Email', 'ada@x.org'); await $.click('Join'); const busy = $.button('Joining').disabled; return busy && await $.sees('Welcome, Ada!') })()` },
          { id: 'react-signup-taken', label: 'an error from the server is shown, and nothing is lost', expr: `(async () => { await $.fill('Name', 'Ada'); await $.fill('Email', 'taken@example.com'); await $.click('Join'); return await $.eventually(() => $.one('[role=alert]')?.textContent.includes('already has an account')) && $.field('Email').value === 'taken@example.com' && !$.button('Join').disabled })()` },
        ],
      },
    ],
  },
  {
    id: 'react-search',
    title: '13 · React data',
    type: 'code',
    mode: 'react',
    track: 'react',
    heading: 'Mission 13 · The search that lies',
    blurb: 'Load data, survive failures, and beat the race that shows the wrong results.',
    files: {
      'app.jsx': searchStart,
      'api.js': `const BOOKS = ['React in practice', 'Reading people', 'Cooking for one', 'The art of CSS']

export const calls = []

// Pretends to be a server. Short searches take longer, "crash" fails.
export async function searchBooks(query) {
  calls.push(query)
  await new Promise(resolve => setTimeout(resolve, query.length < 3 ? 250 : 50))
  if (query === 'crash') throw new Error('The server is down')
  return BOOKS.filter(b => b.toLowerCase().includes(query.toLowerCase()))
}
`,
      'index.html': STYLE,
    },
    steps: [
      {
        title: 'Ask the server',
        text: 'Add a field with the label "Search". Load the books with searchBooks(query) in an effect, and show them in a list. An empty search gives all books.',
        hint: 'Two states: the query and the books. The effect depends on [query]. searchBooks returns a promise, so use then, or an async function inside the effect.',
        snippet: { file: 'app.jsx', code: `// useEffect(() => {\n//   searchBooks(query).then(…)\n// }, [ what does this effect use? ])\n` },
        solution: { 'app.jsx': search({}) },
        tests: [
          { id: 'react-search-all', label: 'at first there are four books', expr: `$.eventually(() => $.all('li').length === 4)` },
          { id: 'react-search-one', label: '"cook" finds one', expr: `(async () => { await $.eventually(() => $.all('li').length === 4); await $.fill('Search', 'cook'); return $.eventually(() => $.all('li').length === 1 && $.text().includes('Cooking for one')) })()` },
        ],
      },
      {
        title: 'Four states',
        text: 'Show "Loading…" while waiting, "No books found" when nothing matches, and a role="alert" when it fails. Search for "crash" to see it fail.',
        hint: 'One status with the values loading, ready and error. Set it to loading at the start of the effect. The catch of the promise sets it to error.',
        solution: { 'app.jsx': search({ states: true }) },
        tests: [
          { id: 'react-search-loading', label: '"Loading…" comes first and goes away', expr: `(async () => { const first = $.text().includes('Loading…'); return first && await $.loses('Loading…') && $.all('li').length === 4 })()` },
          { id: 'react-search-none', label: 'no match says "No books found"', expr: `(async () => { const early = $.text().includes('No books found'); await $.fill('Search', 'zebra'); return !early && $.sees('No books found') })()` },
          { id: 'react-search-error', label: 'a failure shows an alert, and the next search works', expr: `(async () => { await $.fill('Search', 'crash'); const failed = await $.eventually(() => $.one('[role=alert]')); await $.fill('Search', 'css'); return failed && await $.eventually(() => $.all('li').length === 1 && !$.one('[role=alert]')) })()` },
        ],
      },
      {
        title: 'The race',
        text: 'Search for "re" and then quickly for "react". The answer for "re" is slower, arrives last, and replaces the right result. Make sure an old answer is ignored.',
        hint: 'Let the effect return a cleanup function. It sets a variable of that run, such as ignore, to true. Each answer checks the variable before it touches any state.',
        snippet: { file: 'app.jsx', code: `// let ignore = false\n// …\n// return () => { ignore = true }\n` },
        solution: { 'app.jsx': search({ states: true, race: true }) },
        tests: [
          { id: 'react-search-race', label: 'the last search wins', expr: `(async () => { await $.fill('Search', 're'); await $.fill('Search', 'react'); await $.wait(500); return $.all('li').length === 1 && $.text().includes('React in practice') })()` },
        ],
      },
      {
        title: 'Boss check: patience',
        text: 'Typing five letters sends five requests. Wait until nobody has typed for 200 milliseconds before you ask the server.',
        hint: 'Start a timer in the effect and call searchBooks inside it. The cleanup you already have is the right place to clear the timer.',
        solution: { 'app.jsx': search({ states: true, race: true, wait: true }) },
        tests: [
          { id: 'react-search-debounce', label: 'five quick letters are one request', expr: `(async () => { ${slowApi} await $.eventually(() => $.all('li').length === 4); const before = api.calls.length; for (const t of ['r', 're', 'rea', 'reac', 'react']) $.fireEvent.change($.field('Search'), { target: { value: t } }); await $.wait(500); return api.calls.slice(before).join() === 'react' && $.all('li').length === 1 })()` },
        ],
      },
    ],
  },
  {
    id: 'react-routes',
    title: '14 · React pages',
    type: 'code',
    mode: 'react',
    track: 'react',
    heading: 'Mission 14 · One page, many addresses',
    blurb: 'Give a recipe app real addresses: a layout, detail pages and a filter you can share.',
    files: { 'app.jsx': routesStart, 'index.html': STYLE },
    steps: [
      {
        title: 'Two pages in one frame',
        text: 'Create a Layout with a <nav> (Home and Recipes, as NavLink) and an <Outlet />. The start page has the h1 "Welcome". The address /recipes has the h1 "All recipes" and lists every recipe.',
        hint: 'The route that shows the layout has no path of its own and goes around the other two. The start page is the `index` route. Look up the `end` prop too: without it, the Home link is always marked as current.',
        snippet: { file: 'app.jsx', code: `// <Routes>\n//   <Route element={<Layout />}>\n//     <Route index element={…} />\n//     <Route path="recipes" element={…} />\n//   </Route>\n// </Routes>\n` },
        solution: { 'app.jsx': routes1 },
        tests: [
          { id: 'react-routes-home', label: 'the start page says "Welcome"', expr: `$.one('h1')?.textContent === 'Welcome' && $.all('nav a').length === 2` },
          { id: 'react-routes-list', label: 'Recipes shows three recipes, and the menu stays', expr: `(async () => { await $.click($.screen.getByRole('link', { name: 'Recipes' })); return $.one('h1').textContent === 'All recipes' && $.all('li').length === 3 && $.all('nav a').length === 2 })()` },
          { id: 'react-routes-current', label: 'only the current link is marked', expr: `(async () => { await $.click($.screen.getByRole('link', { name: 'Recipes' })); return $.all('nav a[aria-current="page"]').map(a => a.textContent).join() === 'Recipes' })()` },
        ],
      },
      {
        title: 'A page for each recipe',
        text: 'Turn every name in the list into a link to /recipes/soup and so on. That page shows the name as h1 and "20 minutes". An unknown recipe says "Recipe not found".',
        hint: 'A route path with a colon has a gap that matches anything. useParams gives you its value. find returns undefined for an unknown id, so handle that before you use the recipe.',
        snippet: { file: 'app.jsx', code: `function Recipe() {\n  const { recipeId } = useParams()\n  // find the recipe, or say that it does not exist\n}\n` },
        solution: { 'app.jsx': routes2 },
        tests: [
          { id: 'react-routes-detail', label: 'a click on the curry opens its page', expr: `(async () => { await $.click($.screen.getByRole('link', { name: 'Recipes' })); await $.click($.screen.getByRole('link', { name: /curry/i })); return $.one('h1').textContent === 'Chickpea curry' && $.text().includes('35 minutes') && $.url === '/recipes/curry' })()` },
          { id: 'react-routes-unknown', label: 'your code handles an unknown recipe', expr: `/not found/i.test($.source)` },
        ],
      },
      {
        title: 'Boss check: a filter to share',
        text: 'Add a checkbox "Quick only" to the list. It shows the recipes of 20 minutes or less, and puts ?quick=1 in the address. No useState: the address is the state.',
        hint: 'useSearchParams works like useState, but keeps its value in the address. Read quick with get, and calculate both the checked state and the visible recipes from it.',
        snippet: { file: 'app.jsx', code: `// const [params, setParams] = useSearchParams()\n// const isQuick = …\n` },
        solution: { 'app.jsx': routes3 },
        tests: [
          { id: 'react-routes-filter', label: 'two recipes are quick, and the address knows it', expr: `(async () => { await $.click($.screen.getByRole('link', { name: 'Recipes' })); await $.click($.field('Quick only')); return $.all('li').length === 2 && $.url === '/recipes?quick=1' && $.field('Quick only').checked })()` },
          { id: 'react-routes-filter-off', label: 'switching it off shows all three again', expr: `(async () => { await $.click($.screen.getByRole('link', { name: 'Recipes' })); await $.click($.field('Quick only')); await $.click($.field('Quick only')); return $.all('li').length === 3 && !$.url.includes('quick=1') })()` },
          { id: 'react-routes-no-state', label: 'without useState', expr: `!/useState/.test($.source)` },
        ],
      },
    ],
  },
]
