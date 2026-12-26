// Tailwind missions that go with the modules of the Tailwind track.
// Same shape as missions.js. Each step also has a hint in words and the whole file as
// it looks once the step is done; edit() makes that file from the one before it.
import { expr } from '../data/tailwind/check.js'

const edit = (html, ...changes) => changes.reduce((out, [from, to]) => {
  if (!out.includes(from)) throw new Error(`Tailwind mission: "${from}" is not in the file`)
  return out.replaceAll(from, to)
}, html)
const solution = (html) => ({ 'index.html': html })
const t = (id, label, check) => ({ id, label, expr: expr(check) })

// ── a shop page that was only ever looked at on a laptop ──
const shop = `<header>
  <strong>Kettle & Co</strong>
  <a href="#">Basket (2)</a>
</header>

<ul id="products">
  <li class="rounded-xl border border-slate-200 p-4">
    <div class="picture h-32 rounded-lg bg-sky-200"></div>
    <span class="badge rounded-full bg-red-700 px-2 text-sm text-white">Sale</span>
    <div class="info">
      <h2>Hand-thrown stoneware teapot with bamboo handle</h2>
      <p>£38</p>
    </div>
  </li>
  <li class="rounded-xl border border-slate-200 p-4">
    <div class="picture h-32 rounded-lg bg-amber-200"></div>
    <div class="info">
      <h2>Travel mug</h2>
      <p>£14</p>
    </div>
  </li>
  <li class="rounded-xl border border-slate-200 p-4">
    <div class="picture h-32 rounded-lg bg-emerald-200"></div>
    <div class="info">
      <h2>Tea towel</h2>
      <p>£9</p>
    </div>
  </li>
</ul>
`
const shop1 = edit(shop, ['<header>', '<header class="flex items-center justify-between p-4">'])
const shop2 = edit(shop1, ['<ul id="products">', '<ul id="products" class="grid grid-cols-1 gap-6 p-4 sm:grid-cols-2 lg:grid-cols-3">'])
const shop3 = edit(shop2,
  ['<li class="', '<li class="relative '],
  ['class="badge ', 'class="badge absolute top-6 right-6 '])
const shop4 = edit(shop3,
  ['<div class="info">', '<div class="info mt-4 flex justify-between gap-4">'],
  ['<h2>', '<h2 class="min-w-0 truncate">'],
  ['<p>', '<p class="shrink-0 tabular-nums">'])

// ── a booking form that never reacts ──
const booking = `<form class="grid max-w-md gap-6 p-4">
  <fieldset class="grid gap-3">
    <legend class="mb-2 font-semibold">Choose a time</legend>
    <label class="slot flex gap-3 rounded-lg border border-slate-400 p-4">
      <input type="radio" name="time" value="10" checked> 10:00
    </label>
    <label class="slot flex gap-3 rounded-lg border border-slate-400 p-4">
      <input type="radio" name="time" value="14"> 14:00
    </label>
  </fieldset>

  <details class="rounded-lg border border-slate-400 p-4">
    <summary class="flex cursor-pointer list-none justify-between">
      Can I cancel? <span id="icon">+</span>
    </summary>
    <p class="mt-3">Yes, until the day before.</p>
  </details>

  <button id="book" type="button" class="rounded-lg bg-sky-700 px-5 py-3 font-semibold text-white">Book it</button>
</form>
`
const booking1 = edit(booking, ['class="slot ', 'class="slot has-checked:border-sky-700 has-checked:bg-sky-50 '])
const booking2 = edit(booking1,
  ['<details class="', '<details class="group '],
  ['<span id="icon">', '<span id="icon" class="inline-block transition-transform group-open:rotate-45">'])
const booking3 = edit(booking2, ['text-white">Book it', 'text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700">Book it'])
const booking4 = edit(booking3,
  ['text-white transition-colors', 'text-white transition duration-200 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0'],
  ['transition-transform group-open', 'transition-transform motion-reduce:transition-none group-open'])

// ── a settings page with one theme ──
const themes = `<style type="text/tailwindcss">
  @theme {
  }
</style>

<main class="p-6">
  <section id="panel" class="rounded-xl border border-slate-200 p-6">
    <h1 class="text-xl font-bold">Settings</h1>
    <p id="note">Choose how the page looks.</p>
    <button id="toggle" type="button" class="mt-4 rounded-lg px-4 py-2 font-semibold">Switch theme</button>
  </section>
</main>
`
const themes1 = edit(themes,
  ['@theme {\n  }', '@theme {\n    --color-brand: #6d28d9;\n  }'],
  ['px-4 py-2 font-semibold', 'px-4 py-2 font-semibold bg-brand text-white'])
const themes2 = edit(themes1,
  ['</style>', `
  :root {
    --surface: var(--color-white);
    --ink: var(--color-slate-900);
  }
  @theme inline {
    --color-surface: var(--surface);
    --color-ink: var(--ink);
  }
</style>`],
  ['border-slate-200 p-6', 'border-slate-200 bg-surface p-6 text-ink'])
const themes3 = edit(themes2, ['  @theme inline', `  [data-theme=dark] {
    --surface: var(--color-slate-900);
    --ink: var(--color-slate-100);
  }
  @theme inline`])
const themes4 = `${themes3}
<script>
  const root = document.documentElement;
  document.querySelector('#toggle').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  });
</script>
`

// ── four bugs that every Tailwind user meets ──
const bugs = `<style type="text/tailwindcss">
  @theme {
    --brand-color: #15803d;
  }
</style>

<p id="status" class="inline-block rounded bg-brand px-3 py-1 text-white">Online</p>

<div id="file" class="mt-6 flex w-64 gap-3 rounded border p-3">
  <div id="file-text">
    <p class="truncate">meeting-notes-from-the-very-long-meeting.pdf</p>
  </div>
  <button class="shrink-0">Open</button>
</div>

<div id="scroller" class="mt-6 h-40 overflow-y-auto rounded border">
  <div class="overflow-hidden">
    <h2 id="sticky" class="sticky top-0 bg-white p-2 font-bold">Today</h2>
    <div class="h-96 p-2">A long list</div>
  </div>
</div>

<a id="link" href="#" class="mt-6 block">Read more <span id="arrow" class="hover:translate-x-2">→</span></a>
`
const bugs1 = edit(bugs, ['--brand-color', '--color-brand'])
const bugs2 = edit(bugs1, ['<div id="file-text">', '<div id="file-text" class="min-w-0">'])
const bugs3 = edit(bugs2, ['  <div class="overflow-hidden">', '  <div>'])
const bugs4 = edit(bugs3,
  ['class="mt-6 block"', 'class="group mt-6 block"'],
  ['class="hover:translate-x-2"', 'class="inline-block group-hover:translate-x-2"'])

const base = { type: 'code', mode: 'tailwind', track: 'tailwind' }

export const tailwindMissions = [
  {
    ...base,
    id: 'tailwind-layout',
    title: '23 · TW layout',
    heading: 'Mission 23 · Rescue the shop page',
    blurb: 'This shop was only ever checked on a laptop, by someone in a hurry. Lay it out properly for every screen, using classes only.',
    files: { 'index.html': shop },
    steps: [
      {
        title: 'The top bar',
        text: 'Put the shop name on the left and the basket on the right, lined up in the middle, with some space around them.',
        hint: 'The header is the parent, so the classes go there. You need flex, a class for the main axis, one for the cross axis, and padding.',
        solution: solution(shop1),
        tests: [
          t('tw-bar', 'the name is on the left and the basket on the right', `(() => { const h = box('header'), s = box('header strong'), a = box('header a'); return s.left - h.left < 40 && h.right - a.right < 40 && Math.abs((s.top + s.bottom) - (a.top + a.bottom)) < 6 })()`),
          t('tw-bar-space', 'they do not touch the edge', `box('header strong').left - box('header').left >= 8`),
        ],
      },
      {
        title: 'One, two, three columns',
        text: 'Turn #products into a grid: one column on a phone, two from 640px, three from 1024px, with a gap between the cards.',
        hint: 'Write the phone version without a prefix. sm: starts at 640px and lg: at 1024px.',
        solution: solution(shop2),
        tests: [
          t('tw-columns', '1, 2 and 3 columns at 375, 700 and 1100px', `[[375, 1], [700, 2], [1100, 3]].every(([w, n]) => sim({ w }, () => new Set($$('#products > li').map(l => Math.round(box(l).left))).size === n))`),
          t('tw-columns-gap', 'there is a gap', `px('#products', 'rowGap') >= 8 && px('#products', 'columnGap') >= 8`),
        ],
      },
      {
        title: 'The sale badge',
        text: 'Move the Sale badge to the top right corner of its card, on top of the picture.',
        hint: 'absolute on the badge is only half of it. The card has to say "measure from me".',
        solution: solution(shop3),
        tests: [
          t('tw-badge', 'the badge is in the top right corner of its card', `(() => { const c = $('.badge').closest('li'), b = box('.badge'), r = box(c); return css('.badge', 'position') === 'absolute' && $('.badge').offsetParent === c && r.right - b.right >= -12 && r.right - b.right <= 40 && b.top - r.top >= -12 && b.top - r.top <= 40 })()`),
        ],
      },
      {
        title: 'Boss check: long names',
        text: 'In each .info, put the name on the left and the price on the right of the same line. A long name ends in three dots, and the price is never squashed or pushed out. The page must not be wider than a 360px phone.',
        hint: 'flex justify-between on .info, truncate on the name, shrink-0 on the price. If the dots do not show, some box refuses to shrink: a grid needs grid-cols-1 on phones for that, and a flex child needs min-w-0.',
        solution: solution(shop4),
        tests: [
          t('tw-names', 'name and price share a line', `$$('.info').every(i => { const n = box(i.querySelector('h2')), p = box(i.querySelector('p')); return p.left >= n.right - 1 && Math.abs(n.top - p.top) < 10 })`),
          t('tw-names-dots', 'the long name ends in three dots', `sim({ w: 360 }, () => { const n = $('.info h2'); return css(n, 'textOverflow') === 'ellipsis' && n.scrollWidth > n.clientWidth && n.offsetHeight < 1.8 * px(n, 'lineHeight') })`),
          t('tw-names-fit', 'prices stay inside their cards at 360px', `sim({ w: 360 }, () => $$('#products > li').every(l => box(l.querySelector('p')).right <= box(l).right && box(l).right <= box('html').right + 1))`),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'tailwind-states',
    title: '24 · TW states',
    heading: 'Mission 24 · Make the form react',
    blurb: 'It works, but it feels dead. Add every reaction with variants. You do not need any JavaScript.',
    files: { 'index.html': booking },
    steps: [
      {
        title: 'Show what is chosen',
        text: 'The selected time gets a different border colour and a soft background. The other one stays as it is.',
        hint: 'The label is around the radio button. Which variant asks "do I have something checked inside me?"',
        solution: solution(booking1),
        tests: [
          t('tw-chosen', 'the selected time looks different', `(() => { const [a, b] = $$('.slot'); return css(a, 'borderTopColor') !== css(b, 'borderTopColor') && css(a, 'backgroundColor') !== css(b, 'backgroundColor') })()`),
          t('tw-chosen-moves', 'the style moves when you choose another one', `sim({}, () => { const [a, b] = $$('.slot'), [x, y] = $$('.slot input'), on = css(a, 'borderTopColor'); y.checked = true; const ok = css(b, 'borderTopColor') === on && css(a, 'borderTopColor') !== on; x.checked = true; return ok })`),
        ],
      },
      {
        title: 'Turn the plus',
        text: 'When the question is open, turn the + by 45 degrees so that it becomes an ×.',
        hint: 'The details element is the group. A span needs inline-block before it can turn.',
        solution: solution(booking2),
        tests: [
          t('tw-plus', 'the plus turns only while the question is open', `sim({}, () => { const d = $('details'), was = d.open, angle = () => css('#icon', 'rotate'); d.open = false; const shut = angle(); d.open = true; const open = angle(); d.open = was; return shut === 'none' && open === '45deg' })`),
          t('tw-plus-block', 'the span is a box that can turn', `css('#icon', 'display') !== 'inline'`),
        ],
      },
      {
        title: 'A button that answers',
        text: 'Give the button a darker background on hover, and an outline of at least 2px on keyboard focus. The colour change is smooth.',
        hint: 'Three things: a darker background behind the `hover` prefix, an outline behind the `focus-visible` prefix, and a class that makes colour changes smooth.',
        solution: solution(booking3),
        tests: [
          t('tw-hover', 'hover makes the background darker', `lum(rgba(sim({ hover: '#book' }, () => css('#book', 'backgroundColor'))).slice(0, 3)) < lum(rgba(sim({}, () => css('#book', 'backgroundColor'))).slice(0, 3))`),
          t('tw-focus', 'keyboard focus shows an outline', `sim({ focus: '#book' }, () => px('#book', 'outlineWidth') >= 2 && css('#book', 'outlineStyle') !== 'none')`),
          t('tw-smooth', 'the change takes time', `css('#book', 'transitionDuration').split(',').some(d => parseFloat(d) > 0)`),
        ],
      },
      {
        title: 'Boss check: move, but be kind',
        text: 'The button also rises a little on hover. For people who prefer reduced motion it stays where it is, but the colour still changes.',
        hint: 'Moving up is a negative `translate-y` on hover. You can put `motion-reduce` in front of `hover` to take the movement back for people who asked for less. If your transition only covers colours, the movement will snap.',
        solution: solution(booking4),
        tests: [
          t('tw-rise', 'the button rises on hover', `sim({}, () => box('#book').top) - sim({ hover: '#book' }, () => box('#book').top) >= 1`),
          t('tw-rise-reduced', 'with reduced motion it stays in place', `Math.abs(sim({ reduce: true }, () => box('#book').top) - sim({ reduce: true, hover: '#book' }, () => box('#book').top)) < .5`),
          t('tw-rise-colour', 'the colour still changes with reduced motion', `sim({ reduce: true }, () => css('#book', 'backgroundColor')) !== sim({ reduce: true, hover: '#book' }, () => css('#book', 'backgroundColor'))`),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'tailwind-themes',
    title: '25 · TW themes',
    heading: 'Mission 25 · One page, two themes',
    blurb: 'Build a small design system in one style tag: a brand colour, named roles and a dark theme that needs no dark: classes.',
    files: { 'index.html': themes },
    steps: [
      {
        title: 'Your brand colour',
        text: 'Add a token called --color-brand inside @theme. Then give the button bg-brand and a text colour that is readable on it.',
        hint: 'Choose a fairly dark colour, such as #6d28d9, and white text. Tailwind makes bg-brand as soon as the token exists.',
        solution: solution(themes1),
        tests: [
          t('tw-brand', 'the button uses bg-brand', `$('#toggle').classList.contains('bg-brand') && rgba(css('#toggle', 'backgroundColor'))[3] === 1`),
          t('tw-brand-contrast', 'its text is readable', `$('#toggle').classList.contains('bg-brand') && contrast('#toggle') >= 4.5`),
        ],
      },
      {
        title: 'Name the roles',
        text: 'Define --surface and --ink in :root, connect them with @theme inline as --color-surface and --color-ink, and use bg-surface and text-ink on #panel.',
        hint: 'There are two layers. `:root` holds the values, under names you choose. `@theme` turns a variable into classes, but only when its name starts with `--color-`. Let the second layer point at the first.',
        solution: solution(themes2),
        tests: [
          t('tw-roles', 'the panel uses bg-surface and text-ink', `['bg-surface', 'text-ink'].every(c => $('#panel').classList.contains(c)) && rgba(css('#panel', 'backgroundColor'))[3] === 1`),
          t('tw-roles-live', 'changing --surface changes the panel', `(() => { const p = $('#panel'), before = css(p, 'backgroundColor'); p.style.setProperty('--surface', 'rgb(1, 2, 3)'); const after = css(p, 'backgroundColor'); p.style.removeProperty('--surface'); return before !== after && after === 'rgb(1, 2, 3)' })()`),
        ],
      },
      {
        title: 'The dark values',
        text: 'Give --surface and --ink dark values under [data-theme=dark]. Do not add any dark: classes. To look at it, try data-theme="dark" on the main element, then take it out again.',
        hint: 'Same names, other values: a slate-900 surface and slate-100 ink. Put the block after :root.',
        solution: solution(themes3),
        tests: [
          t('tw-dark', 'the panel is dark and readable with data-theme="dark"', `sim({}, () => { const r = document.documentElement, was = r.dataset.theme; r.dataset.theme = 'dark'; const ok = lum(backdrop($('#panel'))) < .1 && contrast('#note') >= 4.5; if (was) r.dataset.theme = was; else delete r.dataset.theme; return ok })`),
          t('tw-dark-light', 'the light theme still works', `sim({}, () => { const r = document.documentElement, was = r.dataset.theme; r.dataset.theme = 'light'; const ok = lum(backdrop($('#panel'))) > .8 && contrast('#note') >= 4.5; if (was) r.dataset.theme = was; else delete r.dataset.theme; return ok })`),
          t('tw-dark-none', 'no dark: classes', `!classes().some(c => c.startsWith('dark:'))`),
        ],
      },
      {
        title: 'Boss check: the switch',
        text: 'Add a script tag. A click on #toggle switches data-theme on the html element (document.documentElement) between dark and light. Every click must change it.',
        hint: 'root.dataset.theme reads and writes data-theme. A ternary chooses the other value.',
        solution: solution(themes4),
        tests: [
          t('tw-switch', 'the first click makes it dark, the next one light', `(() => { const r = document.documentElement, was = r.dataset.theme; r.dataset.theme = 'light'; $('#toggle').click(); const a = r.dataset.theme; $('#toggle').click(); const b = r.dataset.theme; if (was) r.dataset.theme = was; else delete r.dataset.theme; return a === 'dark' && b === 'light' })()`),
          t('tw-switch-look', 'the panel changes with it', `sim({}, () => { const r = document.documentElement, was = r.dataset.theme; r.dataset.theme = 'light'; const a = css('#panel', 'backgroundColor'); $('#toggle').click(); const b = css('#panel', 'backgroundColor'); if (was) r.dataset.theme = was; else delete r.dataset.theme; return a !== b })`),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'tailwind-bugs',
    title: '26 · TW bugs',
    heading: 'Mission 26 · Tailwind bug hunt',
    blurb: 'Four bugs that catch nearly everyone who uses Tailwind. Each step has one to find and fix.',
    files: { 'index.html': bugs },
    steps: [
      {
        title: 'The invisible status',
        text: 'The "Online" label should be green, but white text on nothing is all there is. The class bg-brand is right, and the colour is in the theme. So why does Tailwind not make the class? Fix the theme, not the label.',
        hint: 'The first word of a token decides which classes you get. What does a colour token have to start with?',
        solution: solution(bugs1),
        tests: [
          t('tw-status', 'the label is green with readable text', `(() => { const [r, g, b, a] = rgba(css('#status', 'backgroundColor')); return a === 1 && g > r + 30 && g > b + 30 && contrast('#status') >= 4.5 })()`),
          t('tw-status-class', 'it still uses bg-brand', `$('#status').classList.contains('bg-brand') && rgba(css('#status', 'backgroundColor'))[3] === 1`),
        ],
      },
      {
        title: 'The missing dots',
        text: 'The file name has truncate, but it pushes the Open button out of the box. Which element refuses to get smaller? Fix it with one class.',
        hint: 'A flex child is never smaller than its content unless you allow it. The flex child here is #file-text, not the paragraph.',
        solution: solution(bugs2),
        tests: [
          t('tw-dots', 'the Open button is inside the box', `box('#file button').right <= box('#file').right`),
          t('tw-dots-shown', 'the name ends in three dots', `(() => { const p = $('#file p'); return css(p, 'textOverflow') === 'ellipsis' && p.scrollWidth > p.clientWidth })()`),
        ],
      },
      {
        title: 'The header that scrolls away',
        text: 'Scroll inside the list. "Today" has sticky top-0, but it leaves with the rest. Something between the header and the scrolling box is in the way.',
        hint: 'sticky holds on to the nearest parent with an overflow class. There is one too many.',
        solution: solution(bugs3),
        tests: [
          t('tw-sticky', '"Today" stays at the top while you scroll', `(() => { const s = $('#scroller'); s.scrollTop = 120; const gap = box('#sticky').top - box(s).top; s.scrollTop = 0; return Math.abs(gap) <= 3 })()`),
          t('tw-sticky-scrolls', 'the list still scrolls', `$('#scroller').scrollHeight > $('#scroller').clientHeight && ['auto', 'scroll'].includes(css('#scroller', 'overflowY'))`),
        ],
      },
      {
        title: 'Boss check: the lazy arrow',
        text: 'Hovering anywhere on the link should move the arrow to the right. Two things are wrong at once.',
        hint: 'First: whose hover should count, the arrow or the link? Second: a span is inline, and inline elements ignore movement.',
        solution: solution(bugs4),
        tests: [
          t('tw-arrow', 'hovering the link moves the arrow', `sim({ hover: '#link' }, () => box('#arrow').left) - sim({}, () => box('#arrow').left) >= 2`),
          t('tw-arrow-still', 'the arrow is still otherwise', `sim({}, () => css('#arrow', 'translate')) === 'none'`),
        ],
      },
    ],
  },
]
