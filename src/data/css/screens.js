import { file, starter, rules } from './helpers.js'

// a drawing instead of a photo, so the demos need no files
const photo = (w, h) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><rect width="${w}" height="${h}" fill="#7dd3fc"/><circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) / 3}" fill="#fbbf24"/></svg>`)}`

// a shorter one for the exercise, where learners read the HTML
const small = (w, h) => `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' width='${w}' height='${h}'><rect width='100%' height='100%' fill='skyblue'/><circle cx='50%' cy='50%' r='40' fill='orange'/></svg>`

export const imagesThatFit = {
  id: 'images-that-fit',
  title: 'Images that keep their shape',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'You design a neat grid of photos, and then someone uploads a tall one, a wide one and a tiny one. Two properties keep the grid neat: aspect-ratio gives the box its shape, and object-fit decides how the picture fills it.' },
    { t: 'h', text: 'Start with this in every project' },
    { t: 'code', lang: 'css', code: `img, svg, video {
  display: block;      /* no strange gap below */
  max-width: 100%;     /* never wider than the container */
  height: auto;        /* keep the shape when it shrinks */
}` },
    { t: 'p', text: 'Images are inline by default, so they stand on the baseline of the text like a letter. The few empty pixels below them are the space for letters such as g and y.' },
    { t: 'h', text: 'object-fit' },
    { t: 'code', lang: 'css', code: `img { width: 150px; height: 100px; background: #e2e8f0; }

.fill    { object-fit: fill; }
.cover   { object-fit: cover; }
.contain { object-fit: contain; }`, demo: { html: `<style>figure{display:inline-block;margin:0 12px 0 0}</style>${['fill', 'cover', 'contain'].map(c => `<figure><img class="${c}" src="${photo(120, 200)}" alt="A sun, shown with ${c}"><figcaption>${c}</figcaption></figure>`).join('')}`, height: 160, phone: 405 }, explain: [
      'fill — the default: stretches the picture to the box. The circle becomes an egg',
      'cover — fills the box, keeps the shape and cuts off what is too much. For photos',
      'contain — shows the whole picture and leaves empty space. For logos and products',
    ]},
    { t: 'p', text: 'With cover, the middle stays visible. If a face is at the top, move the picture with object-position: top, or with exact values such as 50% 20%.' },
    { t: 'h', text: 'aspect-ratio' },
    { t: 'code', lang: 'css', code: `.gallery { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.gallery img {
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 8px;
}`, demo: { html: `<div class="gallery"><img src="${photo(300, 100)}" alt="Wide"><img src="${photo(100, 300)}" alt="Tall"><img src="${photo(200, 200)}" alt="Square"></div>`, height: 240 }, explain: [
      'aspect-ratio: 4 / 3 — the height follows from the width, on every screen',
      'width: 100% — each picture fills its column',
      'object-fit: cover — wide, tall and square pictures all fill the same shape',
    ]},
    { t: 'p', text: 'aspect-ratio works on any element. Use 1 for a square, and 16 / 9 for a video in an iframe. If the content of a box does not fit, the box still grows.' },
    { t: 'h', text: 'Text on a picture' },
    { t: 'code', lang: 'css', code: `.banner { display: grid; border-radius: 10px; overflow: hidden; }
.banner > * { grid-area: 1 / 1; }        /* both in the same cell */
.banner img { width: 100%; height: 150px; object-fit: cover; }
.banner h3 {
  align-self: end;
  margin: 0; padding: 32px 16px 12px;
  color: white;
  background: linear-gradient(transparent, rgb(0 0 0 / 0.8));
}`, demo: { html: `<div class="banner"><img src="${photo(600, 200)}" alt=""><h3>Summer school starts in June</h3></div>`, height: 190 } },
    { t: 'p', text: 'The dark gradient keeps the text readable whatever the picture looks like. Text straight on a photo is a gamble.' },
    { t: 'tip', text: 'Keep the width and height attributes in the HTML as well. The browser uses them to reserve the space before your CSS and the picture have arrived.' },
  ],
  exercise: {
    task: 'Make a team page. All portraits are square, fill their column without being stretched, and are round. The logo below fits completely inside its 200 by 80 box, without being cut off.',
    hint: 'aspect-ratio: 1 with border-radius: 50%. One picture needs cover, the other contain.',
    file, starter,
    html: `<div class="team" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; max-width: 400px">
  <img class="portrait" src="${small(120, 200)}" alt="Ada" />
  <img class="portrait" src="${small(240, 100)}" alt="Grace" />
  <img class="portrait" src="${small(160, 160)}" alt="Alan" />
</div>
<img class="logo" src="${small(400, 100)}" alt="Our logo" />`,
    tests: [
      { id: 'square', label: 'every portrait is square and fills its column', expr: `[...document.querySelectorAll('.portrait')].every(p => { const r = p.getBoundingClientRect(), c = (p.parentElement.clientWidth - 24) / 3; return Math.abs(r.width - r.height) < 1.5 && Math.abs(r.width - c) < 1.5 })` },
      { id: 'cover', label: 'the portraits are not stretched', expr: `[...document.querySelectorAll('.portrait')].every(p => getComputedStyle(p).objectFit === 'cover')` },
      { id: 'round', label: 'the portraits are round', expr: `[...document.querySelectorAll('.portrait')].every(p => { const v = getComputedStyle(p).borderTopLeftRadius; return v.endsWith('%') ? parseFloat(v) >= 50 : parseFloat(v) >= p.offsetWidth / 2 })` },
      { id: 'logo', label: 'the logo box is 200 by 80 and shows the whole logo', expr: `(() => { const l = document.querySelector('.logo'); return l.offsetWidth === 200 && l.offsetHeight === 80 && getComputedStyle(l).objectFit === 'contain' })()` },
    ],
    solution: `.portrait {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 50%;
}
.logo { width: 200px; height: 80px; object-fit: contain; }`,
  },
}

export const fluidSizes = {
  id: 'fluid-sizes',
  title: 'Fluid sizes with min, max & clamp',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'With media queries, a heading jumps from one size to the next. With a few maths functions, it can grow smoothly with the screen, and you write one line instead of three.' },
    { t: 'code', lang: 'css', code: `.wrapper { width: min(100% - 2rem, 60rem); margin-inline: auto; background: #e0f2fe; }

h1 { font-size: clamp(1.75rem, 1rem + 4vw, 3.5rem); line-height: 1.1; }`, demo: { html: `<div class="wrapper"><h1>I grow with the window</h1></div>`, height: 150 }, explain: [
      'min(100% - 2rem, 60rem) — takes the smaller of the two: 60rem at most, and always 1rem of space on each side of a phone',
      'max(a, b) — takes the larger of the two',
      'clamp(smallest, preferred, largest) — the preferred value, but never outside the two limits',
      '1rem + 4vw — the preferred size: a fixed part, plus 4% of the width of the screen',
    ]},
    { t: 'p', text: 'You may calculate inside these functions without writing calc(). Put spaces around + and -, or the whole line is ignored.' },
    { t: 'h', text: 'Never use only vw for text' },
    { t: 'p', text: 'With font-size: 5vw, the text hardly changes when someone zooms in, because the width of the window stays the same. Always add a part in rem, which does grow. That is why the middle value is 1rem + 4vw.' },
    { t: 'h', text: 'Find the middle value' },
    { t: 'code', lang: 'text', code: `I want 24px on a 400px screen, and 40px on a 1200px screen.

growth       (40 - 24) / (1200 - 400) = 0.02      →  2vw
fixed part   24 - 400 × 0.02 = 16px               →  1rem

font-size: clamp(1.5rem, 1rem + 2vw, 2.5rem);` },
    { t: 'h', text: 'Space that grows too' },
    { t: 'code', lang: 'css', code: `:root {
  --space-s: clamp(0.75rem, 0.5rem + 1vw, 1.25rem);
  --space-l: clamp(2rem, 1rem + 5vw, 6rem);
  --text-l:  clamp(1.5rem, 1.25rem + 1.2vw, 2.25rem);
}
section { padding-block: var(--space-l); }
h2 { font-size: var(--text-l); margin-bottom: var(--space-s); }` },
    { t: 'p', text: 'A handful of variables like these makes a whole site feel right on every screen, with hardly any media queries.' },
    { t: 'h', text: 'Full screen on phones: svh and dvh' },
    { t: 'list', items: [
      '100vh is too high on phones, because the address bar covers part of it. Your button ends up below the edge',
      '100svh is the small height, with the address bar visible. Use it for a hero: min-height: 100svh',
      '100dvh changes while the bar slides in and out, which can make the page jump',
    ]},
    { t: 'tip', text: 'Do not make everything fluid. Body text of 1rem to 1.125rem reads well on every screen. Headings and large spaces gain the most.' },
  ],
  exercise: {
    task: 'Give .wrapper a width of at most 50rem, with at least 1rem of space on each side, and center it. Give the h1 a fluid size between 2rem and 4rem. The middle value has to combine rem and vw.',
    hint: 'min(100% - 2rem, 50rem) and clamp(2rem, … rem + … vw, 4rem).',
    file, starter,
    html: `<div class="wrapper">\n  <h1>Fluid all the way</h1>\n  <p>Resize the window and watch the heading.</p>\n</div>`,
    tests: [
      { id: 'max', label: 'on a wide page the wrapper is 50rem and centered', expr: `(() => { const b = document.body, w = document.querySelector('.wrapper'); b.style.cssText = 'margin:0;width:2000px'; const r = w.getBoundingClientRect(), ok = Math.abs(r.width - 800) < 2 && Math.abs(r.left - 600) < 2; b.style.cssText = ''; return ok })()` },
      { id: 'space', label: 'on a narrow page there is 1rem on each side', expr: `(() => { const b = document.body, w = document.querySelector('.wrapper'); b.style.cssText = 'margin:0;width:300px'; const r = w.getBoundingClientRect(), ok = Math.abs(r.left - 16) < 2 && Math.abs(r.width - 268) < 2; b.style.cssText = ''; return ok })()` },
      { id: 'clamp', label: 'the h1 is clamped between 2rem and 4rem', expr: `${rules}.some(r => /h1/.test(r.selectorText) && /clamp\\(\\s*2rem\\s*,.+,\\s*4rem\\s*\\)/.test(r.style.fontSize))` },
      { id: 'middle', label: 'its middle value combines rem and vw', expr: `${rules}.some(r => /h1/.test(r.selectorText) && /rem/.test(r.style.fontSize.split(',')[1]) && /vw|vi/.test(r.style.fontSize.split(',')[1]))` },
    ],
    solution: `.wrapper {
  width: min(100% - 2rem, 50rem);
  margin-inline: auto;
}
h1 { font-size: clamp(2rem, 1rem + 4vw, 4rem); line-height: 1.1; }`,
  },
}

export const containerQueries = {
  id: 'container-queries',
  title: 'Container queries: components that adapt',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'A media query asks how wide the screen is. But a card in a narrow sidebar needs its small layout even on a huge screen. A container query asks how much room the component itself has, so the same card works anywhere.' },
    { t: 'code', lang: 'css', code: `.slot { container-type: inline-size; }

.card { display: grid; gap: 12px; border: 1px solid #94a3b8; border-radius: 10px; padding: 12px; }
.card .pic { background: #7dd3fc; border-radius: 6px; min-height: 60px; }

@container (min-width: 320px) {
  .card { grid-template-columns: 110px 1fr; }
}`, demo: { html: `<style>.demo{display:grid;grid-template-columns:200px minmax(0,1fr);gap:12px;align-items:start}p{margin:4px 0 0}</style><div class="demo"><div class="slot"><div class="card"><div class="pic"></div><div><b>Same card</b><p>In a narrow place.</p></div></div></div><div class="slot"><div class="card"><div class="pic"></div><div><b>Same card</b><p>With more room, on a wide enough screen.</p></div></div></div></div>`, height: 210, phone: 315 }, explain: [
      'container-type: inline-size — makes this element a container whose width can be asked for',
      '@container (min-width: 320px) — applies when the nearest container is at least 320px wide',
      '.slot around .card — an element cannot ask about itself, so the container has to be a parent',
    ]},
    { t: 'h', text: 'Why the extra wrapper?' },
    { t: 'p', text: 'Imagine a card that becomes narrower when it is wide. It would then no longer be wide, become wide again, and so on forever. To avoid this, a query changes only what is inside the container. In practice you put container-type on a wrapper, on the grid cell or on the li around the card.' },
    { t: 'h', text: 'Named containers' },
    { t: 'code', lang: 'css', code: `.sidebar { container: sidebar / inline-size; }   /* name / type */

@container sidebar (width > 20rem) {
  .menu-label { display: inline; }
}` },
    { t: 'p', text: 'Without a name, the nearest container answers. A name helps when containers are inside each other. The > sign is a shorter way to write min-width, and it works in media queries as well.' },
    { t: 'h', text: 'Sizes relative to the container' },
    { t: 'p', text: 'The unit cqi is 1% of the width of the container, as vw is 1% of the screen. font-size: clamp(1rem, 0.75rem + 3cqi, 2rem) gives a title that suits its card.' },
    { t: 'h', text: 'Which one when?' },
    { t: 'list', items: [
      'Media query: the layout of the whole page, and what the visitor prefers, such as dark mode or less motion',
      'Container query: anything that is used in more than one place, such as cards, forms and widgets',
      'auto-fit with minmax: often you need neither',
    ]},
    { t: 'tip', text: 'If nothing happens, look for the container. When no parent has a container-type, the query never applies, and there is no error message.' },
  ],
  exercise: {
    task: 'This product card appears in a list and in a sidebar. Make each .slot a container. The card is one column by default, and gets two columns (100px and the rest) when its slot is at least 400px wide.',
    hint: 'container-type goes on .slot, and the @container rule changes .product.',
    file, starter,
    html: `<div class="slot">\n  <article class="product">\n    <div class="photo" style="background: #7dd3fc; min-height: 60px"></div>\n    <div class="info"><h3>Desk lamp</h3><p>Warm light, $40</p></div>\n  </article>\n</div>`,
    tests: [
      { id: 'container', label: '.slot is a container', expr: `getComputedStyle(document.querySelector('.slot')).containerType === 'inline-size'` },
      { id: 'narrow', label: 'at 300px the photo is above the text', expr: `(() => { const s = document.querySelector('.slot'); s.style.width = '300px'; const p = document.querySelector('.photo').getBoundingClientRect(), i = document.querySelector('.info').getBoundingClientRect(); s.style.width = ''; return getComputedStyle(document.querySelector('.product')).display === 'grid' && i.top >= p.bottom })()` },
      { id: 'wide', label: 'at 500px the photo is 100px wide, next to the text', expr: `(() => { const s = document.querySelector('.slot'); s.style.width = '500px'; const p = document.querySelector('.photo').getBoundingClientRect(), i = document.querySelector('.info').getBoundingClientRect(); s.style.width = ''; return Math.round(p.width) === 100 && i.left >= p.right })()` },
      { id: 'edge', label: 'the change happens at 400px', expr: `(() => { const s = document.querySelector('.slot'), cols = w => { s.style.width = w; return getComputedStyle(document.querySelector('.product')).gridTemplateColumns.split(' ').length }; const ok = cols('399px') === 1 && cols('400px') === 2; s.style.width = ''; return ok })()` },
    ],
    solution: `.slot { container-type: inline-size; }

.product { display: grid; gap: 12px; }

@container (min-width: 400px) {
  .product { grid-template-columns: 100px 1fr; }
}`,
  },
}

export const logicalProperties = {
  id: 'logical-properties',
  title: 'Layouts for every language',
  minutes: 10,
  blocks: [
    { t: 'p', text: 'Arabic, Hebrew and Persian are read from right to left. On such a page the logo is on the right, and the margin next to an icon has to be on the other side. If you write start and end instead of left and right, the browser mirrors your layout for you.' },
    { t: 'code', lang: 'css', code: `.note {
  margin-block: 0 12px;                      /* top and bottom */
  padding-inline: 16px 8px;                  /* start and end */
  border-inline-start: 4px solid #0369a1;    /* where the line begins */
  text-align: start;
  background: #e0f2fe;
}`, demo: { html: `<p class="note">Left to right: the line is at the start.</p><p class="note" dir="rtl" lang="ar">من اليمين إلى اليسار</p>`, height: 110 }, explain: [
      'inline — the direction in which text runs: sideways in English and Arabic',
      'block — the direction in which paragraphs are stacked: downwards',
      'inline-start — left in English, right in Arabic',
      'dir="rtl" — set in the HTML, usually once on the html element, and flex and grid follow it as well',
    ]},
    { t: 'h', text: 'From old to new' },
    { t: 'code', lang: 'text', code: `margin-left                    margin-inline-start
margin-left + margin-right     margin-inline
padding-top + padding-bottom   padding-block
border-right                   border-inline-end
left: 0                        inset-inline-start: 0
top, right, bottom, left: 0    inset: 0
text-align: left               text-align: start
width                          inline-size` },
    { t: 'p', text: 'They are also simply shorter. margin-inline: auto centers a box and leaves the top and bottom margins alone, while margin: 0 auto sets them to 0.' },
    { t: 'h', text: 'Text is longer in other languages' },
    { t: 'list', items: [
      'German and Finnish texts are often a third longer than English ones. Never give a button a fixed width',
      'Let rows wrap with flex-wrap: wrap, and use min-height instead of height',
      'Mirror icons with a direction, such as arrows. Do not mirror a clock, a logo or a play button',
      'Test cheaply: add dir="rtl" to the html element in DevTools and see what stays behind',
    ]},
    { t: 'tip', text: 'You do not have to rewrite an old project. Use the new names for new code, and the site becomes ready for other languages along the way.' },
  ],
  exercise: {
    task: 'Rewrite this stylesheet so that it also works from right to left. The icon keeps its distance to the text, the coloured line is where reading begins, and the badge sits in the corner at the end of the line.',
    hint: 'margin-inline-end, border-inline-start and inset-inline-end.',
    file,
    starter: `.alert { position: relative; padding: 12px 16px; border-left: 4px solid #be123c; background: #ffe4e6; }
.icon { margin-right: 12px; }
.badge { position: absolute; top: 8px; right: 8px; }
`,
    html: `<div class="alert">\n  <span class="icon">⚠️</span>Your trial ends today\n  <span class="badge">1</span>\n</div>`,
    tests: [
      { id: 'ltr', label: 'nothing changes from left to right', expr: `(() => { const s = q => getComputedStyle(document.querySelector(q)); return s('.alert').borderLeftWidth === '4px' && s('.alert').borderRightWidth === '0px' && s('.icon').marginRight === '12px' && s('.badge').right === '8px' })()` },
      { id: 'line', label: 'from right to left, the line is on the right', expr: `(() => { const h = document.documentElement, s = getComputedStyle(document.querySelector('.alert')); h.dir = 'rtl'; const ok = s.borderRightWidth === '4px' && s.borderLeftWidth === '0px'; h.dir = ''; return ok })()` },
      { id: 'icon', label: 'from right to left, the space moves to the left of the icon', expr: `(() => { const h = document.documentElement, s = getComputedStyle(document.querySelector('.icon')); h.dir = 'rtl'; const ok = s.marginLeft === '12px' && s.marginRight === '0px'; h.dir = ''; return ok })()` },
      { id: 'badge', label: 'from right to left, the badge is in the left corner', expr: `(() => { const h = document.documentElement; h.dir = 'rtl'; const b = document.querySelector('.badge').getBoundingClientRect(), a = document.querySelector('.alert').getBoundingClientRect(); h.dir = ''; return Math.abs(b.left - a.left - 8) < 2 })()` },
    ],
    solution: `.alert {
  position: relative;
  padding: 12px 16px;
  border-inline-start: 4px solid #be123c;
  background: #ffe4e6;
}
.icon { margin-inline-end: 12px; }
.badge { position: absolute; top: 8px; inset-inline-end: 8px; }`,
  },
}
