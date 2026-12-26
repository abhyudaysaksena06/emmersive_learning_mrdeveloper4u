// Tailwind lessons: flex, grid, position, images, breakpoints and container queries.
import { checks } from './check.js'

const file = 'index.html'
const mode = 'tailwind'

export const flexGrid = {
  id: 'flex-grid-tw',
  title: 'Layout utilities: flex & grid',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Everything from the CSS flexbox and grid lessons is here with shorter names. display: flex is flex, align-items: center is items-center, justify-content: space-between is justify-between. The thinking stays the same: the parent arranges, the children are arranged.' },
    { t: 'h', text: 'Four layouts you will write every week' },
    { t: 'code', lang: 'html', code: `<!-- 1. A bar: logo on the left, links on the right -->
<nav class="flex items-center justify-between px-6 py-3">
  <strong>Logo</strong>
  <div class="flex gap-6"><a href="#">Work</a><a href="#">About</a></div>
</nav>

<!-- 2. Something in the middle of the screen -->
<div class="grid min-h-dvh place-items-center">
  <p>Loading…</p>
</div>

<!-- 3. Cards that get more columns as the screen grows -->
<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
  <article>One</article><article>Two</article><article>Three</article>
</div>

<!-- 4. A sidebar next to the content -->
<div class="flex">
  <aside class="w-64 shrink-0">Menu</aside>
  <main class="min-w-0 flex-1">Content</main>
</div>`, explain: [
      'items-center — lines children up on the cross axis, so their middles match in a row',
      'justify-between — pushes the first child to the start and the last to the end',
      'place-items-center — centres in both directions with one class',
      'sm:grid-cols-2 — two equal columns from 640px up. Before that, one column',
      'shrink-0 — the sidebar keeps its width when space is short',
      'min-w-0 flex-1 — the content takes the rest, and may shrink below its natural width',
    ]},
    { t: 'h', text: 'Flex or grid?' },
    { t: 'p', text: 'Use flex when the content decides the sizes, such as a row of buttons or tags. Use grid when you decide the columns, such as a page of equal cards. If you are adding widths to flex children so that they line up, you wanted grid.' },
    { t: 'h', text: 'Let things wrap' },
    { t: 'p', text: 'A flex row does not wrap unless you say so. A list of tags that fits on your laptop will stick out of a phone. Add flex-wrap to any row that could grow.' },
    { t: 'h', text: 'When a layout misbehaves' },
    { t: 'list', items: [
      'Nothing happens: the class is on the child instead of the parent, or flex itself is missing',
      'A long word pushes the page sideways: add min-w-0 to the flex child that holds it',
      'The same in a grid with one column: write grid-cols-1. A bare grid grows to fit its longest word',
      'An icon gets squashed: add shrink-0 to it',
      'Children are strangely tall: they stretch by default, so add items-start',
    ]},
    { t: 'tip', text: 'Add outline-2 outline-red-500 to the parent while you debug. An outline takes no space, so it shows you the box without moving anything.' },
  ],
  exercise: {
    task: 'Build a pricing section. On a phone the three cards sit under each other. From 768px up they sit side by side in three equal columns. Keep a gap between them and highlight the middle card with a ring.',
    hint: 'On #plans: grid gap-6 md:grid-cols-3. On the middle card: ring-2 ring-indigo-500.',
    file, mode, widths: true,
    starter: `<div id="plans">
  <article class="rounded-xl border p-6">Basic</article>
  <article class="rounded-xl border p-6">Pro</article>
  <article class="rounded-xl border p-6">Team</article>
</div>`,
    tests: checks('flex-grid-tw', [
      ['on a phone the cards are stacked', `sim({ w: 375 }, () => { const [a, b] = $$('article').map(box); return b.top >= a.bottom })`],
      ['at 768px they sit in one row', `sim({ w: 768 }, () => new Set($$('article').map(a => Math.round(box(a).left))).size === 3 && Math.abs(box($$('article')[0]).top - box($$('article')[2]).top) < 20)`],
      ['the columns are equally wide', `sim({ w: 1024 }, () => { const w = $$('article').map(a => a.offsetWidth); return Math.max(...w) - Math.min(...w) < 2 })`],
      ['there is a gap between the cards', `sim({ w: 375 }, () => { const [a, b] = $$('article').map(box); return b.top - a.bottom >= 8 })`],
      ['the middle card has a ring and the others do not', `(() => { const [a, b, c] = $$('article').map(e => css(e, 'boxShadow')); return /0px 0px 0px [1-9]/.test(b) && a !== b && c !== b })()`],
    ]),
    solution: `<div id="plans" class="grid gap-6 p-4 md:grid-cols-3">
  <article class="rounded-xl border p-6">Basic</article>
  <article class="rounded-xl border p-6 ring-2 ring-indigo-500">Pro</article>
  <article class="rounded-xl border p-6">Team</article>
</div>`,
  },
}

export const gridPlacement = {
  id: 'grid-placement',
  title: 'Grid in depth: spans, auto-fit & subgrid',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Equal columns are only the start. Real dashboards mix wide and narrow tiles, and real card lists have to line up even when their text is not the same length. Three grid ideas cover nearly all of it.' },
    { t: 'h', text: 'Tiles that take more than one cell' },
    { t: 'code', lang: 'html', code: `<div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
  <section class="col-span-2 lg:row-span-2">Revenue chart</section>
  <section>Orders</section>
  <section>Refunds</section>
  <section class="col-span-2">Latest customers</section>
</div>`, explain: [
      'col-span-2 — this tile is two columns wide',
      'lg:row-span-2 — on large screens it is also two rows tall',
      'col-span-full — not used here, but it means "the whole row", whatever the number of columns',
    ]},
    { t: 'p', text: 'You can also place a tile exactly: col-start-2 starts it at the second line, and -col-end-1 ends it at the last one.' },
    { t: 'h', text: 'Columns without breakpoints' },
    { t: 'p', text: 'Often you do not care how many columns there are, only that no card gets narrower than, say, 220px. Say exactly that, and the browser works out the rest.' },
    { t: 'code', lang: 'html', code: `<ul class="grid grid-cols-[repeat(auto-fill,minmax(min(220px,100%),1fr))] gap-4">
  <li>…</li>
</ul>`, explain: [
      'repeat(auto-fill, …) — as many columns as fit',
      'minmax(…, 1fr) — each at least 220px, then sharing what is left over',
      'min(220px,100%) — on a container narrower than 220px, use its full width instead of sticking out',
    ]},
    { t: 'p', text: 'auto-fill keeps empty columns, so a single card stays card-sized. auto-fit collapses them, so a single card stretches over the whole row.' },
    { t: 'h', text: 'Line up the insides with subgrid' },
    { t: 'p', text: 'Three cards side by side: one title runs over two lines, so its price sits lower than the others. Each card is its own little layout and knows nothing about its neighbours. Subgrid lets the cards share the rows of the outer grid.' },
    { t: 'code', lang: 'html', code: `<div class="grid grid-cols-3 gap-6">
  <article class="row-span-3 grid grid-rows-subgrid gap-2">
    <h3>A title that needs two lines to fit</h3>
    <p>Description</p>
    <strong>£12</strong>
  </article>
  <!-- more cards with the same three parts -->
</div>`, explain: [
      'row-span-3 — the card covers three rows of the outer grid, one per part',
      'grid-rows-subgrid — instead of making its own rows, it uses those three',
    ]},
    { t: 'h', text: 'Order, and why to be careful' },
    { t: 'p', text: 'order-first moves an element to the front on screen only. A keyboard and a screen reader still follow the HTML. If the two disagree, focus jumps around the page. Put the HTML in the right reading order first, and use order for small visual changes.' },
    { t: 'tip', text: 'In Chrome and Firefox DevTools, click the small "grid" badge next to an element. It draws the lines and numbers on the page.' },
  ],
  exercise: {
    task: 'Build a small dashboard. On a phone there is one column. From 1024px there are three equal columns: the chart covers two columns and two rows, and the activity list covers the full width.',
    hint: 'Parent: grid gap-4 lg:grid-cols-3. Chart: lg:col-span-2 lg:row-span-2. Activity: lg:col-span-full.',
    file, mode, widths: true,
    starter: `<main id="board">
  <section id="chart" class="rounded-lg bg-sky-100 p-4">Chart</section>
  <section id="orders" class="rounded-lg bg-amber-100 p-4">Orders</section>
  <section id="refunds" class="rounded-lg bg-rose-100 p-4">Refunds</section>
  <section id="activity" class="rounded-lg bg-slate-100 p-4">Activity</section>
</main>`,
    tests: checks('grid-placement', [
      ['on a phone everything is in one column', `sim({ w: 375 }, () => new Set($$('section').map(s => Math.round(box(s).left))).size === 1)`],
      ['at 1024px there are three equal columns', `sim({ w: 1024 }, () => { const c = css('#board', 'gridTemplateColumns').split(' ').map(parseFloat); return c.length === 3 && Math.max(...c) - Math.min(...c) < 2 })`],
      ['the chart is two columns wide and two rows tall', `sim({ w: 1024 }, () => { const c = box('#chart'), o = box('#orders'), r = box('#refunds'); return c.width > o.width * 1.9 && Math.abs(c.top - o.top) < 2 && Math.abs(c.bottom - r.bottom) < 2 && r.top >= o.bottom })`],
      ['activity covers the full width', `sim({ w: 1024 }, () => { const a = box('#activity'); return Math.abs(a.left - box('#chart').left) < 2 && Math.abs(a.right - box('#orders').right) < 2 })`],
      ['there is a gap', `px('#board', 'rowGap') >= 8 && px('#board', 'columnGap') >= 8`],
    ]),
    solution: `<main id="board" class="grid gap-4 lg:grid-cols-3">
  <section id="chart" class="rounded-lg bg-sky-100 p-4 lg:col-span-2 lg:row-span-2">Chart</section>
  <section id="orders" class="rounded-lg bg-amber-100 p-4">Orders</section>
  <section id="refunds" class="rounded-lg bg-rose-100 p-4">Refunds</section>
  <section id="activity" class="rounded-lg bg-slate-100 p-4 lg:col-span-full">Activity</section>
</main>`,
  },
}

export const positionLayers = {
  id: 'position-layers',
  title: 'Position, layers & scrolling',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'A notification dot on a bell, a header that stays while you scroll, a menu on top of everything: these need elements to leave the normal flow. The classes are short, but the rules behind them are where people get stuck.' },
    { t: 'h', text: 'Pin something to a corner' },
    { t: 'code', lang: 'html', code: `<button class="relative rounded-full p-2" aria-label="Notifications, 3 new">
  🔔
  <span class="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-red-700 text-xs text-white">3</span>
</button>`, explain: [
      'relative — on the parent. It says "measure from me"',
      'absolute — on the child. It leaves the flow and takes up no space',
      '-top-1 -right-1 — 4px outside the top right corner, because the numbers are negative',
    ]},
    { t: 'p', text: 'Forget relative and the dot flies to the corner of the page. absolute looks for the nearest parent with a position, and without one it measures from the page.' },
    { t: 'list', items: [
      'inset-0 sets all four sides to 0, so the child covers its parent',
      'inset-x-0 bottom-0 makes a bar along the bottom',
      'fixed measures from the window and does not move when you scroll',
      'sticky top-0 scrolls along normally, then stops at the top',
    ]},
    { t: 'h', text: 'Who is on top?' },
    { t: 'p', text: 'z-10 to z-50 set the stacking order. A higher number only wins inside the same group, and many classes quietly start a new group, for example opacity-90, transforms and sticky. That is why z-50 sometimes loses to z-10. Adding isolate to a component starts a group on purpose, so its inner numbers cannot leak out.' },
    { t: 'p', text: 'For dialogs and menus, the native dialog element and the popover attribute go in a special top layer above everything. They need no z-index at all.' },
    { t: 'h', text: 'Boxes that scroll' },
    { t: 'code', lang: 'html', code: `<div class="max-h-64 overflow-y-auto overscroll-contain rounded-lg border">
  A long list…
</div>

<div class="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4">
  <article class="w-72 shrink-0 snap-start">Slide 1</article>
  <article class="w-72 shrink-0 snap-start">Slide 2</article>
</div>`, explain: [
      'overflow-y-auto — a scrollbar only when it is needed',
      'overscroll-contain — reaching the end of the list does not start scrolling the page',
      'snap-x snap-mandatory — a row of slides that stops neatly on each one',
    ]},
    { t: 'p', text: 'overflow-hidden on a parent stops sticky from working in a child, because sticky sticks to the nearest scrolling box. If your sticky header does not stick, look for an overflow class further up.' },
    { t: 'tip', text: 'With a sticky header, links to a heading land underneath it. Add scroll-mt-20 to the headings to leave room.' },
  ],
  exercise: {
    task: 'Fix this product card and page. The header sticks to the top and stays above the content. The SALE badge sits in the top right corner of the card. The shade covers the whole picture.',
    hint: 'Header: sticky top-0 z-10. Card: relative. Badge: absolute top-2 right-2. The picture also needs relative, and the shade absolute inset-0.',
    file, mode,
    starter: `<header class="bg-white p-4 border-b">Shop</header>
<article id="card" class="m-4 w-64 rounded-xl border p-3">
  <div id="picture" class="h-32 rounded-lg bg-sky-400">
    <div id="shade" class="bg-black/40"></div>
  </div>
  <span id="badge" class="rounded bg-red-700 px-2 py-1 text-xs text-white">SALE</span>
  <p>Travel mug</p>
</article>`,
    tests: checks('position-layers', [
      ['the header sticks to the top', `css('header', 'position') === 'sticky' && css('header', 'top') === '0px'`],
      ['the header stays above the content', `parseInt(css('header', 'zIndex')) >= 1`],
      ['the badge is measured from the card', `css('#badge', 'position') === 'absolute' && $('#badge').offsetParent === $('#card')`],
      ['the badge is in the top right corner', `(() => { const b = box('#badge'), c = box('#card'); return Math.abs(c.right - b.right) <= 24 && Math.abs(b.top - c.top) <= 24 })()`],
      ['the shade covers exactly the picture', `(() => { const s = box('#shade'), p = box('#picture'); return ['top', 'left', 'right', 'bottom'].every(k => Math.abs(s[k] - p[k]) < 2) })()`],
    ]),
    solution: `<header class="sticky top-0 z-10 bg-white p-4 border-b">Shop</header>
<article id="card" class="relative m-4 w-64 rounded-xl border p-3">
  <div id="picture" class="relative h-32 overflow-hidden rounded-lg bg-sky-400">
    <div id="shade" class="absolute inset-0 bg-black/40"></div>
  </div>
  <span id="badge" class="absolute top-2 right-2 rounded bg-red-700 px-2 py-1 text-xs text-white">SALE</span>
  <p>Travel mug</p>
</article>`,
  },
}

const picture = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='900'%3E%3Crect width='400' height='900' fill='%230369a1'/%3E%3Ccircle cx='200' cy='450' r='150' fill='%23fde68a'/%3E%3C/svg%3E`

export const imagesMedia = {
  id: 'images-media',
  title: 'Images that behave',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'People upload photos in every shape. Your layout has to look right with a tall portrait, a wide panorama and a picture that never loads.' },
    { t: 'h', text: 'Fix the frame, crop the picture' },
    { t: 'code', lang: 'html', code: `<img src="team.jpg" alt="The team at the summer picnic" width="1200" height="800"
     class="aspect-video w-full rounded-xl object-cover">`, explain: [
      'aspect-video — the frame is always 16 by 9. aspect-square and aspect-3/2 work too',
      'object-cover — fill the frame and cut off what sticks out, without stretching',
      'object-contain — show the whole picture and leave empty space instead. Good for logos',
      'width and height — the real size of the file, so the browser reserves room before it loads',
    ]},
    { t: 'p', text: 'By default object-cover keeps the middle. If faces get cut off, object-top keeps the top of the picture.' },
    { t: 'h', text: 'Avatars' },
    { t: 'code', lang: 'html', code: `<img src="ada.jpg" alt="" class="size-12 shrink-0 rounded-full bg-slate-200 object-cover ring-2 ring-white">` },
    { t: 'p', text: 'The alt text is empty here because the name is written next to it. bg-slate-200 shows a grey circle while the photo loads. shrink-0 stops a long name from squashing the circle into an egg.' },
    { t: 'h', text: 'Text on top of a photo' },
    { t: 'code', lang: 'html', code: `<figure class="relative isolate overflow-hidden rounded-2xl">
  <img src="beach.jpg" alt="" class="absolute inset-0 -z-10 size-full object-cover">
  <div class="bg-linear-to-t from-black/80 to-transparent p-6 pt-40 text-white">
    <figcaption class="text-2xl font-bold">Brighton in October</figcaption>
  </div>
</figure>`, explain: [
      'isolate — starts a new stacking group, so -z-10 stays behind the text but in front of the page',
      'absolute inset-0 size-full — the photo fills the figure',
      'from-black/80 to-transparent — dark at the bottom, so white text is readable on any photo',
      'pt-40 — the text decides the height, so a longer title makes the card taller instead of spilling out',
    ]},
    { t: 'h', text: 'Fade an edge with a mask' },
    { t: 'p', text: 'mask-b-from-60% makes the bottom of an element fade to nothing, starting at 60% of its height. Unlike a gradient on top, it works over any background, in light and dark mode.' },
    { t: 'tip', text: 'Preflight already gives every image max-width: 100% and display: block. A picture never sticks out, and there is no strange gap under it.' },
  ],
  exercise: {
    task: 'This photo is very tall. Show it in a 16 by 9 frame that fills the width of the card, cropped and not stretched, with rounded corners. Then make the avatar a 48px circle that never gets squashed.',
    hint: 'Photo: aspect-video w-full rounded-lg object-cover. Avatar: size-12 shrink-0 rounded-full object-cover.',
    file, mode,
    starter: `<article class="w-80 border p-4">
  <img id="photo" alt="A yellow sun on a blue sky" src="${picture}">
  <div class="mt-4 flex items-center gap-3">
    <img id="avatar" alt="" src="${picture}">
    <p>Augusta Ada King-Noel, Countess of Lovelace, wrote this post last week</p>
  </div>
</article>`,
    tests: checks('images-media', [
      ['the photo fills the width of the card', `Math.abs($('#photo').offsetWidth - ($('article').clientWidth - px('article', 'paddingLeft') * 2)) < 3`],
      ['the photo has a 16 by 9 frame', `Math.abs($('#photo').offsetWidth / $('#photo').offsetHeight - 16 / 9) < .03`],
      ['neither picture is stretched', `['#photo', '#avatar'].every(i => css(i, 'objectFit') === 'cover')`],
      ['the photo has rounded corners', `px('#photo', 'borderTopLeftRadius') >= 4`],
      ['the avatar is a 48px circle', `$('#avatar').offsetWidth === 48 && $('#avatar').offsetHeight === 48 && px('#avatar', 'borderTopLeftRadius') >= 24`],
      ['the avatar cannot be squashed', `css('#avatar', 'flexShrink') === '0'`],
    ]),
    solution: `<article class="w-80 border p-4">
  <img id="photo" class="aspect-video w-full rounded-lg object-cover" alt="A yellow sun on a blue sky" src="${picture}">
  <div class="mt-4 flex items-center gap-3">
    <img id="avatar" class="size-12 shrink-0 rounded-full object-cover" alt="" src="${picture}">
    <p>Augusta Ada King-Noel, Countess of Lovelace, wrote this post last week</p>
  </div>
</article>`,
  },
}

export const responsiveDark = {
  id: 'responsive-dark',
  title: 'Responsive prefixes & dark mode',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'One page has to work on a phone, a laptop and a wide monitor, by day and by night. In Tailwind you handle each case with a prefix on the class, right next to the normal value.' },
    { t: 'h', text: 'Start with the phone' },
    { t: 'p', text: 'A class without a prefix applies at every width. A class with a prefix applies from that width up. So you write the phone version first, then add what changes when there is more room.' },
    { t: 'list', items: [
      'sm: from 640px, md: from 768px, lg: from 1024px, xl: from 1280px, 2xl: from 1536px',
      'max-md: is the opposite: only below 768px',
      'md:max-lg: is a range: from 768px up to 1024px',
    ]},
    { t: 'code', lang: 'html', code: `<section class="flex flex-col gap-8 md:flex-row md:items-center">
  <h1 class="text-3xl font-extrabold md:text-5xl">Learn faster</h1>
  <nav class="hidden md:flex">Links for wide screens</nav>
  <button class="md:hidden">Menu</button>
</section>`, explain: [
      'flex-col md:flex-row — stacked on a phone, side by side from 768px',
      'text-3xl md:text-5xl — a bigger heading when there is room',
      'hidden md:flex — not there at first, shown from 768px',
      'md:hidden — the other way round: only on small screens',
    ]},
    { t: 'p', text: 'The classic mistake is to read sm: as "on small screens". It means "from 640px up", so sm:text-center does nothing on a phone. For phones, use no prefix.' },
    { t: 'h', text: 'Choose breakpoints by looking' },
    { t: 'p', text: 'Make the window slowly wider until your layout looks silly. That is where you need a breakpoint, not at the width of a certain phone. Most components need only one.' },
    { t: 'h', text: 'Dark mode' },
    { t: 'code', lang: 'html', code: `<body class="bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
  <article class="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
    <p class="text-slate-600 dark:text-slate-400">Easy on the eyes</p>
  </article>
</body>` },
    { t: 'p', text: 'dark: follows the setting of the computer or phone. A later lesson adds a switch. Dark mode is more than swapping black and white:' },
    { t: 'list', items: [
      'Use a very dark grey instead of pure black, and light grey text instead of pure white',
      'Raised things get lighter, not darker: page 950, card 900, menu 800',
      'Use lighter shades of your brand colour, such as 400 where light mode has 600',
      'Prefixes combine: dark:md:hover:bg-slate-800 needs all three to be true',
    ]},
    { t: 'tip', text: 'In Chrome DevTools, press Ctrl or Cmd + Shift + P and type "dark" to switch the page without changing your computer. The device button next to it tests any width.' },
  ],
  exercise: {
    task: 'Build a hero. On a phone the text is centred and sits above the picture. From 768px the text and picture sit side by side, the text is left-aligned, and the heading gets bigger. In dark mode the background is dark and the text stays readable.',
    hint: 'Section: flex flex-col items-center md:flex-row bg-white dark:bg-slate-950. Text: text-center md:text-left. Heading: text-4xl md:text-6xl.',
    file, mode, widths: true,
    starter: `<section class="p-8">
  <div id="text">
    <h1 class="font-extrabold">Learn faster.</h1>
    <p>One utility at a time.</p>
  </div>
  <div id="picture" class="h-40 w-64 rounded-2xl bg-linear-to-br from-sky-400 to-indigo-600"></div>
</section>`,
    tests: checks('responsive-dark', [
      ['on a phone the text is centred above the picture', `sim({ w: 375 }, () => css('#text', 'textAlign') === 'center' && box('#picture').top >= box('#text').bottom - 1)`],
      ['from 768px they sit side by side, text on the left', `sim({ w: 800 }, () => box('#picture').left >= box('#text').right - 1 && box('#picture').top < box('#text').bottom)`],
      ['from 768px the text is left-aligned', `sim({ w: 800 }, () => ['left', 'start'].includes(css('#text', 'textAlign')))`],
      ['the heading grows with the screen', `sim({ w: 375 }, () => px('h1', 'fontSize')) >= 24 && sim({ w: 1024 }, () => px('h1', 'fontSize')) > sim({ w: 375 }, () => px('h1', 'fontSize'))`],
      ['dark mode has a dark background and readable text', `sim({ dark: true }, () => lum(backdrop($('section'))) < .08 && contrast('h1') >= 4.5 && contrast('p') >= 4.5)`],
      ['light mode is still light and readable', `sim({ dark: false }, () => lum(backdrop($('section'))) > .6 && contrast('h1') >= 4.5 && contrast('p') >= 4.5)`],
    ]),
    solution: `<section class="flex flex-col items-center gap-10 p-8 md:flex-row bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
  <div id="text" class="text-center md:flex-1 md:text-left">
    <h1 class="text-4xl font-extrabold md:text-6xl">Learn faster.</h1>
    <p class="mt-4 text-slate-600 dark:text-slate-400">One utility at a time.</p>
  </div>
  <div id="picture" class="h-40 w-64 rounded-2xl bg-linear-to-br from-sky-400 to-indigo-600"></div>
</section>`,
  },
}

export const containerQueries = {
  id: 'container-queries',
  title: 'Container queries',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Breakpoints ask how wide the screen is. But a card in a narrow sidebar on a huge monitor is still a narrow card. A container query asks the better question: how much room do I have right here?' },
    { t: 'h', text: 'Mark the box, then ask it' },
    { t: 'code', lang: 'html', code: `<div class="@container">
  <article class="flex flex-col gap-4 @md:flex-row @md:items-center">
    <img src="mug.jpg" alt="Blue mug" class="w-full rounded-lg @md:w-40">
    <div>
      <h3 class="text-lg font-semibold">Travel mug</h3>
      <p>Keeps tea hot for six hours.</p>
    </div>
  </article>
</div>`, explain: [
      '@container — this box can be measured by the elements inside it',
      '@md:flex-row — side by side when the container is at least 448px wide',
      '@md:w-40 — the picture gets a fixed width only in the wide version',
    ]},
    { t: 'p', text: 'The @ matters. md: looks at the window and @md: looks at the container. Their sizes differ too: @sm is 384px, @md is 448px, @lg is 512px and @2xl is 672px. For anything else there is @min-[500px]: and @max-md: works as you would expect.' },
    { t: 'h', text: 'The mistake everyone makes once' },
    { t: 'code', lang: 'html', code: `<!-- ✗ The box cannot react to its own width -->
<div class="@container @md:flex">…</div>

<!-- ✓ The container is on the outside, the change is inside -->
<div class="@container">
  <div class="@md:flex">…</div>
</div>` },
    { t: 'h', text: 'Names for nested containers' },
    { t: 'p', text: 'An element asks its nearest container. If you need one further out, give it a name: @container/page on the outer box, then @lg/page:grid-cols-3 inside.' },
    { t: 'h', text: 'Which one should I use?' },
    { t: 'list', items: [
      'Page layout, such as the sidebar, the main columns and the navigation: md: and lg:',
      'Components you use in more than one place, such as cards, forms and media objects: @md:',
      'Things that depend on the person or device, such as dark: and motion-reduce:, are never about width',
    ]},
    { t: 'p', text: 'A component built this way can be dropped anywhere without new classes. That makes it a good habit for a component library, and you will use it in the final project.' },
    { t: 'tip', text: 'To test it, add resize-x overflow-hidden to the container for a moment. You get a corner to drag, and you can watch the layout switch.' },
  ],
  exercise: {
    task: 'The same card is used in a wide column and a narrow one. Make it place the picture beside the text when its own column is at least 448px wide, and above the text otherwise. Use a container query, so that both cards are right on the same screen.',
    hint: 'Add @container to both .slot elements. On each article: flex flex-col gap-4 @md:flex-row.',
    file, mode,
    starter: `<div class="slot w-[600px]">
  <article>
    <div class="picture h-24 w-32 rounded bg-sky-400"></div>
    <p>I have plenty of room.</p>
  </article>
</div>
<div class="slot mt-8 w-[260px]">
  <article>
    <div class="picture h-24 w-32 rounded bg-amber-400"></div>
    <p>I am in a sidebar.</p>
  </article>
</div>`,
    tests: checks('container-queries', [
      ['the wide card has the picture beside the text', `(() => { const a = $$('article')[0]; return box(a.querySelector('p')).left >= box(a.querySelector('.picture')).right })()`],
      ['the narrow card has the picture above the text', `(() => { const a = $$('article')[1]; return box(a.querySelector('p')).top >= box(a.querySelector('.picture')).bottom - 1 })()`],
      ['both cards use the same classes', `$$('article')[0].className.trim() !== '' && $$('article')[0].className === $$('article')[1].className`],
      ['it reacts to the container, not the screen', `(() => { const s = $$('.slot')[1], w = s.style.width; s.style.width = '700px'; const a = s.querySelector('article'), ok = box(a.querySelector('p')).left >= box(a.querySelector('.picture')).right; s.style.width = w; return ok })()`],
    ]),
    solution: `<div class="slot @container w-[600px]">
  <article class="flex flex-col gap-4 @md:flex-row">
    <div class="picture h-24 w-32 rounded bg-sky-400"></div>
    <p>I have plenty of room.</p>
  </article>
</div>
<div class="slot @container mt-8 w-[260px]">
  <article class="flex flex-col gap-4 @md:flex-row">
    <div class="picture h-24 w-32 rounded bg-amber-400"></div>
    <p>I am in a sidebar.</p>
  </article>
</div>`,
  },
}
