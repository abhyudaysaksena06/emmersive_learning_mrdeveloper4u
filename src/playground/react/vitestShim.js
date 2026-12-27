// The small part of Vitest and jest-dom that the testing lessons use, so learners can
// run real test files in the browser. `runTests` runs whatever a file has registered.
import { cleanup } from '@testing-library/react'

const same = (a, b) => {
  if (Object.is(a, b)) return true
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const keys = Object.keys(a)
  return keys.length === Object.keys(b).length && keys.every(k => k in b && same(a[k], b[k]))
}
const show = (v) => {
  if (v instanceof Element) return `<${v.tagName.toLowerCase()}>`
  if (typeof v === 'function') return 'a function'
  try { return JSON.stringify(v) ?? String(v) } catch { return String(v) }
}
const textOf = (el) => el.textContent.replace(/\s+/g, ' ').trim()
const matches = (text, wanted) => (wanted instanceof RegExp ? wanted.test(text) : text.includes(wanted))
const visible = (el) => {
  for (let e = el; e; e = e.parentElement) {
    const s = getComputedStyle(e)
    if (s.display === 'none' || s.visibility === 'hidden' || e.hidden) return false
  }
  return el.isConnected
}

const matchers = {
  toBe: (a, b) => Object.is(a, b),
  toEqual: same,
  toStrictEqual: same,
  toBeTruthy: (a) => !!a,
  toBeFalsy: (a) => !a,
  toBeNull: (a) => a === null,
  toBeUndefined: (a) => a === undefined,
  toBeDefined: (a) => a !== undefined,
  toBeGreaterThan: (a, b) => a > b,
  toBeLessThan: (a, b) => a < b,
  toBeCloseTo: (a, b, digits = 2) => Math.abs(a - b) < 10 ** -digits / 2,
  toHaveLength: (a, n) => a.length === n,
  toContain: (a, b) => a.includes(b),
  toMatch: (a, b) => matches(a, b),
  toThrow: (fn, message) => {
    try { fn(); return false } catch (err) { return message === undefined || matches(err.message, message) }
  },
  toHaveBeenCalled: (fn) => fn.mock.calls.length > 0,
  toHaveBeenCalledOnce: (fn) => fn.mock.calls.length === 1,
  toHaveBeenCalledTimes: (fn, n) => fn.mock.calls.length === n,
  toHaveBeenCalledWith: (fn, ...args) => fn.mock.calls.some(c => same(c, args)),
  toBeInTheDocument: (el) => !!el && document.contains(el),
  toBeVisible: visible,
  toHaveTextContent: (el, text) => matches(textOf(el), text),
  toBeDisabled: (el) => el.matches(':disabled'),
  toBeEnabled: (el) => !el.matches(':disabled'),
  toBeChecked: (el) => el.checked === true || el.getAttribute('aria-checked') === 'true',
  toHaveValue: (el, v) => (el.type === 'number' ? el.valueAsNumber : el.value) === v,
  toHaveFocus: (el) => document.activeElement === el,
  toHaveAttribute: (el, name, v) => el.hasAttribute(name) && (v === undefined || el.getAttribute(name) === v),
  toHaveAccessibleName: (el, name) => matches(el.getAttribute('aria-label') ?? textOf(el), name),
  toBeInvalid: (el) => el.getAttribute('aria-invalid') === 'true' || el.validity?.valid === false,
}

export function expect(actual) {
  const build = (negated) => Object.fromEntries(Object.entries(matchers).map(([name, check]) => [name, (...args) => {
    if (check(actual, ...args) === negated) {
      throw new Error(`expected ${show(actual)} ${negated ? 'not ' : ''}${name}${args.length ? ` ${args.map(show).join(', ')}` : ''}`)
    }
  }]))
  const settled = (wantRejection) => new Proxy({}, {
    get: (_, name) => async (...args) => {
      let value
      let rejected = false
      try { value = await actual } catch (err) { value = err; rejected = true }
      if (rejected !== wantRejection) throw new Error(`expected the promise to ${wantRejection ? 'reject' : 'resolve'}`)
      return name === 'toThrow' ? expect(() => { throw value }).toThrow(...args) : expect(value)[name](...args)
    },
  })
  return { ...build(false), not: build(true), resolves: settled(false), rejects: settled(true) }
}

function fn(impl = () => undefined) {
  const once = []
  const mock = (...args) => {
    mock.mock.calls.push(args)
    return (once.shift() ?? impl)(...args)
  }
  mock.mock = { calls: [] }
  const chain = (change) => (value) => { change(value); return mock }
  mock.mockImplementation = chain(f => { impl = f })
  mock.mockReturnValue = chain(v => { impl = () => v })
  mock.mockResolvedValue = chain(v => { impl = async () => v })
  mock.mockRejectedValue = chain(e => { impl = async () => { throw e } })
  mock.mockResolvedValueOnce = chain(v => { once.push(async () => v) })
  mock.mockRejectedValueOnce = chain(e => { once.push(async () => { throw e }) })
  return mock
}

let suite = { tests: [], before: [], after: [] }
let prefix = ''

const test = (name, run) => { suite.tests.push({ name: prefix + name, run }) }
const describe = (name, body) => {
  const outer = prefix
  prefix += `${name} > `
  body()
  prefix = outer
}

export const vitest = {
  test, it: test, describe, expect,
  vi: { fn },
  beforeEach: (f) => { suite.before.push(f) },
  afterEach: (f) => { suite.after.push(f) },
}

export const resetTests = () => { suite = { tests: [], before: [], after: [] }; prefix = '' }

// → [{ name, error }], error is null when the test passed.
// `fixtures` makes what each test receives, such as Playwright's { page }.
export async function runTests(fixtures = () => undefined) {
  const { tests, before, after } = suite
  const results = []
  for (const { name, run } of tests) {
    let error = null
    const given = fixtures()
    try {
      for (const f of before) await f(given)
      await run(given)
    } catch (err) {
      error = err.message.split('\n')[0]
    }
    for (const f of after) await f(given)
    cleanup()
    results.push({ name, error })
  }
  return results
}
