// The part of Playwright that the lessons use, so learners can run real browser tests here.
// Locators look again each time they are used, and expect() keeps trying, as the real ones do.
import { fireEvent, queries } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect as expectValue, vitest } from './vitestShim.js'

const TIMEOUT = 1000
const tidy = (text) => text.replace(/\s+/g, ' ').trim()
const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// text matches anywhere and in any case, unless it has to be exact
const matcher = (wanted, exact) => (typeof wanted !== 'string' ? wanted : exact ? wanted : new RegExp(escaped(tidy(wanted)), 'i'))
const contains = (el, wanted) => (wanted instanceof RegExp ? wanted.test(tidy(el.textContent)) : tidy(el.textContent).toLowerCase().includes(tidy(wanted).toLowerCase()))
const isVisible = (el) => el.checkVisibility({ visibilityProperty: true }) && el.getClientRects().length > 0

async function retry(attempt) {
  const end = performance.now() + TIMEOUT
  for (;;) {
    try { return await attempt() } catch (err) { if (performance.now() > end) throw err }
    await new Promise(done => setTimeout(done, 20))
  }
}

function locator(find, name) {
  const inside = (query, label) => locator(() => [...new Set(find().flatMap(query))], `${name}${name && '.'}${label}`)
  const pick = (choose, label) => locator(() => choose(find()).filter(Boolean), `${name}.${label}`)

  // like Playwright, refuse to guess between several matches
  const single = () => {
    const found = find()
    if (!found.length) throw new Error(`${name} was not found`)
    if (found.length > 1) throw new Error(`${name} matches ${found.length} elements, but one was needed`)
    return found[0]
  }
  const ready = () => retry(() => {
    const el = single()
    if (!isVisible(el)) throw new Error(`${name} is not visible`)
    if (el.matches(':disabled')) throw new Error(`${name} is disabled`)
    return el
  })
  const act = (run) => async (...args) => {
    await run(await ready(), ...args)
    await new Promise(done => setTimeout(done, 0))
  }
  const press = async (el, key) => { el.focus(); await userEvent.keyboard(key.length > 1 ? `{${key}}` : key) }
  const fill = (el, value) => { el.focus(); fireEvent.input(el, { target: { value } }); fireEvent.change(el) }

  return {
    find, single, name, isLocator: true,
    getByRole: (role, { name: n, exact, ...rest } = {}) => inside(
      el => queries.queryAllByRole(el, role, { ...rest, ...(n !== undefined && { name: matcher(n, exact) }) }),
      `getByRole('${role}'${n === undefined ? '' : `, { name: '${n}' }`})`),
    getByLabel: (text, { exact } = {}) => inside(el => queries.queryAllByLabelText(el, matcher(text, exact)), `getByLabel('${text}')`),
    getByText: (text, { exact } = {}) => inside(el => queries.queryAllByText(el, matcher(text, exact)), `getByText('${text}')`),
    getByPlaceholder: (text, { exact } = {}) => inside(el => queries.queryAllByPlaceholderText(el, matcher(text, exact)), `getByPlaceholder('${text}')`),
    getByTestId: (id) => inside(el => queries.queryAllByTestId(el, id), `getByTestId('${id}')`),
    locator: (css) => inside(el => [...el.querySelectorAll(css)], `locator('${css}')`),
    filter: ({ hasText, hasNotText, has }) => pick(all => all.filter(el =>
      (hasText === undefined || contains(el, hasText)) &&
      (hasNotText === undefined || !contains(el, hasNotText)) &&
      (!has || has.find().some(inner => el.contains(inner)))), 'filter(…)'),
    first: () => pick(all => [all[0]], 'first()'),
    last: () => pick(all => [all.at(-1)], 'last()'),
    nth: (i) => pick(all => [all.at(i)], `nth(${i})`),
    click: act(el => userEvent.click(el)),
    dblclick: act(el => userEvent.dblClick(el)),
    hover: act(el => userEvent.hover(el)),
    focus: act(el => el.focus()),
    press: act(press),
    pressSequentially: act((el, text) => userEvent.type(el, text)),
    fill: act(fill),
    clear: act(el => fill(el, '')),
    check: act(async el => { if (!el.checked) await userEvent.click(el) }),
    uncheck: act(async el => { if (el.checked) await userEvent.click(el) }),
    selectOption: act((el, wanted) => {
      const option = [...el.options].find(o => o.value === (wanted.value ?? wanted) || o.label === (wanted.label ?? wanted))
      if (!option) throw new Error(`${name} has no option "${wanted.label ?? wanted}"`)
      fireEvent.input(el, { target: { value: option.value } })
      fireEvent.change(el)
    }),
    count: async () => find().length,
    all: async () => find().map((_, i) => pick(all => [all[i]], `nth(${i})`)),
    textContent: async () => (await retry(single)).textContent,
    innerText: async () => (await retry(single)).innerText,
    inputValue: async () => (await retry(single)).value,
    allTextContents: async () => find().map(el => el.textContent),
    isVisible: async () => find().some(isVisible),
  }
}

const sameText = (el, wanted) => (wanted instanceof RegExp ? wanted.test(tidy(el.textContent)) : tidy(el.textContent) === tidy(wanted))
const eachText = (target, wanted, test) => {
  if (!Array.isArray(wanted)) return test(target.single(), wanted)
  const found = target.find()
  return found.length === wanted.length && wanted.every((w, i) => test(found[i], w))
}
const quoted = (els) => els.map(el => `"${tidy(el.textContent)}"`).join(', ') || 'nothing'

const checks = {
  toHaveText: (t, wanted) => eachText(t, wanted, sameText),
  toContainText: (t, wanted) => eachText(t, wanted, (el, w) => (w instanceof RegExp ? w.test(tidy(el.textContent)) : tidy(el.textContent).includes(tidy(w)))),
  toHaveCount: (t, n) => t.find().length === n,
  toBeVisible: (t) => t.find().length > 0 && isVisible(t.single()),
  toBeHidden: (t) => !t.find().some(isVisible),
  toBeAttached: (t) => t.find().length > 0,
  toBeFocused: (t) => t.single() === document.activeElement,
  toBeChecked: (t) => t.single().checked === true || t.single().getAttribute('aria-checked') === 'true',
  toBeDisabled: (t) => t.single().matches(':disabled'),
  toBeEnabled: (t) => !t.single().matches(':disabled'),
  toBeEmpty: (t) => !(t.single().value ?? t.single().textContent),
  toHaveValue: (t, v) => (v instanceof RegExp ? v.test(t.single().value) : t.single().value === v),
  toHaveAttribute: (t, attribute, v) => t.single().hasAttribute(attribute) && (v === undefined || t.single().getAttribute(attribute) === v),
}
const shown = {
  toHaveText: t => quoted(t.find()), toContainText: t => quoted(t.find()),
  toHaveCount: t => t.find().length, toHaveValue: t => `"${t.find()[0]?.value}"`,
}

function expectLocator(target, negated) {
  return Object.fromEntries(Object.entries(checks).map(([check, test]) => [check, (...args) => retry(() => {
    if (!!test(target, ...args) !== negated) return
    throw new Error(`${target.name} ${negated ? 'not ' : ''}${check}(${args.map(a => (a instanceof RegExp ? a : JSON.stringify(a))).join(', ')})${shown[check] ? `, but it was ${shown[check](target)}` : ' did not happen'}`)
  })]))
}

const glob = (pattern) => (pattern instanceof RegExp ? pattern
  : new RegExp(`^${escaped(pattern).replaceAll('\\*\\*/', '(.*/)?').replaceAll('\\*\\*', '.*').replaceAll('\\*', '[^/]*')}$`))

// open, reload and address belong to the page the runtime shows; setRoutes goes to its server
export function createPlaywright({ open, reload, address, setRoutes }) {
  let onDialog = []

  // each test gets a new page with nothing saved
  function newPage() {
    let routes = []
    onDialog = []
    localStorage.clear()
    sessionStorage.clear()
    setRoutes(routes)
    const change = async (next) => { routes = next; setRoutes(routes) }
    const settle = () => new Promise(done => setTimeout(done, 0))
    return {
      ...locator(() => [document.getElementById('root')], ''),
      isLocator: false, isPage: true,
      goto: async (to) => { open(to); await settle() },
      reload: async () => { reload(); await settle() },
      url: address,
      title: async () => document.title,
      route: (pattern, handle) => change([{ pattern, matches: a => glob(pattern).test(a), handle }, ...routes]),
      unroute: (pattern) => change(routes.filter(r => String(r.pattern) !== String(pattern))),
      on: (event, run) => { if (event === 'dialog') onDialog.push({ run }) },
      once: (event, run) => { if (event === 'dialog') onDialog.push({ run, once: true }) },
      keyboard: { press: (key) => userEvent.keyboard(key.length > 1 ? `{${key}}` : key), type: (text) => userEvent.keyboard(text) },
      waitForTimeout: (ms) => new Promise(done => setTimeout(done, ms)),
      setViewportSize: async () => {},
    }
  }

  const expectPage = (page, negated) => ({
    toHaveURL: (wanted) => retry(() => {
      const ok = wanted instanceof RegExp ? wanted.test(page.url()) : page.url() === new URL(wanted, page.url()).href
      if (ok === negated) throw new Error(`the address is ${page.url()}`)
    }),
  })
  const expect = (target) => {
    if (target?.isLocator) return { ...expectLocator(target, false), not: expectLocator(target, true) }
    if (target?.isPage) return { ...expectPage(target, false), not: expectPage(target, true) }
    return expectValue(target)
  }

  const test = Object.assign((name, run) => vitest.test(name, run), {
    describe: vitest.describe,
    beforeEach: vitest.beforeEach,
    afterEach: vitest.afterEach,
    step: (_name, run) => run(),
  })

  return {
    library: { test, expect },
    fixtures: () => ({ page: newPage() }),
    // Playwright closes a dialog with Cancel unless the test handles it
    answer(message) {
      let accepted = false
      for (const { run } of onDialog) run({ message: () => message, type: () => 'confirm', accept: async () => { accepted = true }, dismiss: async () => { accepted = false } })
      onDialog = onDialog.filter(d => !d.once)
      return accepted
    },
  }
}
