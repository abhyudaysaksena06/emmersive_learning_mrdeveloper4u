// React lessons: deploying, Next.js and interviews.
export const envDeploy = {
  id: 'env-deploy',
  title: 'Settings, building & going live',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'A project on your laptop does not exist for anyone else. Going live takes ten minutes and changes everything: you can put it in an application, and you find the bugs that only real visitors find.' },
    { t: 'h', text: 'Settings that differ per place' },
    { t: 'p', text: 'Your laptop talks to a test server, the live site to the real one. Such values go into environment variables, not into the code. Vite reads them from files.' },
    { t: 'code', lang: 'bash', code: `# .env.development, used by npm run dev
VITE_API_URL=http://localhost:3000

# .env.production, used by npm run build
VITE_API_URL=https://api.example.com` },
    { t: 'code', file: 'src/lib/api.js', code: `const API_URL = import.meta.env.VITE_API_URL
if (!API_URL) throw new Error('VITE_API_URL is missing. See the README.')

export async function getJson(path) {
  const res = await fetch(\`\${API_URL}\${path}\`)
  if (!res.ok) throw new Error(\`\${path} answered \${res.status}\`)
  return res.json()
}`, explain: [
      'import.meta.env — where Vite puts the values while building',
      'VITE_ — only names that start like this reach your code; it protects you from publishing something by accident',
      'throw new Error(…) — better a clear message at the start than a request to "undefined/orders"',
    ]},
    { t: 'p', text: 'These values are not secret. They end up in the JavaScript that everyone downloads. A public key that is made for browsers is fine. A password, or a key that costs money, must stay on a server. Values for your machine alone go into .env.local, which Git ignores in a Vite project.' },
    { t: 'h', text: 'Build it and look at it' },
    { t: 'code', lang: 'bash', code: `npm run build      # creates dist/
npm run preview    # serves dist/ on your machine` },
    { t: 'p', text: 'Always click through the preview once. Some things break only in the finished version: a file name with the wrong capital letter, a missing variable, an image path that starts from the wrong place.' },
    { t: 'h', text: 'Publishing' },
    { t: 'list', items: [
      'Push the project to GitHub',
      'On Vercel, Netlify or Cloudflare Pages choose "Import project" and select the repository. They recognise Vite by themselves',
      'Enter your environment variables in the project settings there',
      'From now on every push to main updates the site, and every pull request gets its own preview link. Send that link to the person who reviews it',
    ]},
    { t: 'h', text: 'The 404 after a reload' },
    { t: 'p', text: 'Your app works, you open /orders/7, press reload, and get a 404. The server looks for a file with that name, and there is none, because React Router only works once the app is running. Tell the server to answer every address with index.html.' },
    { t: 'code', file: 'vercel.json', code: `{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}` },
    { t: 'p', text: 'On Netlify it is a file public/_redirects with the line /* /index.html 200.' },
    { t: 'h', text: 'Checks before every merge' },
    { t: 'code', file: '.github/workflows/ci.yml', code: `name: CI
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
      - run: npm run build` },
    { t: 'h', text: 'After it is live' },
    { t: 'p', text: 'Open it on your phone. Open it in a private window, where you are signed out. And add an error tracker such as Sentry before other people use it, because users do not report errors. They leave.' },
    { t: 'tip', text: 'Go live on the first day of a project, with nothing but a heading. After that each step is small, and there is no big scary launch at the end.' },
  ],
  exercise: {
    task: 'Publish one of your React projects, for example the to-do app with two routes. It needs: a public repository, a live link, a value from a VITE_ variable that is visible on the page (such as the version), addresses that survive a reload, and a green check on a pull request. Then open the link on your phone and send it to one person.',
    hint: 'Work in this order: push to GitHub, import it at Vercel or Netlify, add the variable in the settings there, add the rewrite, then the workflow file in a pull request.',
    solution: `# 1. repository
git init -b main
git add .
git commit -m "To-do app"
git remote add origin https://github.com/YOUR-NAME/todo-app.git
git push -u origin main

# 2. src/components/Footer.jsx
export function Footer() {
  return <footer>Version {import.meta.env.VITE_VERSION}</footer>
}

# 3. .env.development
VITE_VERSION=dev

# 4. vercel.com → Add New → Project → Import
#    Settings → Environment Variables → VITE_VERSION = 1.0

# 5. vercel.json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}

# 6. the workflow, on its own branch
git switch -c add-checks
#    create .github/workflows/ci.yml from the lesson
git add .
git commit -m "Run lint, tests and build on every pull request"
git push -u origin add-checks
#    open the pull request, wait for the green check, merge`,
  },
}

export const nextjsIntro = {
  id: 'nextjs-intro',
  title: 'Next.js & server components',
  minutes: 22,
  blocks: [
    { t: 'p', text: 'With Vite, the visitor first gets an empty page, then your JavaScript, and then your JavaScript asks for the data. For an app behind a login that is fine. For a shop or a blog it is slow, and search engines and link previews see little. Next.js is the most widely used framework that lets React also run on the server. Many job ads name it together with React.' },
    { t: 'code', lang: 'bash', code: `npx create-next-app@latest my-shop
cd my-shop
npm run dev      # → http://localhost:3000` },
    { t: 'h', text: 'Folders are addresses' },
    { t: 'code', lang: 'text', code: `app/
  layout.tsx               the frame around every page
  page.tsx                 /
  products/
    page.tsx               /products
    loading.tsx            shown while this page waits
    error.tsx              shown when it fails
    [id]/
      page.tsx             /products/7` },
    { t: 'p', text: 'You know all these ideas: a layout with children, a Suspense fallback, an error boundary, a gap in the address. Next.js only gives them fixed file names.' },
    { t: 'h', text: 'Server components' },
    { t: 'code', file: 'app/products/[id]/page.tsx', code: `import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { AddToCart } from './AddToCart'

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await db.product.find(id)
  if (!product) notFound()

  return (
    <main>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <AddToCart productId={product.id} />
    </main>
  )
}`, explain: [
      'async function ProductPage — a component that may wait, because it runs on the server',
      'await params — the gaps from the address arrive as a promise',
      'await db.product.find(id) — straight to the database: no fetch, no useEffect, no loading state',
      'notFound() — shows the 404 page',
      '<AddToCart /> — the one part that needs the browser',
    ]},
    { t: 'p', text: 'The code of a server component never reaches the browser. That makes the page light, and secrets are safe there. In exchange it cannot use state, effects or onClick, because it no longer exists when someone clicks.' },
    { t: 'h', text: 'Client components' },
    { t: 'code', file: 'app/products/[id]/AddToCart.tsx', code: `'use client'

import { useState } from 'react'
import { addToCart } from '../actions'

export function AddToCart({ productId }: { productId: string }) {
  const [quantity, setQuantity] = useState(1)
  return (
    <form action={() => addToCart(productId, quantity)}>
      <input type="number" min={1} value={quantity} aria-label="Quantity"
        onChange={e => setQuantity(Number(e.target.value))} />
      <button>Add to cart</button>
    </form>
  )
}`, explain: [
      "'use client' — the first line of the file: from here on it is the React you know",
      'the name is a little misleading — it is also drawn once on the server, and then brought to life in the browser. That second step is called hydration',
    ]},
    { t: 'p', text: 'Keep the client part small and low in the tree. The page is on the server, the button is in the browser. What you pass from one to the other must be simple data, not functions.' },
    { t: 'h', text: 'Changing data: server functions' },
    { t: 'code', file: 'app/products/actions.ts', code: `'use server'

import { refresh } from 'next/cache'

export async function addToCart(productId: string, quantity: number) {
  const user = await requireUser()
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error('Invalid quantity')
  await db.cart.add(user.id, productId, quantity)
  refresh()
}`, explain: [
      "'use server' — these functions run on the server, but the browser can call them",
      'requireUser() and the check of quantity — each one is a public address that anyone can call with anything, so always check who and what',
      'refresh() — the page on screen gets the new data',
    ]},
    { t: 'h', text: 'Vite or Next.js?' },
    { t: 'list', items: [
      'Dashboard, editor, internal tool, everything behind a login: Vite is simpler, and any server can host it',
      'Shop, blog, marketing, anything people find with a search engine: Next.js, or React Router in framework mode',
      'You also need a small backend: Next.js brings one along',
      'Caching in Next.js has its own rules and has changed between versions. Read the documentation of the version your project uses',
    ]},
    { t: 'tip', text: 'Learn it after you have finished a project with Vite, not before. Most confusion about Next.js is confusion about which part is React.' },
  ],
  exercise: {
    task: 'Build a small recipe site with Next.js: a list at "/", a page for each recipe at "/recipes/[id]", a title for each page, a proper 404 for unknown recipes, and one client component: a button that switches the ingredients between 2 and 4 people. Then switch off JavaScript in the browser and reload. What still works, and why?',
    hint: 'Keep the recipes in lib/recipes.ts. The page is async and awaits params. Only the ingredients need "use client".',
    solution: `// ──── lib/recipes.ts ────
export type Recipe = {
  id: string
  name: string
  ingredients: { name: string; gramsPerPerson: number }[]
}

const recipes: Recipe[] = [
  { id: 'pasta', name: 'Pasta', ingredients: [{ name: 'Spaghetti', gramsPerPerson: 100 }, { name: 'Tomatoes', gramsPerPerson: 150 }] },
  { id: 'rice', name: 'Fried rice', ingredients: [{ name: 'Rice', gramsPerPerson: 80 }, { name: 'Peas', gramsPerPerson: 50 }] },
]

export async function getRecipes() {
  return recipes
}
export async function getRecipe(id: string) {
  return recipes.find(r => r.id === id)
}

// ──── app/page.tsx ────
import Link from 'next/link'
import { getRecipes } from '@/lib/recipes'

export default async function Home() {
  const recipes = await getRecipes()
  return (
    <main>
      <h1>Recipes</h1>
      <ul>
        {recipes.map(r => <li key={r.id}><Link href={\`/recipes/\${r.id}\`}>{r.name}</Link></li>)}
      </ul>
    </main>
  )
}

// ──── app/recipes/[id]/page.tsx ────
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getRecipe } from '@/lib/recipes'
import { Ingredients } from './Ingredients'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const recipe = await getRecipe((await params).id)
  return { title: recipe?.name ?? 'Not found' }
}

export default async function RecipePage({ params }: Props) {
  const recipe = await getRecipe((await params).id)
  if (!recipe) notFound()
  return (
    <main>
      <h1>{recipe.name}</h1>
      <Ingredients items={recipe.ingredients} />
    </main>
  )
}

// ──── app/recipes/[id]/Ingredients.tsx ────
'use client'

import { useState } from 'react'
import type { Recipe } from '@/lib/recipes'

export function Ingredients({ items }: { items: Recipe['ingredients'] }) {
  const [people, setPeople] = useState(2)
  return (
    <section>
      <button onClick={() => setPeople(people === 2 ? 4 : 2)}>
        Show for {people === 2 ? 4 : 2} people
      </button>
      <ul>
        {items.map(i => <li key={i.name}>{i.gramsPerPerson * people} g {i.name}</li>)}
      </ul>
    </section>
  )
}

// Without JavaScript the list, the links and the recipe for 2 people still work,
// because the server sends finished HTML. Only the button does nothing.`,
  },
}

export const interviewReact = {
  id: 'interview-react',
  title: 'React interviews & code review',
  minutes: 25,
  blocks: [
    { t: 'p', text: 'You can build things now. This lesson is about showing it: the questions that come up again and again, the live coding task, and how to read someone else\'s code, which is what the first months of a job mostly consist of.' },
    { t: 'h', text: 'Questions you should answer without thinking' },
    { t: 'list', items: [
      'What causes a render? Own state, a parent that renders, or a context that changes. Not a changed prop by itself',
      'Why must state not be changed in place? React compares by identity, so it sees no change, and older renders would see new data',
      'What is the key for? Identity between renders. Say what goes wrong with the index when a list is sorted',
      'When do you use an effect? To stay in step with something outside React. Then name two cases where you do not need one',
      'Why does my effect run twice? Strict Mode in development, to find missing cleanup',
      'Controlled or uncontrolled? Who owns the value: React or the browser. Give an example for each',
      'Context or a state library? Every reader of a context renders on every change. A store lets each component choose its part',
      'What is a server component? One that runs only on the server: it can reach the database, sends no JavaScript, and cannot have state or handlers',
    ]},
    { t: 'p', text: 'Say the short answer first, then an example from your own project. "I had this in my dashboard, when …" is worth more than any definition.' },
    { t: 'h', text: 'The live task' },
    { t: 'p', text: 'It is almost always one of these: a search with suggestions, a paginated table, a star rating, a tree of folders, tabs or an accordion, a countdown, tic-tac-toe, a to-do list with something extra. Build each of them once without help.' },
    { t: 'list', items: [
      'Repeat the task in your own words, and ask about what is missing: How much data? Does it need the keyboard? What if it fails?',
      'Say what the state is before you type. This one sentence shows more than ten minutes of code',
      'Make the simplest version work, then improve it. A finished simple version beats half a perfect one',
      'Think aloud, also when you are stuck. "I expected X, I see Y, so I check Z" is exactly what they want to hear',
      'At the end, name what you would do with more time: tests, loading and error states, accessibility',
    ]},
    { t: 'h', text: 'Reading other people\'s code' },
    { t: 'p', text: 'Many companies replaced puzzles with a review: here is a component, what do you think of it? Go through it in this order.' },
    { t: 'code', lang: 'text', code: `1. Does it do what it should? Also with no data, and when it fails?
2. Is any state unnecessary, stored twice, or in the wrong place?
3. Is each effect needed? Are the dependencies right? Is there cleanup?
4. Are there races, changes in place, or index keys?
5. Does it work with a keyboard and a screen reader?
6. Only then: names, structure, repetition` },
    { t: 'p', text: 'Be kind and precise. Not "this is wrong", but "if userId changes quickly, an old answer could overwrite the new one. A cleanup with ignore would solve it." Say what is good, too. And separate what must change from what is a matter of taste.' },
    { t: 'h', text: 'Your project as proof' },
    { t: 'list', items: [
      'A live link that works on the interviewer\'s phone',
      'A README: what it is, how to start it, and three decisions with reasons',
      'Commits and pull requests that tell a story, not one commit called "final"',
      'One thing you are proud of, and one you would do differently. They will ask for both',
    ]},
    { t: 'tip', text: 'It is fine to say "I do not know, but I would look here first". It is not fine to guess and hope. They are looking for someone they can trust with their code.' },
  ],
  exercise: {
    task: 'A typical live task, for 25 minutes: a star rating. <StarRating label="Food" value={3} onChange={…} max={5} /> is a group of radio buttons in a fieldset with the label as its legend. Each radio is named "1 star", "2 stars" and so on. Below it stands "3 of 5". "Clear" sets the value to 0 and exists only when there is one. The component keeps no state of its own: the parent decides. App shows two independent ratings and their average, to one decimal place.',
    hint: 'Array.from({ length: max }, (_, i) => i + 1) gives the numbers. Each group needs its own name for the radios: useId(). The average counts only the ratings above 0, and without any it is "–".',
    file: 'app.jsx',
    starter: `import { useId, useState } from 'react'

export function StarRating({ label, value, onChange, max = 5 }) {
  return null
}

export default function App() {
  const [food, setFood] = useState(3)
  const [service, setService] = useState(0)

  return (
    <main>
      <StarRating label="Food" value={food} onChange={setFood} />
      <StarRating label="Service" value={service} onChange={setService} />
      <p>Average: –</p>
    </main>
  )
}`,
    tests: [
      { id: 'interview-react-1', label: 'two groups with a name and five radio buttons each', expr: `(() => { const g = $.screen.getAllByRole('group'); return g.length === 2 && g.every(x => $.within(x).getAllByRole('radio').length === 5) && !!$.screen.getByRole('group', { name: /food/i }) && !!$.within(g[0]).getByRole('radio', { name: '1 star' }) && $.within(g[0]).getByRole('radio', { name: '3 stars' }).checked })()` },
      { id: 'interview-react-2', label: 'choosing changes only that rating', expr: `(async () => { const g = () => $.screen.getAllByRole('group'); await $.click($.within(g()[1]).getByRole('radio', { name: '4 stars' })); return g()[1].textContent.includes('4 of 5') && g()[0].textContent.includes('3 of 5') && $.within(g()[0]).getByRole('radio', { name: '3 stars' }).checked })()` },
      { id: 'interview-react-3', label: 'the average ignores ratings that are not given', expr: `(async () => { const a = $.text().includes('Average: 3.0') || $.text().includes('Average: 3'); await $.click($.within($.screen.getAllByRole('group')[1]).getByRole('radio', { name: '4 stars' })); return a && $.text().includes('Average: 3.5') })()` },
      { id: 'interview-react-4', label: 'Clear exists only with a value, and sets it to 0', expr: `(async () => { const one = $.screen.getAllByRole('button', { name: /clear/i }).length === 1; await $.click($.screen.getAllByRole('button', { name: /clear/i })[0]); return one && $.screen.queryAllByRole('button', { name: /clear/i }).length === 0 && $.text().includes('Average: –') && $.all('input:checked').length === 0 })()` },
      { id: 'interview-react-5', label: 'the parent decides, and max works', expr: `(async () => { const got = []; const r = $.render($.h($.exports.StarRating, { label: 'Ten', value: 2, max: 10, onChange: v => got.push(v) })); const ten = r.getAllByRole('radio').length === 10; await $.click(r.getByRole('radio', { name: '9 stars' })); return ten && got.join() === '9' && r.getByRole('radio', { name: '2 stars' }).checked && r.container.textContent.includes('2 of 10') })()` },
    ],
    solution: `import { useId, useState } from 'react'

export function StarRating({ label, value, onChange, max = 5 }) {
  const name = useId()
  const stars = Array.from({ length: max }, (_, i) => i + 1)

  return (
    <fieldset>
      <legend>{label}</legend>
      {stars.map(n => (
        <label key={n}>
          <input
            type="radio"
            name={name}
            checked={n === value}
            onChange={() => onChange(n)}
            aria-label={n === 1 ? '1 star' : \`\${n} stars\`}
          />
          <span aria-hidden="true">{n <= value ? '★' : '☆'}</span>
        </label>
      ))}
      <p>{value} of {max}</p>
      {value > 0 && <button type="button" onClick={() => onChange(0)}>Clear {label}</button>}
    </fieldset>
  )
}

export default function App() {
  const [food, setFood] = useState(3)
  const [service, setService] = useState(0)

  const given = [food, service].filter(v => v > 0)
  const average = given.length
    ? (given.reduce((sum, v) => sum + v, 0) / given.length).toFixed(1)
    : '–'

  return (
    <main>
      <StarRating label="Food" value={food} onChange={setFood} />
      <StarRating label="Service" value={service} onChange={setService} />
      <p>Average: {average}</p>
    </main>
  )
}`,
  },
}
