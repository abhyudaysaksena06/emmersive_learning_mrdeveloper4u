// Tailwind lessons: whole pieces of real interfaces, built step by step.
import { checks } from './check.js'

const file = 'index.html'
const mode = 'tailwind'

export const buildNavbar = {
  id: 'build-navbar',
  title: 'Build it: a responsive navbar',
  minutes: 25,
  blocks: [
    { t: 'p', text: 'Nearly every site needs one, and nearly every tutorial version breaks somewhere: the menu cannot be reached with a keyboard, or it stays open after you turn your phone. In this lesson you build one that works.' },
    { t: 'h', text: 'Decide before you type' },
    { t: 'list', items: [
      'Phone: the logo, and a Menu button that opens the links below it',
      'From 768px: the logo on the left and the links in a row. No button',
      'One list of links in the HTML, not two copies. Two copies will be different within a month',
    ]},
    { t: 'h', text: 'The bar' },
    { t: 'code', lang: 'html', code: `<header class="border-b border-slate-200 bg-white">
  <nav aria-label="Main" class="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4 py-3">
    <a href="/" class="text-lg font-bold">Harbour</a>
    <button id="menu-button" type="button" aria-expanded="false" aria-controls="menu"
      class="rounded-lg px-3 py-2 font-medium hover:bg-slate-100 md:hidden">
      Menu
    </button>
    …
  </nav>
</header>`, explain: [
      'aria-label="Main" — tells a screen reader user which navigation this is',
      'max-w-6xl mx-auto — on a huge monitor the content stays together, while the border runs across',
      'flex-wrap — lets the open menu drop onto its own line on a phone',
      'md:hidden — the button is gone from 768px up',
    ]},
    { t: 'h', text: 'The links' },
    { t: 'code', lang: 'html', code: `<ul id="menu" class="hidden w-full flex-col gap-1 pt-3 data-open:flex
  md:flex md:w-auto md:flex-row md:gap-2 md:pt-0">
  <li><a href="/work" aria-current="page"
    class="block rounded-lg px-3 py-2 hover:bg-slate-100 aria-[current=page]:font-semibold aria-[current=page]:text-sky-700">Work</a></li>
  <li><a href="/about" class="block rounded-lg px-3 py-2 hover:bg-slate-100">About</a></li>
</ul>`, explain: [
      'hidden data-open:flex — closed at first, shown when the script adds data-open',
      'w-full — on a phone the menu takes its own row under the bar',
      'md:flex — always visible on wide screens, open or not',
      'aria-current="page" — marks the page you are on, for screen readers and for the style',
      'block — the whole line can be tapped, not just the word',
    ]},
    { t: 'h', text: 'The script' },
    { t: 'code', lang: 'js', code: `const button = document.querySelector('#menu-button');
const menu = document.querySelector('#menu');

function setOpen(open) {
  menu.toggleAttribute('data-open', open);
  button.setAttribute('aria-expanded', String(open));
}

button.addEventListener('click', () => setOpen(!menu.hasAttribute('data-open')));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.hasAttribute('data-open')) {
    setOpen(false);
    button.focus();
  }
});` },
    { t: 'p', text: 'The class list is not touched by the script at all. It changes the state, and Tailwind draws it. When you turn the phone and the screen gets wide, md:flex takes over and nothing has to be cleaned up.' },
    { t: 'tip', text: 'To keep the bar in view, add sticky top-0 z-40. On a phone it then always covers part of the screen, so keep it under about 60px.' },
  ],
  exercise: {
    task: 'Complete the navbar. Below 768px the links are hidden until the button is pressed, and pressing it again hides them. From 768px the links are always visible in a row and the button is gone. aria-expanded always tells the truth.',
    hint: 'List: hidden data-open:flex flex-col w-full md:flex md:flex-row md:w-auto. Button: md:hidden. Script: menu.toggleAttribute("data-open") returns true or false.',
    file, mode, widths: true,
    starter: `<nav aria-label="Main" class="flex flex-wrap items-center justify-between border-b px-4 py-3">
  <a href="#" class="font-bold">Harbour</a>
  <button id="button" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
  <ul id="menu">
    <li><a href="#">Work</a></li>
    <li><a href="#">Prices</a></li>
    <li><a href="#">About</a></li>
  </ul>
</nav>

<script>
  const button = document.querySelector('#button');
  const menu = document.querySelector('#menu');
  // open and close the menu here
</script>`,
    tests: checks('build-navbar', [
      ['on a phone the links are hidden at first', `sim({ w: 375 }, () => { if ($('#button').getAttribute('aria-expanded') === 'true') $('#button').click(); return $('#menu').offsetHeight === 0 && $('#button').offsetHeight > 0 })`],
      ['the button opens and closes them', `sim({ w: 375 }, () => { const h = () => $('#menu').offsetHeight > 0; if (h()) return false; $('#button').click(); const opened = h(); $('#button').click(); return opened && !h() })`],
      ['aria-expanded follows along', `(() => { const b = $('#button'), s = () => b.getAttribute('aria-expanded'); const first = s(); b.click(); const second = s(); b.click(); return first === 'false' && second === 'true' && s() === 'false' })()`],
      ['from 768px the links are in one row without the button', `sim({ w: 900 }, () => { const t = $$('#menu li').map(l => Math.round(box(l).top)); return $('#menu').offsetHeight > 0 && new Set(t).size === 1 && $('#button').offsetHeight === 0 })`],
      ['the logo and the links share a line on wide screens', `sim({ w: 900 }, () => box('#menu').left > box('nav > a').right && box('#menu').top < box('nav > a').bottom)`],
    ]),
    solution: `<nav aria-label="Main" class="flex flex-wrap items-center justify-between border-b px-4 py-3">
  <a href="#" class="font-bold">Harbour</a>
  <button id="button" type="button" aria-expanded="false" aria-controls="menu"
    class="rounded-lg px-3 py-2 font-medium hover:bg-slate-100 md:hidden">Menu</button>
  <ul id="menu" class="hidden w-full flex-col gap-1 pt-3 data-open:flex md:flex md:w-auto md:flex-row md:gap-2 md:pt-0">
    <li><a href="#" class="block rounded-lg px-3 py-2 hover:bg-slate-100">Work</a></li>
    <li><a href="#" class="block rounded-lg px-3 py-2 hover:bg-slate-100">Prices</a></li>
    <li><a href="#" class="block rounded-lg px-3 py-2 hover:bg-slate-100">About</a></li>
  </ul>
</nav>

<script>
  const button = document.querySelector('#button');
  const menu = document.querySelector('#menu');
  button.addEventListener('click', () => {
    const open = menu.toggleAttribute('data-open');
    button.setAttribute('aria-expanded', String(open));
  });
</script>`,
  },
}

export const buildLanding = {
  id: 'build-landing',
  title: 'Build it: a landing page',
  minutes: 30,
  blocks: [
    { t: 'p', text: 'A landing page has one job: help a visitor understand the offer and take one step. That makes it the most common freelance job, and good practice in spacing, type and responsive layout.' },
    { t: 'h', text: 'The order of a page that works' },
    { t: 'list', items: [
      'Hero: what it is, who it is for, and one button',
      'Proof: a number, a customer or a quote. Use real ones only',
      'Three benefits: what the visitor gets, not what the product has',
      'Questions people ask before they buy',
      'The same button again',
    ]},
    { t: 'h', text: 'A section you can repeat' },
    { t: 'code', lang: 'html', code: `<section class="px-4 py-16 sm:px-6 sm:py-24">
  <div class="mx-auto max-w-5xl">
    <h2 class="text-3xl font-bold tracking-tight text-balance">…</h2>
    <p class="mt-4 max-w-prose text-lg text-slate-600">…</p>
  </div>
</section>`, explain: [
      'px-4 sm:px-6 — the text never touches the edge of the screen',
      'py-16 sm:py-24 — generous space above and below. Beginners almost always use too little',
      'mx-auto max-w-5xl — every section has the same width, so the left edges line up',
    ]},
    { t: 'h', text: 'The hero' },
    { t: 'code', lang: 'html', code: `<section class="bg-slate-950 px-4 py-20 text-white sm:py-32">
  <div class="mx-auto max-w-3xl text-center">
    <h1 class="text-4xl font-extrabold tracking-tight text-balance sm:text-6xl">
      Invoices that send themselves
    </h1>
    <p class="mx-auto mt-6 max-w-xl text-lg text-slate-300 text-pretty">
      For freelancers who would rather work than chase payments.
    </p>
    <div class="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
      <a href="#start" class="w-full rounded-lg bg-sky-400 px-6 py-3 font-semibold text-slate-950 hover:bg-sky-300 sm:w-auto">Start free</a>
      <a href="#how" class="px-6 py-3 font-semibold hover:underline">See how it works</a>
    </div>
  </div>
</section>` },
    { t: 'p', text: 'One button is loud and one is quiet. If both shout, the visitor has to choose, and choosing is work.' },
    { t: 'h', text: 'Three benefits' },
    { t: 'code', lang: 'html', code: `<ul class="mt-12 grid gap-10 sm:grid-cols-3">
  <li>
    <h3 class="font-semibold">Paid nine days sooner</h3>
    <p class="mt-2 text-slate-600">Friendly reminders go out without you.</p>
  </li>
  …
</ul>` },
    { t: 'p', text: 'These do not need boxes, borders or icons. Space and type already separate them. Take away everything that does not help, and the page looks more expensive.' },
    { t: 'h', text: 'Before you show it to anyone' },
    { t: 'list', items: [
      'Read only the headings from top to bottom. Do they tell the story?',
      'Look at it at 360px and at 1440px, and zoom to 200%',
      'Press Tab through the page. Can you see where you are at every step?',
      'Replace every "Lorem ipsum" with real words. Layouts that only work with fake text do not work',
    ]},
    { t: 'tip', text: 'Squint until the page is blurry. The heading and the main button should still be the first things you notice.' },
  ],
  exercise: {
    task: 'Build a hero and a benefits section from this content. The heading is at least 32px on a phone and bigger from 640px. The main link looks like a button that is at least 44px tall. The benefits are stacked on a phone and in three columns from 640px. Nothing sticks out at 360px.',
    hint: 'Hero: px-4 py-20 text-center. h1: text-4xl sm:text-6xl font-extrabold. Link: inline-block rounded-lg bg-sky-700 px-6 py-3 text-white. List: grid gap-10 sm:grid-cols-3.',
    file, mode, widths: true,
    starter: `<section id="hero">
  <h1>Invoices that send themselves</h1>
  <p>For freelancers who would rather work than chase payments.</p>
  <a id="cta" href="#start">Start free</a>
</section>

<section id="benefits">
  <h2>Why people switch</h2>
  <ul>
    <li><h3>Paid sooner</h3><p>Friendly reminders go out without you.</p></li>
    <li><h3>No spreadsheets</h3><p>Every invoice and receipt is in one place.</p></li>
    <li><h3>Ready for tax day</h3><p>Send your accountant one link.</p></li>
  </ul>
</section>`,
    tests: checks('build-landing', [
      ['the heading is at least 32px on a phone, and bigger later', `sim({ w: 360 }, () => px('h1', 'fontSize')) >= 32 && sim({ w: 800 }, () => px('h1', 'fontSize')) > sim({ w: 360 }, () => px('h1', 'fontSize'))`],
      ['the main link looks like a button, at least 44px tall', `box('#cta').height >= 44 && rgba(css('#cta', 'backgroundColor'))[3] > 0 && px('#cta', 'paddingLeft') >= 12 && contrast('#cta') >= 4.5`],
      ['both sections have space around them', `['#hero', '#benefits'].every(s => px(s, 'paddingTop') >= 40 && px(s, 'paddingLeft') >= 12)`],
      ['benefits are stacked on a phone', `sim({ w: 360 }, () => new Set($$('li').map(l => Math.round(box(l).left))).size === 1)`],
      ['benefits are in three columns from 640px', `sim({ w: 640 }, () => new Set($$('li').map(l => Math.round(box(l).top))).size === 1)`],
      ['all text is readable and nothing sticks out at 360px', `$$('h1, h2, h3, p').every(e => contrast(e) >= 4.5) && sim({ w: 360 }, () => { const edge = document.documentElement.getBoundingClientRect().left + 361; return $$('h1, h2, h3, p, a').every(e => box(e).right <= edge) })`],
    ]),
    solution: `<section id="hero" class="bg-slate-950 px-4 py-20 text-center text-white sm:py-32">
  <h1 class="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-balance sm:text-6xl">Invoices that send themselves</h1>
  <p class="mx-auto mt-6 max-w-xl text-lg text-slate-300 text-pretty">For freelancers who would rather work than chase payments.</p>
  <a id="cta" href="#start" class="mt-10 inline-block rounded-lg bg-sky-400 px-6 py-3 font-semibold text-slate-950 hover:bg-sky-300">Start free</a>
</section>

<section id="benefits" class="px-4 py-16 sm:px-6 sm:py-24">
  <div class="mx-auto max-w-5xl">
    <h2 class="text-3xl font-bold tracking-tight">Why people switch</h2>
    <ul class="mt-12 grid gap-10 sm:grid-cols-3">
      <li><h3 class="font-semibold">Paid sooner</h3><p class="mt-2 text-slate-600">Friendly reminders go out without you.</p></li>
      <li><h3 class="font-semibold">No spreadsheets</h3><p class="mt-2 text-slate-600">Every invoice and receipt is in one place.</p></li>
      <li><h3 class="font-semibold">Ready for tax day</h3><p class="mt-2 text-slate-600">Send your accountant one link.</p></li>
    </ul>
  </div>
</section>`,
  },
}

export const buildDashboard = {
  id: 'build-dashboard',
  title: 'Build it: a dashboard shell',
  minutes: 25,
  blocks: [
    { t: 'p', text: 'Admin panels, analytics, booking systems: a large share of paid frontend work happens inside a layout like this one. The hard part is not the colours. It is who scrolls, who shrinks, and what happens on a phone.' },
    { t: 'h', text: 'The frame' },
    { t: 'code', lang: 'html', code: `<div class="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
  <aside class="border-b border-slate-200 p-4 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-b-0">
    <nav aria-label="Main">…</nav>
  </aside>
  <main class="min-w-0 p-4 lg:p-8">…</main>
</div>`, explain: [
      'lg:grid-cols-[16rem_1fr] — a 256px sidebar, and the rest for the content',
      'lg:sticky lg:top-0 lg:h-dvh — the sidebar stays while the page scrolls',
      'lg:overflow-y-auto — a long menu scrolls inside the sidebar',
      'min-w-0 — without it, one wide table in main pushes the whole page wider than the screen',
    ]},
    { t: 'p', text: 'The page itself scrolls, not a box inside it. That keeps pull to refresh, find in page and the phone\'s address bar working as people expect.' },
    { t: 'h', text: 'The sidebar on a phone' },
    { t: 'p', text: 'With four links or fewer, show them in a row at the top that scrolls sideways: flex gap-1 overflow-x-auto lg:flex-col. With more, use a menu button as in the navbar lesson.' },
    { t: 'h', text: 'Numbers at a glance' },
    { t: 'code', lang: 'html', code: `<dl class="grid grid-cols-2 gap-4 xl:grid-cols-4">
  <div class="rounded-xl border border-slate-200 p-4">
    <dt class="text-sm text-slate-600">Orders today</dt>
    <dd class="mt-1 text-2xl font-semibold tabular-nums">128</dd>
    <dd class="mt-1 text-sm text-emerald-700">↑ 12% since yesterday</dd>
  </div>
  …
</dl>`, explain: [
      'dl, dt and dd — a list of names and values, which is exactly what this is',
      'tabular-nums — all digits are equally wide, so a number that updates does not wobble',
      '↑ 12% — the arrow says "up" even to someone who cannot see the green',
    ]},
    { t: 'h', text: 'Quiet by default' },
    { t: 'p', text: 'People look at this screen all day. Use grey for nearly everything and keep colour for what needs attention. If six cards have six bright colours, none of them says anything.' },
    { t: 'tip', text: 'Design the busiest and the emptiest version of the screen: a customer with 14 digit revenue, and a brand new account with nothing in it.' },
  ],
  exercise: {
    task: 'Build the shell. From 1024px the menu is a column of 200 to 300px on the left that stays in place while the page scrolls, and the content takes the rest. Below that, the menu is above the content. The four numbers are in two columns on a phone and four from 1280px. The wide table must not push the page wider.',
    hint: 'Shell: lg:grid lg:grid-cols-[16rem_1fr]. Aside: lg:sticky lg:top-0 lg:h-dvh. Main: min-w-0. Stats: grid grid-cols-2 xl:grid-cols-4. Table wrapper: overflow-x-auto.',
    file, mode, widths: true,
    starter: `<div id="shell">
  <aside class="bg-slate-100 p-4">
    <nav aria-label="Main"><a href="#">Orders</a></nav>
  </aside>
  <main class="p-4">
    <dl id="stats">
      <div class="rounded-lg border p-3"><dt>Orders</dt><dd>128</dd></div>
      <div class="rounded-lg border p-3"><dt>Revenue</dt><dd>£4,310</dd></div>
      <div class="rounded-lg border p-3"><dt>Refunds</dt><dd>3</dd></div>
      <div class="rounded-lg border p-3"><dt>Visitors</dt><dd>2,041</dd></div>
    </dl>
    <div id="table">
      <div class="h-40 w-[1500px] bg-linear-to-r from-sky-100 to-sky-400">A very wide table</div>
    </div>
  </main>
</div>`,
    tests: checks('build-dashboard', [
      ['at 1024px the menu is a column of 200 to 300px on the left', `sim({ w: 1024 }, () => { const a = box('aside'), m = box('main'); return a.width >= 200 && a.width <= 300 && m.left >= a.right - 1 && m.top < a.bottom })`],
      ['the menu stays in place while the page scrolls', `sim({ w: 1024 }, () => ['sticky', 'fixed'].includes(css('aside', 'position')) && css('aside', 'top') === '0px')`],
      ['on a phone the menu is above the content', `sim({ w: 375 }, () => box('main').top >= box('aside').bottom - 1)`],
      ['the numbers are in 2 columns, then 4 from 1280px', `sim({ w: 375 }, () => css('#stats', 'gridTemplateColumns').split(' ').length === 2 && css('#stats', 'display') === 'grid') && sim({ w: 1280 }, () => css('#stats', 'gridTemplateColumns').split(' ').length === 4)`],
      ['the wide table scrolls inside its own box', `['auto', 'scroll'].includes(css('#table', 'overflowX')) && [375, 1024].every(w => sim({ w }, () => box('main').right <= box('#shell').right + 1 && box('#table').right <= box('#shell').right + 1))`],
    ]),
    solution: `<div id="shell" class="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
  <aside class="bg-slate-100 p-4 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
    <nav aria-label="Main"><a href="#" class="block rounded-lg px-3 py-2 hover:bg-slate-200">Orders</a></nav>
  </aside>
  <main class="min-w-0 p-4 lg:p-8">
    <dl id="stats" class="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <div class="rounded-lg border p-3"><dt>Orders</dt><dd class="text-2xl font-semibold tabular-nums">128</dd></div>
      <div class="rounded-lg border p-3"><dt>Revenue</dt><dd class="text-2xl font-semibold tabular-nums">£4,310</dd></div>
      <div class="rounded-lg border p-3"><dt>Refunds</dt><dd class="text-2xl font-semibold tabular-nums">3</dd></div>
      <div class="rounded-lg border p-3"><dt>Visitors</dt><dd class="text-2xl font-semibold tabular-nums">2,041</dd></div>
    </dl>
    <div id="table" class="mt-6 overflow-x-auto">
      <div class="h-40 w-[1500px] bg-linear-to-r from-sky-100 to-sky-400">A very wide table</div>
    </div>
  </main>
</div>`,
  },
}

export const buildDataList = {
  id: 'build-data-list',
  title: 'Build it: tables, empty & loading states',
  minutes: 22,
  blocks: [
    { t: 'p', text: 'A list of orders has at least four looks: full, loading, empty and failed. Designs usually show one. The person who builds the other three without being asked is the one everybody wants on the team.' },
    { t: 'h', text: 'A table that is easy to read' },
    { t: 'code', lang: 'html', code: `<div class="overflow-x-auto rounded-xl border border-slate-200">
  <table class="w-full text-left text-sm">
    <caption class="sr-only">Orders from this week</caption>
    <thead class="bg-slate-50 text-slate-600">
      <tr>
        <th scope="col" class="px-4 py-3 font-medium">Customer</th>
        <th scope="col" class="px-4 py-3 font-medium">Status</th>
        <th scope="col" class="px-4 py-3 text-right font-medium">Total</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200">
      <tr class="hover:bg-slate-50">
        <td class="px-4 py-3 font-medium">Ada Lovelace</td>
        <td class="px-4 py-3">Paid</td>
        <td class="px-4 py-3 text-right tabular-nums">£128.00</td>
      </tr>
    </tbody>
  </table>
</div>`, explain: [
      'overflow-x-auto — on a phone the table scrolls sideways inside its box',
      'divide-y — a line between the rows, but not above the first or below the last',
      'text-right tabular-nums — the decimal points line up, so amounts are easy to compare',
      'scope="col" — tells a screen reader which cells this heading belongs to',
    ]},
    { t: 'p', text: 'A box that scrolls should also be reachable with the keyboard. Add tabindex="0", role="region" and an aria-label to it when the table can be wider than the screen.' },
    { t: 'h', text: 'On a phone, maybe not a table' },
    { t: 'p', text: 'If people compare rows, keep the table and let it scroll. If they look for one order and open it, a stack of cards is nicer. Hiding the less important columns with hidden md:table-cell is a good middle way.' },
    { t: 'h', text: 'Loading' },
    { t: 'code', lang: 'html', code: `<div role="status" class="space-y-3 motion-safe:animate-pulse">
  <span class="sr-only">Loading orders…</span>
  <div class="h-4 w-3/4 rounded bg-slate-200"></div>
  <div class="h-4 w-1/2 rounded bg-slate-200"></div>
</div>` },
    { t: 'p', text: 'Grey shapes in the size of the real content, called a skeleton, keep the page from jumping when the data arrives. If loading usually takes less than about a third of a second, show nothing: a flash of grey is worse.' },
    { t: 'h', text: 'Empty and failed' },
    { t: 'code', lang: 'html', code: `<div class="grid justify-items-center gap-2 rounded-xl border border-dashed border-slate-300 px-6 py-16 text-center">
  <h3 class="font-semibold">No orders yet</h3>
  <p class="max-w-sm text-slate-600">Share your shop link and the first one will show up here.</p>
  <button class="mt-2 rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white">Copy shop link</button>
</div>` },
    { t: 'p', text: 'An empty state says what belongs here and gives one next step. A failed state says what went wrong in plain words and offers a Try again button. "No results for this filter" is a third case, and there the helpful button is Clear filter.' },
    { t: 'tip', text: 'To see your states, make a page that shows all four next to each other. You will use it more often than you think.' },
  ],
  exercise: {
    task: 'Finish the table. It scrolls inside its own box on a phone. Cells have padding, rows have a line between them, and totals are aligned right with digits of equal width. The Email column is only shown from 768px. The placeholder bars pulse, but not for people who prefer reduced motion.',
    hint: 'Wrapper: overflow-x-auto. tbody: divide-y. Totals: text-right tabular-nums. Email cells: hidden md:table-cell. Bars: motion-safe:animate-pulse.',
    file, mode, widths: true,
    starter: `<div id="wrap">
  <table class="w-full text-left text-sm">
    <thead>
      <tr><th scope="col">Customer</th><th scope="col" class="email">Email</th><th scope="col" class="total">Total</th></tr>
    </thead>
    <tbody>
      <tr><td>Ada Lovelace</td><td class="email">ada@example.com</td><td class="total">£128.00</td></tr>
      <tr><td>Grace Hopper</td><td class="email">grace@example.com</td><td class="total">£9.50</td></tr>
      <tr><td>Alan Turing</td><td class="email">alan@example.com</td><td class="total">£1,204.75</td></tr>
    </tbody>
  </table>
</div>

<div id="loading" class="mt-8 space-y-3">
  <div class="h-4 w-3/4 rounded bg-slate-200"></div>
  <div class="h-4 w-1/2 rounded bg-slate-200"></div>
</div>`,
    tests: checks('build-data-list', [
      ['the wrapper scrolls sideways', `['auto', 'scroll'].includes(css('#wrap', 'overflowX'))`],
      ['every cell has padding', `$$('td, th').filter(c => css(c, 'display') !== 'none').every(c => px(c, 'paddingLeft') >= 8 && px(c, 'paddingTop') >= 6)`],
      ['there is a line between the rows', `$$('tbody tr').slice(0, 2).every((r, i) => [r, ...r.children].some(e => px(e, 'borderBottomWidth') > 0) || [$$('tbody tr')[i + 1], ...$$('tbody tr')[i + 1].children].some(e => px(e, 'borderTopWidth') > 0))`],
      ['totals are on the right, with equal digits', `$$('.total').every(c => ['right', 'end'].includes(css(c, 'textAlign'))) && $$('td.total').every(c => css(c, 'fontVariantNumeric').includes('tabular-nums'))`],
      ['Email is hidden on a phone and shown from 768px', `sim({ w: 375 }, () => $$('.email').every(c => css(c, 'display') === 'none')) && sim({ w: 768 }, () => $$('.email').every(c => css(c, 'display') === 'table-cell'))`],
      ['the bars pulse, except with reduced motion', `(() => { const on = () => $$('#loading, #loading *').some(e => css(e, 'animationName') !== 'none'); return sim({ motion: true }, on) && !sim({ motion: true, reduce: true }, on) })()`],
    ]),
    solution: `<div id="wrap" class="overflow-x-auto rounded-xl border border-slate-200">
  <table class="w-full text-left text-sm">
    <thead class="bg-slate-50 text-slate-600">
      <tr><th scope="col" class="px-4 py-3">Customer</th><th scope="col" class="email hidden px-4 py-3 md:table-cell">Email</th><th scope="col" class="total px-4 py-3 text-right">Total</th></tr>
    </thead>
    <tbody class="divide-y divide-slate-200">
      <tr><td class="px-4 py-3">Ada Lovelace</td><td class="email hidden px-4 py-3 md:table-cell">ada@example.com</td><td class="total px-4 py-3 text-right tabular-nums">£128.00</td></tr>
      <tr><td class="px-4 py-3">Grace Hopper</td><td class="email hidden px-4 py-3 md:table-cell">grace@example.com</td><td class="total px-4 py-3 text-right tabular-nums">£9.50</td></tr>
      <tr><td class="px-4 py-3">Alan Turing</td><td class="email hidden px-4 py-3 md:table-cell">alan@example.com</td><td class="total px-4 py-3 text-right tabular-nums">£1,204.75</td></tr>
    </tbody>
  </table>
</div>

<div id="loading" class="mt-8 space-y-3 motion-safe:animate-pulse">
  <div class="h-4 w-3/4 rounded bg-slate-200"></div>
  <div class="h-4 w-1/2 rounded bg-slate-200"></div>
</div>`,
  },
}

export const buildOverlays = {
  id: 'build-overlays',
  title: 'Build it: dialogs, menus & toasts',
  minutes: 22,
  blocks: [
    { t: 'p', text: 'Things that float above the page used to need big libraries. Today the browser handles the difficult parts, and you only add the classes.' },
    { t: 'h', text: 'A dialog' },
    { t: 'code', lang: 'html', code: `<dialog id="confirm" aria-labelledby="confirm-title"
  class="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl p-6 shadow-xl backdrop:bg-black/50">
  <h2 id="confirm-title" class="text-lg font-semibold">Delete this project?</h2>
  <p class="mt-2 text-slate-600">You cannot undo this.</p>
  <div class="mt-6 flex justify-end gap-3">
    <button type="button" data-close class="rounded-lg px-4 py-2 hover:bg-slate-100">Keep it</button>
    <button type="button" class="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white">Delete</button>
  </div>
</dialog>`, explain: [
      'm-auto — centres it. Preflight removes the browser\'s own margin, so you have to add it back',
      'w-[calc(100%-2rem)] max-w-md — leaves 16px on each side of a phone, and stops growing at 448px',
      'backdrop:bg-black/50 — the dark layer behind it',
      'aria-labelledby — the dialog is announced with its title',
    ]},
    { t: 'code', lang: 'js', code: `openButton.addEventListener('click', () => dialog.showModal());
dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());` },
    { t: 'p', text: 'showModal() does a lot for you. It puts the dialog on top of everything, makes the rest of the page unreachable, closes on Escape, and returns the focus to the button that opened it. dialog.show() does none of that.' },
    { t: 'p', text: 'Never add flex or grid straight to a dialog: it would override the rule that hides it while it is closed. Write open:grid, or put a div inside.' },
    { t: 'h', text: 'A menu with popover' },
    { t: 'code', lang: 'html', code: `<button type="button" popovertarget="account" class="[anchor-name:--account]">Account</button>

<div id="account" popover
  class="inset-auto m-0 mt-2 w-56 rounded-xl border border-slate-200 p-2 shadow-lg
    [position-anchor:--account] [position-area:bottom_span-right]">
  <a href="/settings" class="block rounded-lg px-3 py-2 hover:bg-slate-100">Settings</a>
  <a href="/logout" class="block rounded-lg px-3 py-2 hover:bg-slate-100">Log out</a>
</div>`, explain: [
      'popovertarget — opens and closes the element with that id. No script',
      'popover — hidden until opened. It closes on Escape and when you click somewhere else',
      '[position-area:bottom_span-right] — CSS anchor positioning: below the button, lined up with its left edge',
      'inset-auto m-0 — switches off the default position in the middle of the screen',
    ]},
    { t: 'p', text: 'Anchor positioning is the newest part here. Browsers from before 2026 may not have it, so check caniuse.com against your visitors. Without it the menu still opens, only not next to its button.' },
    { t: 'h', text: 'A toast' },
    { t: 'code', lang: 'html', code: `<div role="status" class="fixed inset-x-4 bottom-4 z-50 sm:left-auto sm:w-80">
  <p class="rounded-lg bg-slate-900 px-4 py-3 text-white shadow-lg">Link copied</p>
</div>` },
    { t: 'p', text: 'The element with role="status" has to be on the page from the start, and empty. A screen reader announces text that appears in it later. Do not put anything important in a toast: people look away, and it is gone.' },
    { t: 'tip', text: 'Ask yourself whether you need a dialog at all. "Delete" with an Undo in a toast is often faster and kinder than "Are you sure?"' },
  ],
  exercise: {
    task: 'Finish the dialog. The Delete project button opens it as a modal, and Keep it closes it. It is centred, has padding and rounded corners, leaves space at the sides of a phone, and has a dark, see-through backdrop.',
    hint: 'Classes: m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl p-6 backdrop:bg-black/50. Script: dialog.showModal() and dialog.close().',
    file, mode,
    starter: `<button id="open" type="button" class="rounded-lg bg-red-700 px-4 py-2 text-white">Delete project</button>

<dialog id="dialog" aria-labelledby="title">
  <h2 id="title" class="text-lg font-semibold">Delete this project?</h2>
  <p>You cannot undo this.</p>
  <button id="keep" type="button" class="mt-4 rounded-lg border px-4 py-2">Keep it</button>
</dialog>

<script>
  const dialog = document.querySelector('#dialog');
  // open and close it here
</script>`,
    tests: checks('build-overlays', [
      ['the button opens it as a modal', `(() => { const d = $('#dialog'); if (d.open) d.close(); $('#open').click(); const ok = d.matches(':modal'); if (d.open) d.close(); return ok })()`],
      ['Keep it closes it', `(() => { const d = $('#dialog'); if (!d.open) $('#open').click(); const was = d.open; $('#keep').click(); const ok = was && !d.open; if (d.open) d.close(); return ok })()`],
      ['it is centred', `(() => { const d = $('#dialog'); if (!d.open) d.showModal(); const b = box(d), mid = (b.left + b.right) / 2; d.close(); return b.width > 0 && Math.abs(mid - document.documentElement.clientWidth / 2) < 3 })()`],
      ['it has padding and rounded corners', `px('#dialog', 'paddingTop') >= 16 && px('#dialog', 'borderTopLeftRadius') >= 6`],
      // a pixel max-width such as max-w-md is wider than a phone, so leave it out and add a lot of content
      ['it leaves space at the sides of a phone', `(() => { const d = $('#dialog'), wide = document.createElement('div'); wide.style.width = '3000px'; if (/^[\\d.]+px$/.test(css(d, 'maxWidth'))) d.style.maxWidth = 'none'; d.append(wide); d.showModal(); const ok = box(d).width <= document.documentElement.clientWidth - 24; d.close(); wide.remove(); d.style.maxWidth = ''; return ok })()`],
      ['the backdrop is dark and see-through', `(() => { const d = $('#dialog'); d.showModal(); const [r, g, b, a] = rgba(getComputedStyle(d, '::backdrop').backgroundColor); d.close(); return a >= .3 && a < 1 && r + g + b < 250 })()`],
    ]),
    solution: `<button id="open" type="button" class="rounded-lg bg-red-700 px-4 py-2 text-white">Delete project</button>

<dialog id="dialog" aria-labelledby="title" class="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl p-6 shadow-xl backdrop:bg-black/50">
  <h2 id="title" class="text-lg font-semibold">Delete this project?</h2>
  <p class="mt-2 text-slate-600">You cannot undo this.</p>
  <button id="keep" type="button" class="mt-4 rounded-lg border px-4 py-2">Keep it</button>
</dialog>

<script>
  const dialog = document.querySelector('#dialog');
  document.querySelector('#open').addEventListener('click', () => dialog.showModal());
  document.querySelector('#keep').addEventListener('click', () => dialog.close());
</script>`,
  },
}

export const designToCode = {
  id: 'design-to-code',
  title: 'From a design to classes',
  minutes: 22,
  blocks: [
    { t: 'p', text: 'At work someone hands you a Figma file or a screenshot and says "can you build this?". Doing that quickly and accurately is a skill of its own, and many take-home tests for frontend jobs are exactly this.' },
    { t: 'h', text: 'Work from big to small' },
    { t: 'list', items: [
      '1. Boxes: draw rectangles around the groups. Each one is an element, and you see what is a row and what is a column',
      '2. HTML: write the real content with the right elements, and no classes yet',
      '3. Layout: flex, grid, widths and gaps, until everything is in the right place',
      '4. Type: sizes, weights and line heights',
      '5. Colour, borders, corners and shadows',
      '6. States and small screens, which the design often does not show',
    ]},
    { t: 'p', text: 'Most people start with step 5 because it is fun. Then they redo it after changing the layout.' },
    { t: 'h', text: 'Turn pixels into steps' },
    { t: 'p', text: 'Divide by 4. A 24px padding is p-6, a 40px avatar is size-10. If the design says 23px, somebody dragged it by hand: use p-6. Ask before you write p-[23px].' },
    { t: 'list', items: [
      'Text: 12 text-xs, 14 text-sm, 16 text-base, 18 text-lg, 20 text-xl, 24 text-2xl, 30 text-3xl, 36 text-4xl',
      'Corners: 4 rounded-sm, 6 rounded-md, 8 rounded-lg, 12 rounded-xl, 16 rounded-2xl',
      'Weights: 400 font-normal, 500 font-medium, 600 font-semibold, 700 font-bold',
      'Line height 24px on 14px text: text-sm/6',
    ]},
    { t: 'h', text: 'Ask what the picture does not say' },
    { t: 'list', items: [
      'What happens with a very long name, or with no photo?',
      'What does it look like on a phone, and in between?',
      'Which parts can be clicked, and what do hover and focus look like?',
      'Are these existing colours of the project, or new ones?',
    ]},
    { t: 'p', text: 'Asking three good questions before you start looks professional. Finding the answers on the last day does not.' },
    { t: 'h', text: 'Compare honestly' },
    { t: 'p', text: 'Put your page and the design next to each other at the same width. Look at one thing at a time: first all left edges, then all gaps, then all text sizes. DevTools shows the measured size of any element when you hover it with the inspector.' },
    { t: 'p', text: 'AI tools can turn a screenshot into Tailwind code in seconds. The result usually looks right and is often wrong underneath: divs instead of buttons, fixed widths, no focus styles. Use it as a first draft, and go through the six steps above to check it.' },
    { t: 'tip', text: 'Pick one small part of a site you admire each week, and rebuild it from a screenshot. Ten of those teach you more than ten tutorials.' },
  ],
  exercise: {
    task: 'Build this from the written design. The card is 320px wide with 24px padding, 16px corners and a 1px border. The avatar is a 56px circle. The name is 18px and semi-bold, 16px to the right of the avatar. The role is 14px and grey. The Follow button is full width, 40px tall, 24px below, with 8px corners.',
    hint: 'Divide by 4: w-80 p-6 rounded-2xl border, size-14 rounded-full, gap-4, text-lg font-semibold, text-sm, mt-6 h-10 w-full rounded-lg.',
    file, mode,
    starter: `<article id="card">
  <div id="top">
    <div id="avatar" class="bg-sky-300"></div>
    <div>
      <h3>Ada Lovelace</h3>
      <p>Mathematician</p>
    </div>
  </div>
  <button type="button" class="bg-slate-900 text-white">Follow</button>
</article>`,
    tests: checks('design-to-code', [
      ['the card: 320px wide, 24px padding, 16px corners, 1px border', `box('#card').width === 320 && ['Top', 'Right', 'Bottom', 'Left'].every(d => px('#card', 'padding' + d) === 24) && px('#card', 'borderTopLeftRadius') === 16 && px('#card', 'borderTopWidth') === 1`],
      ['the avatar: a 56px circle', `box('#avatar').width === 56 && box('#avatar').height === 56 && px('#avatar', 'borderTopLeftRadius') >= 28`],
      ['the name: 18px, semi-bold, 16px beside the avatar', `px('h3', 'fontSize') === 18 && css('h3', 'fontWeight') === '600' && Math.abs(box('h3').left - box('#avatar').right - 16) < 1`],
      ['the role: 14px, softer than the name and readable', `px('p', 'fontSize') === 14 && contrast('p') < contrast('h3') && contrast('p') >= 4.5`],
      ['the button: full width, 40px tall, 24px below, 8px corners', `Math.abs(box('button').width - 270) < 1 && box('button').height === 40 && Math.abs(box('button').top - box('#top').bottom - 24) < 1 && px('button', 'borderTopLeftRadius') === 8`],
    ]),
    solution: `<article id="card" class="w-80 rounded-2xl border border-slate-200 p-6">
  <div id="top" class="flex items-center gap-4">
    <div id="avatar" class="size-14 shrink-0 rounded-full bg-sky-300"></div>
    <div>
      <h3 class="text-lg font-semibold text-slate-900">Ada Lovelace</h3>
      <p class="text-sm text-slate-600">Mathematician</p>
    </div>
  </div>
  <button type="button" class="mt-6 h-10 w-full rounded-lg bg-slate-900 font-medium text-white hover:bg-slate-700">Follow</button>
</article>`,
  },
}
