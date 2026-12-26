const page = (html) => ({ 'index.html': html })
const base = { mode: 'tailwind' }
const style = (selector, property) => `getComputedStyle(document.querySelector('${selector}')).${property}`
const noCss = { id: 'classes', label: 'only classes, no style of your own', expr: `!document.querySelector('body style, [style]')` }

export default [
  {
    ...base, id: 'alert', level: 1, title: 'A warning message', lesson: 'tailwind/core-utilities',
    blurb: 'Colours, padding, a border on one side and rounded corners.',
    files: page(`<div id="alert">\n  <p>Your trial ends tomorrow.</p>\n</div>\n`),
    text: 'Style `#alert` with classes only: a light amber background (`bg-amber-100`), dark amber text (`text-amber-900`), `p-4`, `rounded-lg`, and a thick border on the left only (`border-l-4`, `border-amber-500`). Make the sentence semi-bold.',
    hint: 'All box classes go in one `class` attribute on the div, separated by spaces. The class for semi-bold goes on the text itself.',
    tests: [
      { id: 'space', label: 'p-4 padding (16px) and rounded corners', expr: `[${style('#alert', 'padding')}, ${style('#alert', 'borderTopLeftRadius')}]`, equals: ['16px', '8px'] },
      { id: 'border', label: 'a 4px border on the left only', expr: `[${style('#alert', 'borderLeftWidth')}, ${style('#alert', 'borderRightWidth')}]`, equals: ['4px', '0px'] },
      { id: 'colours', label: 'amber background, text and border', expr: `['bg-amber-100', 'text-amber-900', 'border-amber-500'].every(c => document.querySelector('#alert').classList.contains(c))` },
      { id: 'weight', label: 'the sentence is semi-bold', expr: style('#alert p', 'fontWeight'), equals: '600' },
      noCss,
    ],
    solution: page(`<div id="alert" class="rounded-lg border-l-4 border-amber-500 bg-amber-100 p-4 text-amber-900">\n  <p class="font-semibold">Your trial ends tomorrow.</p>\n</div>\n`),
  },
  {
    ...base, id: 'media', level: 2, title: 'Picture beside text', lesson: 'tailwind/flex-grid-tw',
    blurb: 'The layout behind every comment, tweet and chat message.',
    files: page(`<article id="post">\n  <div id="avatar">A</div>\n  <div id="body">\n    <h2>Ada Lovelace</h2>\n    <p>The engine might compose elaborate and scientific pieces of music of any degree of complexity or extent, however long this line becomes.</p>\n  </div>\n</article>\n`),
    text: 'Put the avatar on the left and the text on the right, `16px` apart, both starting at the top. The avatar is a circle of `48px` with its letter in the middle, on any background colour you like, and it must never get squashed, not even on a phone.',
    hint: 'The outer element is a flex container with a gap. Items in a flex row may shrink when space runs out, and one class forbids that. The letter can be centred with flex or grid on the avatar itself.',
    tests: [
      { id: 'row', label: 'avatar left, text right, 16px apart', expr: `(() => { const a = document.querySelector('#avatar').getBoundingClientRect(), b = document.querySelector('#body').getBoundingClientRect(); return [Math.round(b.left - a.right), Math.round(b.top - a.top)] })()`, equals: [16, 0] },
      { id: 'size', label: 'the avatar is 48px by 48px and round', expr: `(() => { const e = document.querySelector('#avatar'), r = e.getBoundingClientRect(); return r.width === 48 && r.height === 48 && parseFloat(getComputedStyle(e).borderTopLeftRadius) >= 24 })()` },
      { id: 'phone', label: 'it is still 48px wide on a phone', expr: `atWidth(320).then(() => document.querySelector('#avatar').getBoundingClientRect().width)`, equals: 48 },
      { id: 'letter', label: 'the letter is in the middle', expr: `(() => { const s = getComputedStyle(document.querySelector('#avatar')); return /grid|flex/.test(s.display) && s.alignItems === 'center' && (s.justifyContent === 'center' || s.justifyItems === 'center') })()` },
      { id: 'colour', label: 'the avatar has a background colour', expr: `${style('#avatar', 'backgroundColor')} !== 'rgba(0, 0, 0, 0)'` },
      noCss,
    ],
    solution: page(`<article id="post" class="flex items-start gap-4">\n  <div id="avatar" class="flex size-12 shrink-0 items-center justify-center rounded-full bg-violet-200 font-bold">A</div>\n  <div id="body">\n    <h2 class="font-bold">Ada Lovelace</h2>\n    <p>The engine might compose elaborate and scientific pieces of music of any degree of complexity or extent, however long this line becomes.</p>\n  </div>\n</article>\n`),
  },
  {
    ...base, id: 'responsive-grid', level: 2, title: 'One, two, four', lesson: 'tailwind/responsive-dark',
    blurb: 'A grid that changes with the screen, using breakpoint prefixes.',
    files: page(`<ul id="grid">\n  <li>Search</li>\n  <li>Share</li>\n  <li>Export</li>\n  <li>Sync</li>\n</ul>\n`),
    text: 'Show the features in one column on a phone, two columns from the `sm` size (640px) and four from `lg` (1024px), with `gap-4` between them. Give each one a border, `p-6` and rounded corners.',
    hint: 'Write the phone layout without any prefix. A prefix means "from this width up", so each one only has to say what changes.',
    tests: [
      { id: 'phone', label: '1 column on a phone', expr: `atWidth(375).then(() => ${style('#grid', 'gridTemplateColumns')}.split(' ').length + ' ' + ${style('#grid', 'display')})`, equals: '1 grid' },
      { id: 'tablet', label: '2 columns at 700px', expr: `atWidth(700).then(() => ${style('#grid', 'gridTemplateColumns')}.split(' ').length)`, equals: 2 },
      { id: 'laptop', label: '4 columns at 1100px', expr: `atWidth(1100).then(() => ${style('#grid', 'gridTemplateColumns')}.split(' ').length)`, equals: 4 },
      { id: 'gap', label: 'gap-4 between them (16px)', expr: style('#grid', 'gap'), equals: '16px' },
      { id: 'cards', label: 'each has a border, p-6 and rounded corners', expr: `[...document.querySelectorAll('#grid li')].every(e => { const s = getComputedStyle(e); return s.borderTopWidth !== '0px' && s.padding === '24px' && parseFloat(s.borderTopLeftRadius) > 0 })` },
      noCss,
    ],
    solution: page(`<ul id="grid" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">\n  <li class="rounded-xl border p-6">Search</li>\n  <li class="rounded-xl border p-6">Share</li>\n  <li class="rounded-xl border p-6">Export</li>\n  <li class="rounded-xl border p-6">Sync</li>\n</ul>\n`),
  },
  {
    ...base, id: 'field', level: 3, title: 'A field that shows its state', lesson: 'tailwind/variants',
    blurb: 'Focus and error styles without a line of JavaScript.',
    files: page(`<label for="email">Email</label>\n<input id="email" type="email" placeholder="you@example.com">\n<p id="error">That is not an email address.</p>\n`),
    text: 'Give the input a border, `px-3`, `py-2` and rounded corners. When it has the focus, show a blue ring (`focus:ring-2` and a ring colour). The error text is hidden, and appears in red only when what was typed is not a valid email. Type something wrong in the preview to try it.',
    hint: 'An element can react to a sibling before it: mark the input as the `peer`, then use a prefix that starts with that word on the paragraph. The browser already knows whether an email field is valid.',
    tests: [
      { id: 'input', label: 'the input has a border, padding and rounded corners', expr: `(() => { const s = getComputedStyle(document.querySelector('#email')); return s.borderTopWidth !== '0px' && s.padding === '8px 12px' && parseFloat(s.borderTopLeftRadius) > 0 })()` },
      { id: 'focus', label: 'it shows a ring when it has the focus', expr: `(() => { const c = [...document.querySelector('#email').classList]; return c.some(x => /^focus(-visible)?:ring-2$/.test(x)) && c.some(x => /^focus(-visible)?:ring-[a-z]+-\\d+$/.test(x)) })()` },
      { id: 'hidden', label: 'the error is hidden at first', expr: `(() => { const s = getComputedStyle(document.querySelector('#error')); return s.display === 'none' || s.visibility === 'hidden' })()` },
      { id: 'wrong', label: 'the error appears for "hello"', expr: `(() => { const i = document.querySelector('#email'), e = document.querySelector('#error'); i.value = 'hello'; const s = getComputedStyle(e); const seen = s.display !== 'none' && s.visibility === 'visible'; i.value = ''; return seen })()` },
      { id: 'right', label: 'and goes away for a real address', expr: `(() => { const i = document.querySelector('#email'), e = document.querySelector('#error'); i.value = 'hello'; const before = getComputedStyle(e).display + getComputedStyle(e).visibility; i.value = 'ada@example.com'; const after = getComputedStyle(e).display + getComputedStyle(e).visibility; i.value = ''; return before !== after })()` },
      { id: 'red', label: 'the error is red', expr: `/\\btext-red-\\d00\\b/.test(document.querySelector('#error').className)` },
      noCss,
    ],
    solution: page(`<label for="email">Email</label>\n<input id="email" type="email" placeholder="you@example.com" class="peer rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500">\n<p id="error" class="hidden text-red-700 peer-invalid:block">That is not an email address.</p>\n`),
  },
]
