const css = `body {\n  font-family: system-ui, sans-serif;\n  margin: 24px;\n}\n`
const app = (code) => ({ 'app.jsx': code })
const base = { mode: 'react' }

export default [
  {
    ...base, id: 'profile', level: 1, title: 'One card, many people', lesson: 'react/props',
    blurb: 'Make a component you can use again with other data.',
    files: { ...app(`export default function App() {\n  return (\n    <main>\n      <article>\n        <h2>Ada</h2>\n        <p>Mathematician</p>\n      </article>\n      {/* Grace, Admiral and Alan, Codebreaker should be here too */}\n    </main>\n  );\n}\n`), 'styles.css': css },
    text: 'Move the card into its own component, `ProfileCard`, with the props `name` and `job`. Then show three of them: Ada, Mathematician; Grace, Admiral; Alan, Codebreaker.',
    hint: 'A component receives its props as one object, which you can unpack between the brackets. Inside the JSX, curly braces switch from text to a value.',
    tests: [
      { id: 'component', label: 'there is a ProfileCard component, used for each person', expr: `/(function|const)\\s+ProfileCard\\b/.test($.source) && ($.source.match(/<ProfileCard/g) ?? []).length >= 1` },
      { id: 'names', label: 'the three names are shown', expr: `$.all('article h2').map(e => e.textContent.trim())`, equals: ['Ada', 'Grace', 'Alan'] },
      { id: 'jobs', label: 'each with the right job', expr: `$.all('article p').map(e => e.textContent.trim())`, equals: ['Mathematician', 'Admiral', 'Codebreaker'] },
    ],
    solution: app(`function ProfileCard({ name, job }) {\n  return (\n    <article>\n      <h2>{name}</h2>\n      <p>{job}</p>\n    </article>\n  );\n}\n\nexport default function App() {\n  return (\n    <main>\n      <ProfileCard name="Ada" job="Mathematician" />\n      <ProfileCard name="Grace" job="Admiral" />\n      <ProfileCard name="Alan" job="Codebreaker" />\n    </main>\n  );\n}\n`),
  },
  {
    ...base, id: 'counter', level: 1, title: 'A counter with limits', lesson: 'react/usestate',
    blurb: 'State, two buttons and a rule about how low you can go.',
    files: { ...app(`import { useState } from "react";\n\nexport default function App() {\n  return (\n    <main>\n      <button>Remove</button>\n      <span> 1 ticket </span>\n      <button>Add</button>\n    </main>\n  );\n}\n`), 'styles.css': css },
    text: 'Start at 1 ticket. Add makes it one more, Remove one less. Show "1 ticket" but "2 tickets". The number stays between 1 and 5: a button that would go past the limit is disabled.',
    hint: 'One number in state is enough. Whether a button is disabled, and whether to add the "s", can both be worked out from that number while drawing.',
    tests: [
      { id: 'start', label: 'it starts at 1 ticket', expr: `$.sees(/\\b1 ticket(?!s)/)` },
      { id: 'add', label: 'Add twice gives 3 tickets', expr: `(async () => { await $.click('Add'); await $.click('Add'); return $.sees('3 tickets') })()` },
      { id: 'remove', label: 'Remove goes back to 1 ticket', expr: `(async () => { await $.click('Add'); if (!await $.sees('2 tickets')) return false; await $.click('Remove'); return $.sees(/\\b1 ticket(?!s)/) })()` },
      { id: 'low', label: 'Remove is disabled at 1', expr: `$.button('Remove').disabled && !$.button('Add').disabled` },
      { id: 'high', label: 'Add is disabled at 5', expr: `(async () => { for (let i = 0; i < 4; i++) await $.click('Add'); return $.button('Add').disabled && $.sees('5 tickets') })()` },
    ],
    solution: app(`import { useState } from "react";\n\nexport default function App() {\n  const [count, setCount] = useState(1);\n\n  return (\n    <main>\n      <button onClick={() => setCount(count - 1)} disabled={count === 1}>Remove</button>\n      <span> {count} {count === 1 ? "ticket" : "tickets"} </span>\n      <button onClick={() => setCount(count + 1)} disabled={count === 5}>Add</button>\n    </main>\n  );\n}\n`),
  },
  {
    ...base, id: 'faq', level: 2, title: 'Questions that open one at a time', lesson: 'react/conditional-lifting',
    blurb: 'An accordion where opening one answer closes the other.',
    files: { ...app(`const questions = [\n  { id: 1, q: "Is it free?", a: "Yes, forever." },\n  { id: 2, q: "Do I need an account?", a: "Only to save your work." },\n  { id: 3, q: "Can I use my phone?", a: "Yes, any phone will do." },\n];\n\nexport default function App() {\n  return (\n    <main>\n      {questions.map(item => (\n        <section key={item.id}>\n          <button>{item.q}</button>\n          <p>{item.a}</p>\n        </section>\n      ))}\n    </main>\n  );\n}\n`), 'styles.css': css },
    text: 'At first all answers are closed. Clicking a question shows its answer and closes the one that was open. Clicking an open question closes it. Each button has `aria-expanded`, true when its answer is open.',
    hint: 'You don\'t need a true or false for every question. One piece of state can hold which question is open, with a special value for none.',
    tests: [
      { id: 'closed', label: 'no answer is shown at first', expr: `$.all('section p').length`, equals: 0 },
      { id: 'opens', label: 'clicking a question shows its answer', expr: `(async () => { await $.click('free'); return $.sees('Yes, forever.') })()` },
      { id: 'one', label: 'opening another closes the first', expr: `(async () => { await $.click('free'); await $.click('account'); return $.all('section p').map(p => p.textContent) })()`, equals: ['Only to save your work.'] },
      { id: 'toggle', label: 'clicking an open question closes it', expr: `(async () => { await $.click('phone'); const open = $.all('section p').length; await $.click('phone'); return [open, $.all('section p').length] })()`, equals: [1, 0] },
      { id: 'aria', label: 'aria-expanded follows along', expr: `(async () => { const at = () => $.all('button').map(b => b.getAttribute('aria-expanded')); const before = at(); await $.click('account'); return [before, at()] })()`, equals: [['false', 'false', 'false'], ['false', 'true', 'false']] },
    ],
    solution: app(`import { useState } from "react";\n\nconst questions = [\n  { id: 1, q: "Is it free?", a: "Yes, forever." },\n  { id: 2, q: "Do I need an account?", a: "Only to save your work." },\n  { id: 3, q: "Can I use my phone?", a: "Yes, any phone will do." },\n];\n\nexport default function App() {\n  const [openId, setOpenId] = useState(null);\n\n  return (\n    <main>\n      {questions.map(item => {\n        const isOpen = item.id === openId;\n        return (\n          <section key={item.id}>\n            <button aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? null : item.id)}>{item.q}</button>\n            {isOpen && <p>{item.a}</p>}\n          </section>\n        );\n      })}\n    </main>\n  );\n}\n`),
  },
  {
    ...base, id: 'shopping', level: 2, title: 'A shopping list', lesson: 'react/react-todo',
    blurb: 'Add, tick off and count, all from one list in state.',
    files: { ...app(`import { useState } from "react";\n\nexport default function App() {\n  const [items, setItems] = useState([{ id: 1, name: "Milk", bought: false }]);\n\n  return (\n    <main>\n      <form>\n        <label>Item <input name="item" /></label>\n        <button>Add</button>\n      </form>\n      <ul>\n        <li>Milk</li>\n      </ul>\n    </main>\n  );\n}\n`), 'styles.css': css },
    text: 'Show every item with a checkbox, labelled with its name. The form adds an item and empties the field, but ignores a blank name. Above the list, show how many are still to buy, such as "2 to buy".',
    hint: 'How many are left can be counted from the list, so it needs no state of its own. When you change the list, give React a new one instead of changing the old one. A form reloads the page unless you stop it.',
    tests: [
      { id: 'start', label: 'Milk has a checkbox, and there is 1 to buy', expr: `(async () => $.field('Milk').type === 'checkbox' && await $.sees('1 to buy'))()` },
      { id: 'add', label: 'adding Bread shows it and empties the field', expr: `(async () => { await $.fill('Item', 'Bread'); await $.click('Add'); return $.field('Bread').type === 'checkbox' && $.field('Item').value === '' && await $.sees('2 to buy') })()` },
      { id: 'blank', label: 'a blank name is ignored', expr: `(async () => { await $.fill('Item', '   '); await $.click('Add'); const same = $.all('li').length === 1; await $.fill('Item', 'Tea'); await $.click('Add'); return same && $.all('li').length === 2 })()` },
      { id: 'tick', label: 'ticking Milk leaves 0 to buy, and unticking 1', expr: `(async () => { await $.click($.field('Milk')); const zero = await $.sees('0 to buy') && $.field('Milk').checked; await $.click($.field('Milk')); return zero && await $.sees('1 to buy') })()` },
    ],
    solution: app(`import { useState } from "react";\n\nexport default function App() {\n  const [items, setItems] = useState([{ id: 1, name: "Milk", bought: false }]);\n  const [name, setName] = useState("");\n\n  function add(event) {\n    event.preventDefault();\n    if (!name.trim()) return;\n    setItems([...items, { id: crypto.randomUUID?.() ?? Date.now(), name: name.trim(), bought: false }]);\n    setName("");\n  }\n\n  function toggle(id) {\n    setItems(items.map(item => item.id === id ? { ...item, bought: !item.bought } : item));\n  }\n\n  return (\n    <main>\n      <form onSubmit={add}>\n        <label>Item <input name="item" value={name} onChange={e => setName(e.target.value)} /></label>\n        <button>Add</button>\n      </form>\n      <p>{items.filter(item => !item.bought).length} to buy</p>\n      <ul>\n        {items.map(item => (\n          <li key={item.id}>\n            <label>\n              <input type="checkbox" checked={item.bought} onChange={() => toggle(item.id)} />\n              {item.name}\n            </label>\n          </li>\n        ))}\n      </ul>\n    </main>\n  );\n}\n`),
  },
  {
    ...base, id: 'countdown', level: 3, title: 'A countdown that cleans up', lesson: 'react/useeffect',
    blurb: 'An effect with a timer, stopped at the right moment.',
    files: { ...app(`import { useEffect, useState } from "react";\n\nexport function Countdown({ from }) {\n  return <p>{from}</p>;\n}\n\nexport default function App() {\n  const [show, setShow] = useState(true);\n  return (\n    <main>\n      {show && <Countdown from={3} />}\n      <button onClick={() => setShow(false)}>Hide</button>\n    </main>\n  );\n}\n`), 'styles.css': css },
    text: 'Make `Countdown` go down by one every 100 milliseconds. At 0 it shows "Go!" and the timer stops. When the component disappears, its timer must stop as well.',
    hint: 'An effect may return a function that cleans up after it. The effect can start one short wait each time the number changes, and do nothing when the number is 0.',
    tests: [
      { id: 'start', label: 'it starts at the number it is given', expr: `(() => { const r = $.render($.h($.exports.Countdown, { from: 9 })); const t = r.container.textContent.trim(); r.unmount(); return t })()`, equals: '9' },
      { id: 'down', label: 'it counts down and ends with "Go!"', expr: `(async () => { const r = $.render($.h($.exports.Countdown, { from: 3 })); const seen = new Set(); const ok = await $.eventually(() => { seen.add(r.container.textContent.trim()); return r.container.textContent.includes('Go!') }, 2500); r.unmount(); return ok && seen.has('2') && seen.has('1') })()` },
      { id: 'stops', label: 'nothing changes after "Go!"', expr: `(async () => { const r = $.render($.h($.exports.Countdown, { from: 1 })); await $.eventually(() => r.container.textContent.includes('Go!')); await $.wait(350); const t = r.container.textContent.trim(); r.unmount(); return t })()`, equals: 'Go!' },
      { id: 'cleanup', label: 'every timer is stopped when it disappears', expr: `(async () => { const live = new Set(); const o = { st: window.setTimeout, si: window.setInterval, ct: window.clearTimeout, ci: window.clearInterval }; window.setTimeout = (f, ms, ...a) => { const id = o.st.call(window, () => { live.delete(id); f(...a) }, ms); if (ms >= 50 && ms <= 200) live.add(id); return id }; window.setInterval = (f, ms, ...a) => { const id = o.si.call(window, f, ms, ...a); if (ms >= 50 && ms <= 200) live.add(id); return id }; window.clearTimeout = id => { live.delete(id); o.ct.call(window, id) }; window.clearInterval = id => { live.delete(id); o.ci.call(window, id) }; try { const r = $.render($.h($.exports.Countdown, { from: 5 })); await new Promise(d => o.st.call(window, d, 30)); const started = live.size; r.unmount(); return started > 0 && live.size === 0 } finally { window.setTimeout = o.st; window.setInterval = o.si; window.clearTimeout = o.ct; window.clearInterval = o.ci } })()` },
    ],
    solution: app(`import { useEffect, useState } from "react";\n\nexport function Countdown({ from }) {\n  const [left, setLeft] = useState(from);\n\n  useEffect(() => {\n    if (left === 0) return;\n    const timer = setTimeout(() => setLeft(left - 1), 100);\n    return () => clearTimeout(timer);\n  }, [left]);\n\n  return <p>{left === 0 ? "Go!" : left}</p>;\n}\n\nexport default function App() {\n  const [show, setShow] = useState(true);\n  return (\n    <main>\n      {show && <Countdown from={3} />}\n      <button onClick={() => setShow(false)}>Hide</button>\n    </main>\n  );\n}\n`),
  },
  {
    ...base, id: 'custom-hook', level: 3, title: 'Your own hook', lesson: 'react/usestate',
    blurb: 'Pull state that two components need into one reusable hook.',
    files: { ...app(`import { useState } from "react";\n\nexport default function App() {\n  const [menuOpen, setMenuOpen] = useState(false);\n  const [dark, setDark] = useState(true);\n\n  return (\n    <main>\n      <button onClick={() => setMenuOpen(!menuOpen)}>Menu</button>\n      <p>Menu is {menuOpen ? "open" : "closed"}</p>\n      <button onClick={() => setDark(!dark)}>Theme</button>\n      <p>Theme is {dark ? "dark" : "light"}</p>\n    </main>\n  );\n}\n`), 'styles.css': css },
    text: 'Both pieces of state do the same thing: switch between true and false. Write and export a hook `useToggle(start)` that returns the value and a function that flips it. Then use it for the menu and the theme. The app must work as before.',
    hint: 'A hook is a function whose name starts with "use" and that calls other hooks. It can return a pair in square brackets, like `useState` does. To flip safely, work from the previous value.',
    tests: [
      { id: 'hook', label: 'useToggle(false) starts at false and flips', expr: `(async () => { const h = $.renderHook(() => $.exports.useToggle(false)); const a = h.result.current[0]; $.act(() => { h.result.current[1]() }); const b = h.result.current[0]; $.act(() => { h.result.current[1]() }); const c = h.result.current[0]; h.unmount(); return [a, b, c] })()`, equals: [false, true, false] },
      { id: 'start', label: 'useToggle(true) starts at true', expr: `(() => { const h = $.renderHook(() => $.exports.useToggle(true)); const a = h.result.current[0]; h.unmount(); return a })()`, equals: true },
      { id: 'twice', label: 'flipping twice in one go ends where it began', expr: `(() => { const h = $.renderHook(() => $.exports.useToggle(false)); $.act(() => { const flip = h.result.current[1]; flip(); flip() }); const a = h.result.current[0]; h.unmount(); return a })()`, equals: false },
      { id: 'app', label: 'the menu and theme still work', expr: `(async () => { const first = await $.sees('Menu is closed') && await $.sees('Theme is dark'); await $.click('Menu'); await $.click('Theme'); return first && await $.sees('Menu is open') && await $.sees('Theme is light') })()` },
      { id: 'used', label: 'App uses the hook for both', expr: `($.source.match(/useToggle\\(/g) ?? []).length >= 3 && ($.source.match(/useState\\(/g) ?? []).length === 1` },
    ],
    noGoal: true,
    solution: app(`import { useState } from "react";\n\nexport function useToggle(start) {\n  const [on, setOn] = useState(start);\n  const flip = () => setOn(previous => !previous);\n  return [on, flip];\n}\n\nexport default function App() {\n  const [menuOpen, flipMenu] = useToggle(false);\n  const [dark, flipTheme] = useToggle(true);\n\n  return (\n    <main>\n      <button onClick={flipMenu}>Menu</button>\n      <p>Menu is {menuOpen ? "open" : "closed"}</p>\n      <button onClick={flipTheme}>Theme</button>\n      <p>Theme is {dark ? "dark" : "light"}</p>\n    </main>\n  );\n}\n`),
  },
]
