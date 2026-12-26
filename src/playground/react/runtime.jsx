// Runs inside the sandboxed iframe for React exercises and missions. `npm run build:sandbox`
// bundles it, with a development build of React, into public/sandbox/react.js.
//
// It compiles the learner's files (JSX or TSX, with real imports), shows the component they
// `export default`, and gives the checks a `$` object with helpers that act like a user.
import * as React from 'react'
import * as jsxRuntime from 'react/jsx-runtime'
import * as ReactDOM from 'react-dom'
import * as ReactDOMClient from 'react-dom/client'
import * as ReactRouter from 'react-router'
import * as ReactQuery from '@tanstack/react-query'
import * as zustand from 'zustand'
import * as zustandMiddleware from 'zustand/middleware'
import * as rtl from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { transform } from 'sucrase'
import { guardCode } from '../loopGuard.js'
import { resetTests, runTests, vitest } from './vitestShim.js'

// Testing Library wraps every click in React's act(), which leaves components that wait with
// Suspense stuck. Outside a test runner React updates the page by itself, so it isn't needed.
rtl.configure({ eventWrapper: (run) => run(), asyncWrapper: (run) => run() })

// The iframe has no address bar and no storage of its own, so both are imitated.
function RememberLocation() {
  const { pathname, search } = ReactRouter.useLocation()
  React.useLayoutEffect(() => { url = pathname + search }, [pathname, search])
  return null
}
let url = '/'
const BrowserRouter = ({ children }) => (
  <ReactRouter.MemoryRouter>
    <RememberLocation />
    {children}
  </ReactRouter.MemoryRouter>
)

function memoryStorage() {
  const items = new Map()
  return {
    getItem: (k) => items.get(String(k)) ?? null,
    setItem: (k, v) => { items.set(String(k), String(v)) },
    removeItem: (k) => { items.delete(String(k)) },
    clear: () => items.clear(),
    key: (i) => [...items.keys()][i] ?? null,
    get length() { return items.size },
  }
}
for (const name of ['localStorage', 'sessionStorage']) {
  Object.defineProperty(window, name, { value: memoryStorage() })
}

// Remembers that the learner mounted the app themselves, as main.jsx does.
let mountedByLearner = false
const client = {
  ...ReactDOMClient,
  createRoot: (...args) => { mountedByLearner = true; return ReactDOMClient.createRoot(...args) },
}

const libraries = {
  react: { ...React, default: React },
  'react/jsx-runtime': jsxRuntime,
  'react-dom': { ...ReactDOM, default: ReactDOM },
  'react-dom/client': client,
  'react-router': { ...ReactRouter, BrowserRouter },
  '@tanstack/react-query': ReactQuery,
  zustand,
  'zustand/middleware': zustandMiddleware,
  '@testing-library/react': rtl,
  '@testing-library/user-event': { default: userEvent },
  '@testing-library/jest-dom/vitest': {},
  vitest,
}
for (const lib of Object.values(libraries)) {
  if (!Object.isFrozen(lib) && Object.isExtensible(lib)) Object.defineProperty(lib, '__esModule', { value: true })
}
// Older saved code uses these as globals instead of importing them.
window.React = React
window.ReactDOM = { ...ReactDOM, ...client }

// ── the learner's files ──
let files = {}
let entry = ''
let loaded = {}

const bare = (path) => path.split('/').pop().replace(/\.(jsx?|tsx?)$/, '')

function compile(name, source) {
  const { code } = transform(source, {
    transforms: ['jsx', 'imports', ...(/\.tsx?$/.test(name) ? ['typescript'] : [])],
    jsxRuntime: 'automatic', production: true, filePath: name,
  })
  return guardCode(code, { file: name })
}

function load(name) {
  if (loaded[name]) return loaded[name].exports
  const module = loaded[name] = { exports: {} }
  // An inline script, because the browser hides the messages of errors that come from code
  // evaluated by this file ("Script error."). sourceURL names the learner's file in them.
  const script = document.createElement('script')
  script.textContent = `window.__module = function (require, exports, module) {${compile(name, files[name])}\n}\n//# sourceURL=${name}`
  document.head.append(script)
  script.remove()
  window.__module(require, module.exports, module)
  return module.exports
}

function require(path) {
  if (path in libraries) return libraries[path]
  if (/\.(css|svg|png)$/.test(path)) return {}
  const name = path.startsWith('.') && Object.keys(files).find(f => bare(f) === bare(path))
  if (name) return load(name)
  throw new Error(path.startsWith('.')
    ? `There is no file "${path}" here. The other files are: ${Object.keys(files).filter(f => f !== entry).join(', ') || 'none'}.`
    : `"${path}" is not installed in this editor. You can import: react, react-dom, react-router, @tanstack/react-query and zustand.`)
}

// ── showing the app ──
let root = null
let user = userEvent.setup()
const rootElement = () => document.getElementById('root')
const isTestFile = () => files[entry].includes('vitest')

function unmount() {
  rtl.cleanup()
  root?.unmount()
  root = null
}

// Starts everything again from nothing: files, stores, storage and screen.
function start() {
  unmount()
  loaded = {}
  localStorage.clear()
  sessionStorage.clear()
  url = '/'
  user = userEvent.setup()
  resetTests()
  const exported = load(entry)
  if (mountedByLearner) return
  if (exported.default) {
    root = ReactDOMClient.createRoot(rootElement())
    root.render(<React.StrictMode><exported.default /></React.StrictMode>)
  } else if (!isTestFile() && !Object.keys(exported).length) {
    console.warn(`${entry} exports nothing, so there is nothing to show. Add "export default" to your component.`)
  }
}

const wait = (ms) => new Promise(r => setTimeout(r, ms))
const settle = () => wait(20)

// A real submit would reload the page, which here would throw the preview away.
window.addEventListener('submit', (e) => {
  if (e.defaultPrevented) return
  e.preventDefault()
  console.warn('This form would reload the page. Call event.preventDefault() in onSubmit.')
})

window.__sandboxReact = {
  run(learnerFiles, entryName, live) {
    gentle = live
    files = learnerFiles
    entry = entryName
    if (!rootElement()) document.body.append(Object.assign(document.createElement('div'), { id: 'root' }))
    try {
      start()
    } catch (err) {
      console.error(err.name === 'SyntaxError' ? `Syntax error in ${err.message}` : String(err))
    }
    if (isTestFile()) this.report = reportTests()
  },
  // Every check gets a fresh copy of the app, so one check can't disturb the next.
  async beforeTest() {
    await this.report
    if (mountedByLearner) return
    window.__quiet = true
    start()
    await settle()
  },
  async afterTests() {
    if (mountedByLearner || isTestFile()) return
    try { start() } catch { /* already reported */ }
    await settle()
    window.__quiet = false
  },
}

// For a test file, the preview lists each test like the terminal does.
async function reportTests() {
  const results = await runTests()
  const list = document.createElement('ul')
  list.id = 'test-report'
  list.style.cssText = 'list-style:none;margin:0;padding:16px;font:14px/1.7 monospace'
  for (const { name, error } of results) {
    const item = document.createElement('li')
    item.style.color = error ? '#b42318' : '#17663a'
    item.textContent = `${error ? '✗' : '✓'} ${name}${error ? `: ${error}` : ''}`
    list.append(item)
  }
  if (!results.length) list.textContent = 'No tests found yet.'
  document.body.append(list)
}

// ── helpers for the checks ──
const { fireEvent, screen, waitFor, within } = rtl
const nameOf = (name) => (typeof name === 'string' ? new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : name)
const text = () => rootElement().textContent
const button = (name) => screen.getByRole('button', { name: nameOf(name) })
const field = (label) => screen.getByLabelText(nameOf(label), { selector: 'input, select, textarea' })
const eventually = async (check, timeout = 1500) => {
  try { await waitFor(() => { if (!check()) throw new Error('not yet') }, { timeout, interval: 15 }); return true } catch { return false }
}

// In the playground the checks run while the learner types. Real clicks and typing would
// take the focus out of the editor, so there they are imitated without focus.
let gentle = false

window.$ = {
  h: React.createElement, screen, within, waitFor, fireEvent, wait, eventually, text, button, field,
  // queries on the result only look inside it, not at the app that is also on the page
  render: (element) => {
    const container = document.body.appendChild(document.createElement('div'))
    return rtl.render(element, { container, baseElement: container })
  },
  renderHook: rtl.renderHook, act: rtl.act,
  get user() { return user },
  get exports() { return loaded[entry].exports },
  get url() { return url },
  get source() { return files[entry] },
  get logs() { return window.__logs },
  module: (path) => require(path),
  isLoaded: (name) => name in loaded,
  all: (selector) => [...rootElement().querySelectorAll(selector)],
  one: (selector) => rootElement().querySelector(selector),
  // each returns true or false, so a check can be a single call
  sees: (t, timeout) => eventually(() => (t instanceof RegExp ? t.test(text()) : text().includes(t)), timeout),
  loses: (t, timeout) => eventually(() => !text().includes(t), timeout),
  click: async (target) => { 
    const el = typeof target === 'string' ? button(target) : target
    if (gentle) fireEvent.click(el)
    else await user.click(el)
    await settle()
    ; return true },
  fill: async (label, value) => {
    const el = typeof label === 'string' ? field(label) : label
    if (gentle) fireEvent.change(el, { target: { value } })
    else {
      await user.clear(el)
      if (value) await user.type(el, value)
    }
    await settle()
    return true
  },
  choose: async (label, value) => { fireEvent.change(field(label), { target: { value } }); await settle(); return true },
  // the learner's tests pass as they are
  testsPass: async (atLeast = 1) => {
    document.getElementById('test-report')?.remove() // or their queries find it
    const results = await runTests()
    const failed = results.find(r => r.error)
    if (failed) throw new Error(`"${failed.name}": ${failed.error}`)
    return results.length >= atLeast
  },
  // …and at least one fails once a bug is put into the file they test
  testsCatch: async (name, code, bug) => {
    const original = files[name]
    if (!original.includes(code)) throw new Error(`${name} does not contain ${code}`)
    files[name] = original.replace(code, bug)
    try {
      start()
      return (await runTests()).some(r => r.error)
    } finally {
      files[name] = original
    }
  },
}
