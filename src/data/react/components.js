// React lessons: setup, JSX, props, composition, lists and styling.
export const viteSetup = {
  id: 'vite-setup',
  title: 'Setup with Vite',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'React is a library for building pages out of components: small pieces of interface that you write once and reuse. Vite is the tool around it. It runs your project while you work, updates the browser when you save, and packs everything into fast files when you publish.' },
    { t: 'code', lang: 'bash', code: `npm create vite@latest my-app -- --template react
cd my-app
npm install
npm run dev     # → http://localhost:5173` },
    { t: 'p', text: 'You need Node.js, the LTS version from nodejs.org. Check that it is there with node -v. If the create command asks questions, the defaults are fine.' },
    { t: 'h', text: 'What is in the folder' },
    { t: 'list', items: [
      'index.html: the only HTML page. It has an empty <div id="root">, and React fills it',
      'src/main.jsx: the entry point. It puts your App component into #root',
      'src/App.jsx: your first component. Most of your early work happens here',
      'src/index.css and src/App.css: ordinary CSS, brought in with an import line',
      'package.json: the scripts and the packages your project needs',
      'vite.config.js: settings for Vite, such as its React plugin',
    ]},
    { t: 'code', file: 'src/main.jsx', code: `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)`, explain: [
      "import { createRoot } — the part of React that knows how to draw in a browser",
      "document.getElementById('root') — the empty div in index.html, found with plain JavaScript",
      '.render(…) — draws your components inside it; you write this once and never call it again',
      '<StrictMode> — a helper for development that runs some of your code twice to expose bugs; it does nothing on the live site',
    ]},
    { t: 'h', text: 'The four commands' },
    { t: 'list', items: [
      'npm run dev: work on the project, with instant updates',
      'npm run lint: look for likely mistakes without running the code',
      'npm run build: create the dist/ folder, the files you publish',
      'npm run preview: open that finished build on your own machine, to check it before publishing',
    ]},
    { t: 'h', text: 'When something goes wrong' },
    { t: 'p', text: 'Look in two places: the terminal where npm run dev is running, and the browser console (F12). A mistake in your JSX covers the page with a red message that names the file and line. Read its first line, fix that, and save.' },
    { t: 'p', text: 'Install the React Developer Tools extension for your browser now. It adds a Components tab to DevTools, where you can see every component on the page with its current data. You will use it in almost every later lesson.' },
    { t: 'tip', text: 'Exercises in this track run in the editor on this page, with nothing to install. Still, keep a real Vite project open next to it. The projects need one, and so will any job.' },
  ],
  exercise: {
    task: 'Create a Vite React app, start it, and replace everything in App.jsx with your own heading and one sentence about yourself. Save and watch the browser update by itself. Then run npm run build and look inside the dist folder.',
    hint: 'Delete all the starting JSX inside App and return your own. You can delete the import lines for the logos too.',
    solution: `npm create vite@latest hello-react -- --template react
cd hello-react
npm install
npm run dev

// src/App.jsx
export default function App() {
  return (
    <main>
      <h1>I'm writing React</h1>
      <p>I am Ada, and this is my first component.</p>
    </main>
  )
}`,
  },
}

export const jsxComponents = {
  id: 'jsx-components',
  title: 'JSX & components',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'JSX looks like HTML inside JavaScript. A component is a function that returns JSX. Give it a name with a capital letter and you can use it like a tag.' },
    { t: 'code', file: 'App.jsx', code: `function Badge() {
  return <span className="badge">beginner</span>
}

export default function App() {
  const name = 'Ada'
  const lessons = 12
  return (
    <main>
      <h1>Welcome, {name}</h1>
      <p>{lessons * 25} XP earned</p>
      <Badge />
    </main>
  )
}`, explain: [
      'function Badge() — a component is a plain function that returns JSX',
      'className="badge" — the JSX version of class=, because class already means something in JavaScript',
      'export default function App() — the main component this file offers to others',
      "const name = 'Ada' — normal JavaScript goes above the return; work out anything you need here",
      '{name} — curly braces switch back to JavaScript and drop in a value',
      '{lessons * 25} — any expression works inside the braces, not only variables',
      '<Badge /> — a capital letter means your component; React puts in whatever Badge returns',
    ]},
    { t: 'h', text: 'The rules that differ from HTML' },
    { t: 'list', items: [
      'Return one root element. If you do not want an extra div, use a fragment: <>…</>',
      'Close every tag, also the empty ones: <img />, <br />, <input />',
      'Write className for class and htmlFor for the for of a label',
      'Names with several words use camelCase: onClick, tabIndex, autoComplete. Names starting with aria- and data- stay as they are',
      'style takes an object, not text: style={{ fontSize: 20 }}',
      'Comments inside JSX look like {/* this */}',
    ]},
    { t: 'h', text: 'What can go in curly braces' },
    { t: 'p', text: 'Anything that produces a value: a variable, a calculation, a function call, a ternary, or more JSX. Statements such as if and for do not produce a value, so they go above the return.' },
    { t: 'code', lang: 'jsx', code: `function Greeting() {
  const hour = new Date().getHours()
  let message = 'Good evening'
  if (hour < 12) message = 'Good morning'
  else if (hour < 18) message = 'Good afternoon'

  return <p>{message}. It is {hour >= 12 ? 'after' : 'before'} noon.</p>
}` },
    { t: 'p', text: 'React shows text and numbers. For true, false, null and undefined it shows nothing. For an object it throws "Objects are not valid as a React child", which nearly always means you forgot a dot: {user} where you wanted {user.name}.' },
    { t: 'h', text: 'What JSX really is' },
    { t: 'p', text: 'Browsers do not understand JSX. Vite turns each tag into a function call that returns a small object describing the element. React compares the new description with the last one and changes only what differs on the page. That is why you can describe the whole screen every time, without it being slow.' },
    { t: 'p', text: 'It also makes text safe. A name such as <b>Ada</b> from a visitor appears as those exact characters, not as bold text, so nobody can slip a script into your page this way.' },
    { t: 'h', text: 'When to make a new component' },
    { t: 'list', items: [
      'The same markup appears twice',
      'A part has its own name in your head: "the search bar", "the price tag"',
      'A function has grown past what fits on your screen',
    ]},
    { t: 'tip', text: 'Never write a component inside another component. It would be created again on every update and lose what it remembers. Put them next to each other in the file.' },
  ],
  exercise: {
    task: 'Build a small profile page. Write a component called SkillList that returns a ul with at least three li elements. In App, show your name in an h1 using a variable, a paragraph that calculates how many hours you study per week (days times hours), and SkillList.',
    hint: 'Inside App, make const name, const days and const hours above the return. Then use {name} and {days * hours} in the JSX, and <SkillList /> as a tag.',
    file: 'app.jsx',
    starter: `// Write SkillList here

export default function App() {
  const name = 'Ada'
  const days = 5
  const hours = 2

  return (
    <main>
      <h1>My name</h1>
    </main>
  )
}`,
    tests: [
      { id: 'jsx-components-1', label: 'the h1 shows the value of the name variable', expr: `$.one('h1').textContent.includes($.source.match(/name = ['"\`](.+?)['"\`]/)[1])` },
      { id: 'jsx-components-2', label: 'a paragraph shows days times hours', expr: `$.all('p').some(p => p.textContent.includes(String($.source.match(/days = (\\d+)/)[1] * $.source.match(/hours = (\\d+)/)[1]))) && /days\\s*\\*\\s*hours|hours\\s*\\*\\s*days/.test($.source)` },
      { id: 'jsx-components-3', label: 'the list has at least three items', expr: `$.all('ul li').length >= 3` },
      { id: 'jsx-components-4', label: 'the list comes from a SkillList component', expr: `/<SkillList\\s*\\/>/.test($.source)` },
    ],
    solution: `function SkillList() {
  return (
    <ul>
      <li>HTML</li>
      <li>CSS</li>
      <li>JavaScript</li>
    </ul>
  )
}

export default function App() {
  const name = 'Ada'
  const days = 5
  const hours = 2

  return (
    <main>
      <h1>{name}</h1>
      <p>I study {days * hours} hours per week.</p>
      <SkillList />
    </main>
  )
}`,
  },
}

export const props = {
  id: 'props',
  title: 'Props: configuring components',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'A component that always shows the same thing is not very reusable. Props are its settings. You pass them like attributes, and the component receives them as one object.' },
    { t: 'code', lang: 'jsx', code: `function ProfileCard({ name, role, isOnline = false }) {
  return (
    <article className="card">
      <h2>{name}</h2>
      <p>{role}</p>
      {isOnline && <p>Online now</p>}
    </article>
  )
}

export default function App() {
  return (
    <>
      <ProfileCard name="Ada" role="Frontend learner" isOnline />
      <ProfileCard name="Sam" role="Designer" />
    </>
  )
}`, explain: [
      '{ name, role, isOnline = false } — takes the props object apart, with a default for one that may be missing',
      '<ProfileCard name="Ada" … /> — each attribute becomes one prop',
      'isOnline — a prop with no value means true, like disabled on a button in HTML',
      '{isOnline && <p>…</p>} — shows the paragraph only when isOnline is true',
    ]},
    { t: 'h', text: 'Passing things that are not text' },
    { t: 'p', text: 'Text goes in quotes. Everything else goes in curly braces: numbers, arrays, objects, functions, even other JSX.' },
    { t: 'code', lang: 'jsx', code: `<Product
  name="Mug"
  price={8}
  tags={['kitchen', 'gift']}
  size={{ width: 10, height: 12 }}
  onBuy={() => console.log('sold')}
/>` },
    { t: 'p', text: 'price="8" would pass the text "8", and "8" + 2 is "82". If a number behaves strangely, check for quotes first. The double braces in size={{ … }} are nothing special: the outer pair switches to JavaScript and the inner pair is an object.' },
    { t: 'h', text: 'Props go one way' },
    { t: 'p', text: 'Data flows from parent to child. The child reads its props and never changes them. If the child needs to tell the parent something, the parent passes a function and the child calls it.' },
    { t: 'code', lang: 'jsx', code: `function DeleteButton({ onDelete }) {
  return <button onClick={onDelete}>Delete</button>
}

<DeleteButton onDelete={() => removeOrder(order.id)} />` },
    { t: 'p', text: 'By convention such props start with "on": onDelete, onSelect, onClose. The button does not know what deleting means. That is what makes it reusable.' },
    { t: 'h', text: 'Spreading props' },
    { t: 'p', text: 'When an object already has the right names, spread it. You can also collect the remaining props with rest and pass them on, which is how most shared buttons and inputs are built.' },
    { t: 'code', lang: 'jsx', code: `<ProfileCard {...person} />   // the same as name={person.name} role={person.role} …

function Button({ variant = 'primary', ...rest }) {
  return <button className={\`btn btn-\${variant}\`} {...rest} />
}

<Button variant="danger" type="button" disabled>Delete</Button>`, explain: [
      '{...person} — every property of the object becomes a prop',
      '{ variant, ...rest } — takes variant out and keeps all the others together',
      '<button … {...rest} /> — type, disabled and the text inside all reach the real button',
    ]},
    { t: 'tip', text: 'If a component needs more than about seven props, it is probably two components. Or some of the props belong together in one object.' },
  ],
  exercise: {
    task: 'Write PriceTag with the props label, price, currency (default "€") and onSale (default false). It shows the label in an h3 and the price as €8.00 in a p. When onSale is true, it takes 20% off the price and also shows the word "Sale". Then use it in App for a mug (8, on sale) and a pen (3).',
    hint: 'toFixed(2) gives a number two decimals. Work out the final price in a variable above the return: const final = onSale ? price * 0.8 : price.',
    file: 'app.jsx',
    starter: `export function PriceTag() {
  return (
    <article>
      <h3>Product</h3>
      <p>€0.00</p>
    </article>
  )
}

export default function App() {
  return (
    <main>
      <PriceTag />
    </main>
  )
}`,
    tests: [
      { id: 'props-1', label: 'App shows a mug for €6.40 and a pen for €3.00', expr: `/mug/i.test($.text()) && $.text().includes('€6.40') && /pen/i.test($.text()) && $.text().includes('€3.00')` },
      { id: 'props-2', label: 'only the mug says "Sale"', expr: `$.all('article').filter(a => a.textContent.includes('Sale')).length === 1` },
      { id: 'props-3', label: 'another currency works', expr: `(() => { const r = $.render($.h($.exports.PriceTag, { label: 'Hat', price: 20, currency: '$' })); return r.container.textContent.includes('$20.00') && !r.container.textContent.includes('€') })()` },
      { id: 'props-4', label: 'without onSale there is no discount', expr: `(() => { const r = $.render($.h($.exports.PriceTag, { label: 'Hat', price: 10 })); return r.container.textContent.includes('€10.00') && !r.container.textContent.includes('Sale') })()` },
    ],
    solution: `export function PriceTag({ label, price, currency = '€', onSale = false }) {
  const final = onSale ? price * 0.8 : price
  return (
    <article>
      <h3>{label}</h3>
      <p>{currency}{final.toFixed(2)}</p>
      {onSale && <strong>Sale</strong>}
    </article>
  )
}

export default function App() {
  return (
    <main>
      <PriceTag label="Mug" price={8} onSale />
      <PriceTag label="Pen" price={3} />
    </main>
  )
}`,
  },
}

export const childrenComposition = {
  id: 'children-composition',
  title: 'Children & composition',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'Some components are frames. A card, a dialog or a page layout decides how things look around the edge, but not what is inside. For that, React has a special prop called children: everything you write between the opening and closing tag.' },
    { t: 'code', lang: 'jsx', code: `function Card({ title, children }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

<Card title="Your order">
  <p>2 mugs, 1 pen</p>
  <button>Pay now</button>
</Card>`, explain: [
      '{ title, children } — children arrives with the other props, without you passing it by name',
      '{children} — the place where the content goes',
      '<p>… <button>… — both elements together become children',
    ]},
    { t: 'h', text: 'More than one gap' },
    { t: 'p', text: 'When a frame has several places to fill, pass JSX through ordinary props. People call these slots.' },
    { t: 'code', lang: 'jsx', code: `function PageLayout({ sidebar, actions, children }) {
  return (
    <div className="layout">
      <aside>{sidebar}</aside>
      <main>
        <header>{actions}</header>
        {children}
      </main>
    </div>
  )
}

<PageLayout
  sidebar={<Filters />}
  actions={<button>New order</button>}
>
  <OrderTable />
</PageLayout>` },
    { t: 'h', text: 'Composition instead of settings' },
    { t: 'p', text: 'Imagine a dialog that starts with title and text. Then someone needs an icon, then a second button, then a form inside it. With a prop for each wish, you end up with showIcon, secondButtonText and renderFormInstead. With children, the dialog never changes. Whoever uses it puts in what they need.' },
    { t: 'code', lang: 'jsx', code: `// hard to grow
<Dialog title="Delete?" text="…" showIcon icon="warning" button1="Yes" button2="No" />

// easy to grow
<Dialog title="Delete?">
  <WarningIcon />
  <p>This cannot be undone.</p>
  <DialogButtons>
    <button>Keep it</button>
    <button>Delete</button>
  </DialogButtons>
</Dialog>` },
    { t: 'h', text: 'It also shortens the way for props' },
    { t: 'p', text: 'Suppose App has the user, and only Avatar needs it, three levels down. Passing user through Page and Header, which do not use it, is called prop drilling. Often you can build the piece at the top and hand it down whole.' },
    { t: 'code', lang: 'jsx', code: `<Page header={<Header right={<Avatar user={user} />} />}>…</Page>` },
    { t: 'p', text: 'Now Page and Header do not know that a user exists. Try this before you reach for the bigger tools in later lessons.' },
    { t: 'tip', text: 'Specialise by wrapping. A DeleteDialog that returns a filled-in <Dialog> is clearer than a Dialog with type="delete".' },
  ],
  exercise: {
    task: 'Write Alert({ title, actions, children }). It returns a section with role="alert" that has the title in an h2, then the children, then the actions inside a footer. If there are no actions, there is no footer. Then use it twice in App: one alert with a "Try again" button as its action, and one without actions.',
    hint: 'actions is a prop that holds JSX: actions={<button>Try again</button>}. Use {actions && <footer>{actions}</footer>} to leave the footer out.',
    file: 'app.jsx',
    starter: `function Alert({ title }) {
  return <section>{title}</section>
}

export default function App() {
  return (
    <main>
      <Alert title="Could not save">
        <p>The server did not answer.</p>
      </Alert>
    </main>
  )
}`,
    tests: [
      { id: 'children-composition-1', label: 'there are two alerts, each with a title in an h2', expr: `$.all('[role=alert]').length === 2 && $.all('[role=alert] h2').every(h => h.textContent.trim())` },
      { id: 'children-composition-2', label: 'the children are shown inside the alert', expr: `$.all('[role=alert]').every(a => [...a.children].some(c => !['H2', 'FOOTER'].includes(c.tagName)))` },
      { id: 'children-composition-3', label: 'one alert has a footer with a "Try again" button', expr: `$.all('[role=alert] footer').length === 1 && !!$.one('footer').contains($.button('Try again'))` },
    ],
    solution: `function Alert({ title, actions, children }) {
  return (
    <section role="alert">
      <h2>{title}</h2>
      {children}
      {actions && <footer>{actions}</footer>}
    </section>
  )
}

export default function App() {
  return (
    <main>
      <Alert title="Could not save" actions={<button>Try again</button>}>
        <p>The server did not answer.</p>
      </Alert>
      <Alert title="Your trial ends tomorrow">
        <p>Nothing is charged unless you choose a plan.</p>
      </Alert>
    </main>
  )
}`,
  },
}

export const listsKeys = {
  id: 'lists-keys',
  title: 'Lists & keys',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Most screens are lists: orders, messages, search results. In React you turn an array of data into an array of JSX with map.' },
    { t: 'code', lang: 'jsx', code: `const people = [
  { id: 'a1', name: 'Ada', role: 'Engineer' },
  { id: 'b2', name: 'Sam', role: 'Designer' },
]

function Team() {
  return (
    <ul>
      {people.map(person => (
        <li key={person.id}>
          {person.name}, {person.role}
        </li>
      ))}
    </ul>
  )
}`, explain: [
      'people.map(person => (…)) — one piece of JSX for each item in the array',
      'key={person.id} — a name tag that tells React which item this is',
      '=> ( … ) — round brackets return the JSX; with curly braces you would have to write return',
    ]},
    { t: 'h', text: 'What the key is for' },
    { t: 'p', text: 'When the list changes, React compares old and new. Without a key it can only compare by position: first with first, second with second. Remove the first item, and every row seems to have changed. With a key, React knows that Sam is still Sam and only Ada has gone.' },
    { t: 'p', text: 'This matters most when rows remember something, such as text typed into an input or an open menu. With the wrong key, that memory jumps to a different row.' },
    { t: 'list', items: [
      'Use an id from your data. It must be unique within this list and stay the same over time',
      'Do not use the array index if the list can be sorted, filtered, or have items added or removed. The index belongs to the position, not to the item',
      'Never use Math.random(). Every row would be new on every update',
      'The key goes on the outermost element inside map, also when that is your own component',
      'If items have no id, give them one when you create them: crypto.randomUUID()',
    ]},
    { t: 'h', text: 'Filter and sort before you map' },
    { t: 'code', lang: 'jsx', code: `function OpenOrders({ orders }) {
  const open = orders
    .filter(order => !order.paid)
    .toSorted((a, b) => b.total - a.total)

  if (open.length === 0) return <p>Everything is paid.</p>

  return (
    <ul>
      {open.map(order => (
        <OrderRow key={order.id} order={order} />
      ))}
    </ul>
  )
}`, explain: [
      '.filter(…).toSorted(…) — prepares the data in plain JavaScript, above the JSX',
      'if (open.length === 0) return … — an empty list deserves a sentence, not a blank space',
      '<OrderRow key={order.id} … /> — the key is on OrderRow, because that is what map returns',
    ]},
    { t: 'p', text: 'Use toSorted and not sort. sort would reorder the array your parent owns, and props must not be changed.' },
    { t: 'h', text: 'Lists inside lists' },
    { t: 'p', text: 'For groups, map over the groups and map again inside. Each level needs its own keys. When you need to return two elements per item without a wrapper, use Fragment, because the short form <> cannot take a key.' },
    { t: 'code', lang: 'jsx', code: `import { Fragment } from 'react'

<dl>
  {terms.map(t => (
    <Fragment key={t.word}>
      <dt>{t.word}</dt>
      <dd>{t.meaning}</dd>
    </Fragment>
  ))}
</dl>` },
    { t: 'tip', text: 'The console warning "Each child in a list should have a unique key prop" is worth fixing right away. The bug behind it only shows up later, when someone sorts the list.' },
  ],
  exercise: {
    task: 'Show the menu grouped by category. For each category, show an h2 with its name and a ul with its dishes, cheapest first, as "Soup, €5". Leave out dishes that are sold out. Every list needs good keys, and the console must stay free of key warnings.',
    hint: 'Object.groupBy(dishes, d => d.category) gives an object. Object.entries turns it into pairs you can map over: ([category, dishes]) => …',
    file: 'app.jsx',
    starter: `const dishes = [
  { id: 1, name: 'Soup', category: 'Starters', price: 5, soldOut: false },
  { id: 2, name: 'Pasta', category: 'Mains', price: 12, soldOut: false },
  { id: 3, name: 'Olives', category: 'Starters', price: 3, soldOut: false },
  { id: 4, name: 'Steak', category: 'Mains', price: 19, soldOut: true },
  { id: 5, name: 'Curry', category: 'Mains', price: 11, soldOut: false },
]

export default function Menu() {
  return (
    <main>
      <ul>
        {dishes.map(dish => <li>{dish.name}</li>)}
      </ul>
    </main>
  )
}`,
    tests: [
      { id: 'lists-keys-1', label: 'there are two categories, each with its own h2 and list', expr: `$.all('h2').map(h => h.textContent).sort().join() === 'Mains,Starters' && $.all('ul').length === 2` },
      { id: 'lists-keys-2', label: 'the dishes are sorted by price', expr: `$.all('li').map(l => l.textContent.replace(/\\s+/g, ' ').trim()).sort().join('|') === 'Curry, €11|Olives, €3|Pasta, €12|Soup, €5' && $.text().indexOf('Olives') < $.text().indexOf('Soup') && $.text().indexOf('Curry') < $.text().indexOf('Pasta')` },
      { id: 'lists-keys-3', label: 'sold out dishes are left out', expr: `$.text().includes('Soup') && !$.text().includes('Steak')` },
      { id: 'lists-keys-4', label: 'no key warnings in the console', expr: `!$.logs.some(l => l.includes('unique "key"')) && !/key=\\{(i|index|idx)\\}/.test($.source)` },
    ],
    solution: `const dishes = [
  { id: 1, name: 'Soup', category: 'Starters', price: 5, soldOut: false },
  { id: 2, name: 'Pasta', category: 'Mains', price: 12, soldOut: false },
  { id: 3, name: 'Olives', category: 'Starters', price: 3, soldOut: false },
  { id: 4, name: 'Steak', category: 'Mains', price: 19, soldOut: true },
  { id: 5, name: 'Curry', category: 'Mains', price: 11, soldOut: false },
]

export default function Menu() {
  const available = dishes
    .filter(dish => !dish.soldOut)
    .toSorted((a, b) => a.price - b.price)
  const groups = Object.entries(Object.groupBy(available, dish => dish.category))

  return (
    <main>
      {groups.map(([category, items]) => (
        <section key={category}>
          <h2>{category}</h2>
          <ul>
            {items.map(dish => <li key={dish.id}>{dish.name}, €{dish.price}</li>)}
          </ul>
        </section>
      ))}
    </main>
  )
}`,
  },
}

export const stylingComponents = {
  id: 'styling-components',
  title: 'Styling components',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'All the CSS you know still works. What changes is where it lives and how you switch it on and off. There are three common ways, and teams usually pick one.' },
    { t: 'h', text: '1. A normal CSS file' },
    { t: 'code', lang: 'jsx', code: `import './Card.css'

function Card({ children }) {
  return <div className="card">{children}</div>
}` },
    { t: 'p', text: 'Simple, but every class name is shared by the whole site. Two people who both write .title will change each other\'s pages. Good for resets, fonts and variables.' },
    { t: 'h', text: '2. CSS Modules' },
    { t: 'p', text: 'Name the file with .module.css and Vite makes every class in it unique. You import the names as an object. Nothing to install.' },
    { t: 'code', file: 'Card.module.css', code: `.card { padding: 1rem; border: 1px solid var(--line); border-radius: 12px; }
.featured { border-color: var(--accent); }
.title { font-size: 1.25rem; }` },
    { t: 'code', file: 'Card.jsx', code: `import styles from './Card.module.css'

export default function Card({ title, isFeatured, children }) {
  return (
    <section className={isFeatured ? \`\${styles.card} \${styles.featured}\` : styles.card}>
      <h2 className={styles.title}>{title}</h2>
      {children}
    </section>
  )
}`, explain: [
      "import styles from … — an object with one entry per class, such as { card: '_card_x7f2a' }",
      'styles.card — the unique name, so another file can also have a .card',
      '`${styles.card} ${styles.featured}` — two classes are joined with a space',
    ]},
    { t: 'h', text: '3. Tailwind' },
    { t: 'p', text: 'Small ready-made classes written directly in the JSX. It is very common in React projects, because the component already is the reusable unit. The next track is about it.' },
    { t: 'h', text: 'Classes that depend on data' },
    { t: 'p', text: 'With more than one condition, ternaries inside a template become hard to read. Build a list and drop what does not apply. The small package clsx does the same thing.' },
    { t: 'code', lang: 'jsx', code: `const className = [
  'btn',
  isPrimary && 'btn-primary',
  isLoading && 'btn-loading',
].filter(Boolean).join(' ')` },
    { t: 'p', text: 'Often you do not need a class at all. Style the state that is already in the HTML, and it can never disagree with what a screen reader announces.' },
    { t: 'code', lang: 'css', code: `.tab[aria-selected="true"] { border-bottom: 2px solid var(--accent); }
.btn:disabled { opacity: 0.5; }
.input[aria-invalid="true"] { border-color: crimson; }` },
    { t: 'h', text: 'The style prop' },
    { t: 'p', text: 'Use style for values that only exist while the page runs, such as the width of a progress bar. It cannot do hover, focus or media queries. You can also use it to hand a value to your CSS through a variable.' },
    { t: 'code', lang: 'jsx', code: `<div className={styles.bar} style={{ width: \`\${percent}%\` }} />
<div className={styles.avatar} style={{ '--hue': user.hue }} />` },
    { t: 'tip', text: 'A component should not set its own outside margin. Let the parent decide the space between things with gap, and the component fits everywhere.' },
  ],
  exercise: {
    task: 'Write StatusBadge({ status }). It returns a span with the class "badge" and one more class: "badge-ok" for active, "badge-warn" for late, and "badge-off" for anything else. Then write ProgressBar({ value, max }): a div with role="progressbar", aria-valuenow set to the rounded percentage and a child div whose width is that percentage. It never goes above 100%.',
    hint: 'An object works well as a lookup table: const CLASSES = { active: "badge-ok", late: "badge-warn" }, then CLASSES[status] ?? "badge-off". Math.min(100, …) sets the upper limit.',
    file: 'app.jsx',
    html: `<div id="root"></div>
<style>
  body { font-family: system-ui; padding: 16px; }
  .badge { padding: 4px 10px; border-radius: 99px; margin-right: 8px; }
  .badge-ok { background: #d7f5dd; }
  .badge-warn { background: #ffe9c2; }
  .badge-off { background: #e6e6e6; }
  [role=progressbar] { margin-top: 16px; height: 12px; background: #e6e6e6; border-radius: 6px; overflow: hidden; }
  [role=progressbar] > div { height: 100%; background: #2f7d4f; }
</style>`,
    starter: `export function StatusBadge({ status }) {
  return <span>{status}</span>
}

export function ProgressBar({ value, max }) {
  return <div />
}

export default function App() {
  return (
    <main>
      <StatusBadge status="active" />
      <StatusBadge status="late" />
      <StatusBadge status="paused" />
      <ProgressBar value={3} max={8} />
    </main>
  )
}`,
    tests: [
      { id: 'styling-components-1', label: 'each status gets the right two classes', expr: `$.all('span.badge').map(s => [...s.classList].find(c => c !== 'badge')).join() === 'badge-ok,badge-warn,badge-off'` },
      { id: 'styling-components-2', label: '3 of 8 is announced and drawn as 38%', expr: `$.one('[role=progressbar]').getAttribute('aria-valuenow') === '38' && $.one('[role=progressbar] > div').style.width === '38%'` },
      { id: 'styling-components-3', label: '12 of 8 stops at 100%', expr: `(() => { const r = $.render($.h($.exports.ProgressBar, { value: 12, max: 8 })); return r.getByRole('progressbar').getAttribute('aria-valuenow') === '100' && r.getByRole('progressbar').firstChild.style.width === '100%' })()` },
    ],
    solution: `const CLASSES = { active: 'badge-ok', late: 'badge-warn' }

export function StatusBadge({ status }) {
  return <span className={\`badge \${CLASSES[status] ?? 'badge-off'}\`}>{status}</span>
}

export function ProgressBar({ value, max }) {
  const percent = Math.min(100, Math.round((value / max) * 100))
  return (
    <div role="progressbar" aria-valuenow={percent} aria-label="Progress">
      <div style={{ width: \`\${percent}%\` }} />
    </div>
  )
}

export default function App() {
  return (
    <main>
      <StatusBadge status="active" />
      <StatusBadge status="late" />
      <StatusBadge status="paused" />
      <ProgressBar value={3} max={8} />
    </main>
  )
}`,
  },
}
