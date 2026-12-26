import { contrast, file, rules } from './helpers.js'

// Final project. The finished page is in examples/landing-page: its index.html is `page` and its
// styles.css is `parts` joined together. `npm test` fails if they drift apart.
export const page = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Sprout | Never forget to water a plant again</title>
    <meta name="description" content="Sprout learns what each of your plants needs and reminds you on the right day." />
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <header class="site-header">
      <a class="logo" href="#">Sprout</a>
      <nav aria-label="Main">
        <ul class="nav-links">
          <li><a href="#features">Features</a></li>
          <li><a href="#pricing">Pricing</a></li>
          <li><a href="#questions">Questions</a></li>
        </ul>
      </nav>
    </header>

    <main>
      <section class="hero">
        <div class="hero-text">
          <h1>Never forget to water a plant again</h1>
          <p class="lead">Sprout learns what each of your plants needs and reminds you on the right day.</p>
          <p class="actions">
            <a class="button" href="#pricing">Start free</a>
            <a class="button button-quiet" href="#features">See how it works</a>
          </p>
        </div>
        <div class="hero-card">
          <h2>Today</h2>
          <ul class="task-list">
            <li><span>Monstera</span> <span class="tag tag-due">Water</span></li>
            <li><span>Snake plant</span> <span class="tag">In 9 days</span></li>
            <li><span>Basil</span> <span class="tag tag-due">Water</span></li>
          </ul>
        </div>
      </section>

      <section class="section" id="features">
        <h2>Made for people who kill plants</h2>
        <ul class="features">
          <li class="feature">
            <h3>Knows your plants</h3>
            <p>Pick from 4,000 plants and get a schedule that fits each one.</p>
          </li>
          <li class="feature">
            <h3>Watches the weather</h3>
            <p>A hot week means more water. Your reminders move on their own.</p>
          </li>
          <li class="feature">
            <h3>Shares the work</h3>
            <p>Invite your flatmates, and see who watered what while you were away.</p>
          </li>
        </ul>
      </section>

      <section class="section" id="pricing">
        <h2>Simple pricing</h2>
        <div class="plans">
          <article class="plan">
            <h3>Windowsill</h3>
            <p class="price">$0</p>
            <p>Up to 5 plants. Free for as long as you like.</p>
            <a class="button button-quiet" href="#">Start free</a>
          </article>
          <article class="plan plan-featured">
            <h3>Jungle</h3>
            <p class="price">$3 <small>a month</small></p>
            <p>Unlimited plants, shared homes and weather-aware reminders.</p>
            <a class="button" href="#">Try it for 30 days</a>
          </article>
        </div>
      </section>

      <section class="section" id="questions">
        <h2>Questions</h2>
        <details>
          <summary>Do I need a sensor in the pot?</summary>
          <p>No. Sprout works from the type of plant, the pot size and your local weather.</p>
        </details>
        <details>
          <summary>Can I cancel at any time?</summary>
          <p>Yes, from the settings page. Your plants stay on the free plan.</p>
        </details>
      </section>
    </main>

    <footer class="site-footer">
      <p>Sprout is a made-up product for practising CSS.</p>
    </footer>
  </body>
</html>`

export const parts = [
`/* ── 1. Tokens and base ── */
:root {
  color-scheme: light;
  --page: #f7faf5;
  --surface: #ffffff;
  --text: #1d2b22;
  --muted: #4d6154;
  --line: #d5e0d6;
  --brand: #1f6f43;
  --brand-dark: #175434;
  --on-brand: #ffffff;
  --warm: #fde7c7;
  --on-warm: #6b3d00;

  --space-s: 0.75rem;
  --space-m: 1.5rem;
  --space-l: clamp(3rem, 2rem + 5vw, 6rem);
  --radius: 14px;
  --shadow: 0 12px 32px rgb(29 43 34 / 0.12);

  --text-xl: clamp(2.25rem, 1.5rem + 3.5vw, 4rem);
  --text-l: clamp(1.5rem, 1.25rem + 1.2vw, 2.25rem);
}

*, *::before, *::after { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--page);
  color: var(--text);
  font-family: system-ui, sans-serif;
  line-height: 1.6;
}

h1, h2, h3, p, ul { margin: 0; }
ul { padding: 0; list-style: none; }

h1 { font-size: var(--text-xl); line-height: 1.05; letter-spacing: -0.03em; text-wrap: balance; }
h2 { font-size: var(--text-l); line-height: 1.2; letter-spacing: -0.02em; text-wrap: balance; }

:focus-visible { outline: 3px solid var(--brand); outline-offset: 3px; }`,
`/* ── 2. Phone layout ── */
.site-header, main, .site-footer {
  width: min(100% - 3rem, 70rem);
  margin-inline: auto;
}

.site-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-s) var(--space-m);
  padding-block: var(--space-m);
}
.logo { color: var(--brand); font-size: 1.25rem; font-weight: 800; text-decoration: none; }
.nav-links { display: flex; gap: 1.25rem; }
.nav-links a { color: var(--text); text-decoration: none; }

.hero { display: grid; gap: 2.5rem; padding-block: var(--space-l); }
.lead { margin-top: var(--space-m); max-width: 45ch; color: var(--muted); font-size: 1.2rem; }
.actions { display: flex; flex-wrap: wrap; gap: var(--space-s); margin-top: 2rem; }

.section { padding-block: var(--space-l); border-top: 1px solid var(--line); }
.features, .plans { display: grid; gap: var(--space-m); margin-top: 2rem; }
.site-footer { padding-block: 2rem; border-top: 1px solid var(--line); color: var(--muted); }`,
`/* ── 3. Components ── */
.button {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border: 2px solid var(--brand);
  border-radius: 999px;
  background: var(--brand);
  color: var(--on-brand);
  font-weight: 650;
  text-decoration: none;
}
.button-quiet { background: transparent; color: var(--brand); }

.hero-card, .plan {
  padding: var(--space-m);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}
.hero-card { box-shadow: var(--shadow); }
.hero-card h2 { font-size: 1.1rem; }

.task-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-s);
  padding-block: 0.9rem;
}
.task-list li + li { border-top: 1px solid var(--line); }

.tag {
  padding: 0.2rem 0.75rem;
  border-radius: 999px;
  background: var(--page);
  color: var(--muted);
  font-size: 0.875rem;
}
.tag-due { background: var(--warm); color: var(--on-warm); font-weight: 650; }

.feature h3 { font-size: 1.2rem; }
.feature p { margin-top: 0.5rem; color: var(--muted); }

.plan { display: grid; justify-items: start; gap: var(--space-s); }
.plan .button { margin-top: var(--space-s); }
.plan-featured { border: 2px solid var(--brand); }
.price { font-size: 2.5rem; font-weight: 800; line-height: 1; }
.price small { color: var(--muted); font-size: 1rem; font-weight: 400; }

details { padding-block: 1rem; border-bottom: 1px solid var(--line); }
h2 + details { margin-top: 1rem; }
summary { font-weight: 650; cursor: pointer; }
details p { margin-top: 0.5rem; max-width: 65ch; color: var(--muted); }`,
`/* ── 4. Wider screens ── */
@media (min-width: 40rem) {
  .plans { grid-template-columns: 1fr 1fr; }
}

@media (min-width: 56rem) {
  .hero { grid-template-columns: 1.3fr 1fr; align-items: center; gap: 4rem; }
  .features { grid-template-columns: repeat(3, 1fr); gap: 2.5rem; }
}`,
`/* ── 5. States, motion and dark theme ── */
.nav-links a:hover, .logo:hover { text-decoration: underline; text-underline-offset: 0.3em; }
.button:hover { background: var(--brand-dark); border-color: var(--brand-dark); color: var(--on-brand); }

@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
  .button { transition: background-color 0.15s, border-color 0.15s, color 0.15s, translate 0.15s; }
  .button:hover { translate: 0 -2px; }
}

@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --page: #101a14;
    --surface: #18251d;
    --text: #e6efe8;
    --muted: #a9bbae;
    --line: #2c3d32;
    --brand: #7fd6a2;
    --brand-dark: #a4e5bf;
    --on-brand: #0d2416;
    --warm: #4a3413;
    --on-warm: #ffd9a0;
    --shadow: 0 12px 32px rgb(0 0 0 / 0.4);
  }
}`,
]

// each step starts from the finished steps before it
const upTo = (n) => parts.slice(0, n).join('\n\n')
const step = (n, name) => ({
  file, html: page,
  starter: `${n ? upTo(n) + '\n\n' : ''}/* ── ${n + 1}. ${name} ── */\n`,
  solution: upTo(n + 1),
})

const phone = { t: 'img', src: '/designs/landing-phone.png', width: 260, height: 795, alt: 'The page on a phone. From top to bottom in one column: logo and menu, a large heading, two buttons, a card with three plants, three features, two price plans, two questions and the footer.', caption: 'phone, 390 pixels wide. Click to open it full size' }
const desktop = { t: 'img', src: '/designs/landing-desktop.png', width: 1280, height: 1910, alt: 'The page on a wide screen. The heading is on the left with the plant card on the right, the three features are next to each other, and so are the two price plans.', caption: 'desktop, 1280 pixels wide. Click to open it full size' }

// rules that only apply above a certain width, with that width in pixels
const wide = `${rules}.filter(r => r instanceof CSSMediaRule).map(r => ({ rule: r, em: r.conditionText.match(/(?:min-width:|width\\s*>=?)\\s*([\\d.]+)(rem|em|px)/) })).filter(x => x.em).map(x => ({ css: x.rule.cssText, from: x.em[1] * (x.em[2] === 'px' ? 1 : 16) }))`

export const projectPlan = {
  id: 'project-plan',
  title: 'Read the design',
  minutes: 40,
  blocks: [
    { t: 'p', text: 'In a job you rarely invent a page. You get a picture of it and build exactly that. In this project you rebuild a landing page from two screenshots. The HTML is finished, and you write every line of the CSS.' },
    phone,
    desktop,
    { t: 'h', text: 'What it must do' },
    { t: 'list', items: [
      'Look like the screenshots at 390 and 1280 pixels, and look right at every width in between, from 320 up',
      'Use variables for all colours, spaces and sizes',
      'Have clear hover and focus states',
      'Follow the dark mode of the device, and respect people who want less motion',
      'Get there without changing the HTML',
    ]},
    { t: 'h', text: 'Look before you write' },
    { t: 'p', text: 'Open both pictures full size and take ten minutes with a pencil. Good developers do this every time, because it shows how few different things there really are.' },
    { t: 'list', items: [
      'Colours: a page background, a white surface, dark text, a softer text, a line, one brand green, and a warm tint for "Water". Pick them from the picture with the eyedropper in the DevTools colour picker',
      'Font sizes: how many different ones do you count? Usually fewer than you first think',
      'Spaces: the same few distances come back again and again',
      'What repeats: buttons in two kinds, boxes with a thin line and round corners, small round tags',
      'What changes between phone and desktop: only the number of columns, and the size of headings and large spaces',
    ]},
    { t: 'h', text: 'Read the HTML' },
    { t: 'p', text: 'Below the task, open "the HTML you\'re working with". Note the class names, and which elements have none. Save it as index.html in a new folder next to an empty styles.css, or work in the editor below. Each step of this project starts there with everything from the steps before.' },
    { t: 'h', text: 'The order of work' },
    { t: 'list', items: [
      '1. Variables and base styles',
      '2. The phone layout: one column, right distances',
      '3. The components: buttons, cards, tags, plans',
      '4. Wider screens',
      '5. States, motion and the dark theme',
    ]},
    { t: 'p', text: 'First the large shapes, then the details. If you start with the shadow of a button, you will do it again later.' },
    { t: 'code', lang: 'text', code: `The finished version, for afterwards:
https://github.com/abhyudaysaksena06/emmersive_learning_mrdeveloper4u/tree/main/examples/landing-page` },
    { t: 'tip', text: 'Sprout is made up, so you may put your version online. Never publish a copy of a real company\'s page under its name, because it can be mistaken for a fraud.' },
  ],
  exercise: {
    task: 'Write step 1: variables in :root for at least five colours, two spaces, a corner radius and two font sizes that grow with clamp(). Set border-box everywhere, remove the default margins, and style the body, h1 and h2 with your variables. Your values may differ from the solution.',
    hint: 'For the h1, try clamp(2.25rem, 1.5rem + 3.5vw, 4rem).',
    ...step(0, 'Tokens and base'),
    tests: [
      { id: 'tokens', label: 'there are ten or more variables', expr: `new Set(${rules}.filter(r => r.selectorText === ':root').flatMap(r => [...r.style]).filter(p => p.startsWith('--'))).size >= 10` },
      { id: 'fluid', label: 'the h1 and h2 sizes grow with the screen', expr: `(${rules}.map(r => r.cssText).join().match(/clamp\\(/g) ?? []).length >= 2` },
      { id: 'base', label: 'border-box everywhere, and no margin around the page', expr: `getComputedStyle(document.querySelector('.plan')).boxSizing === 'border-box' && getComputedStyle(document.body).margin === '0px'` },
      { id: 'body', label: 'the body uses variables for its colours', expr: `${rules}.some(r => /body/.test(r.selectorText) && /background(-color)?: var\\(/.test(r.style.cssText) && /(^|[^-])color: var\\(/.test(r.style.cssText))` },
      { id: 'readable', label: 'the text has a contrast of at least 7', expr: `${contrast('getComputedStyle(document.body).color', 'getComputedStyle(document.body).backgroundColor')} >= 7` },
    ],
  },
}

export const projectPhone = {
  id: 'project-phone',
  title: 'Phone first: the layout',
  minutes: 50,
  blocks: [
    { t: 'p', text: 'Start narrow. On a phone there is one column, so the layout is mostly about distances. Set the DevTools device toolbar to 390 pixels and put the screenshot next to it.' },
    phone,
    { t: 'h', text: 'One width for everything' },
    { t: 'code', file: 'styles.css', code: `.site-header, main, .site-footer {
  width: min(100% - 3rem, 70rem);
  margin-inline: auto;
}`, explain: [
      'one rule for three elements — the logo, the headings and the footer then share exactly the same left edge',
      'min(100% - 3rem, 70rem) — 1.5rem of space on each side of a phone, and never wider than 70rem',
      'margin-inline: auto — in the middle on wide screens',
    ]},
    { t: 'h', text: 'The header' },
    { t: 'code', file: 'styles.css', code: `.site-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-s) var(--space-m);
  padding-block: var(--space-m);
}` },
    { t: 'p', text: 'With flex-wrap: wrap, the menu drops below the logo if it does not fit, for example on a very small phone or with large text. The gap has two values: a small one between lines, and a larger one between columns.' },
    { t: 'h', text: 'Space with gap' },
    { t: 'p', text: 'The base styles removed all margins, so nothing has a distance yet. Give it back on purpose: gap inside grids and rows, padding for sections, and a margin-top on the element that follows a heading.' },
    { t: 'h', text: 'Compare' },
    { t: 'list', items: [
      'Look at the distances first, and at the colours last',
      'Is the left edge of everything in one line?',
      'Make the window 320 pixels wide. Does the page scroll sideways?',
      'Set the browser zoom to 200%. Can you still read everything?',
    ]},
    { t: 'tip', text: 'Lay the screenshot half transparent over your page: an img with position: fixed, top and left 0, and opacity: 0.4. Every difference jumps out. Remove it afterwards.' },
  ],
  exercise: {
    task: 'Write step 2, the phone layout: a shared width for header, main and footer with space on both sides, the logo and menu in one row, the menu links next to each other, and grids with a gap for .hero, .features and .plans. Lines separate the sections.',
    hint: 'Write no media queries yet. display: grid with a gap is one column by default.',
    ...step(1, 'Phone layout'),
    tests: [
      { id: 'edge', label: 'header, main and footer share their edges', expr: `(() => { document.body.style.width = '390px'; const r = ['.site-header', 'main', '.site-footer'].map(q => document.querySelector(q).getBoundingClientRect()); document.body.style.width = ''; return r.every(x => Math.abs(x.left - r[0].left) < 1 && Math.abs(x.right - r[0].right) < 1) && r[0].left >= 12 && r[0].left <= 40 })()` },
      { id: 'max', label: 'on a wide page the content is centered and has a maximum', expr: `(() => { document.body.style.width = '3000px'; const r = document.querySelector('main').getBoundingClientRect(); document.body.style.width = ''; return r.width <= 1300 && Math.abs(r.left + r.right - 3000) < 3 })()` },
      { id: 'header', label: 'the logo and the menu are in one row, with links next to each other', expr: `(() => { const h = document.querySelector('.site-header'); const [a, b, c] = [...document.querySelectorAll('.nav-links li')].map(x => x.getBoundingClientRect()); return getComputedStyle(h).display === 'flex' && a.top === b.top && b.left - a.right >= 8 && c.left - b.right >= 8 })()` },
      { id: 'grids', label: 'the hero, features and plans are grids with a gap', expr: `['.hero', '.features', '.plans'].every(q => { const s = getComputedStyle(document.querySelector(q)); return s.display === 'grid' && parseFloat(s.rowGap) >= 12 })` },
      { id: 'sections', label: 'sections have space and a line between them', expr: `[...document.querySelectorAll('.section')].every(e => { const s = getComputedStyle(e); return parseFloat(s.paddingTop) >= 32 && parseFloat(s.borderTopWidth) >= 1 })` },
    ],
  },
}

export const projectComponents = {
  id: 'project-components',
  title: 'Buttons, cards, tags & plans',
  minutes: 50,
  blocks: [
    { t: 'p', text: 'Now the page gets its character. Build each component once, with one class, so that it looks the same everywhere it is used.' },
    phone,
    { t: 'h', text: 'Two kinds of button' },
    { t: 'code', file: 'styles.css', code: `.button {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  border: 2px solid var(--brand);
  border-radius: 999px;
  background: var(--brand);
  color: var(--on-brand);
  font-weight: 650;
  text-decoration: none;
}
.button-quiet { background: transparent; color: var(--brand); }`, explain: [
      'border: 2px solid — on both kinds, so that they are equally high',
      'border-radius: 999px — more than half of any height gives round ends',
      '.button-quiet — changes only what differs. The HTML uses both classes together',
    ]},
    { t: 'p', text: 'One full button per section shows people where to go. The quiet one is the second choice.' },
    { t: 'h', text: 'A list of tasks' },
    { t: 'code', file: 'styles.css', code: `.task-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-s);
  padding-block: 0.9rem;
}
.task-list li + li { border-top: 1px solid var(--line); }` },
    { t: 'p', text: 'li + li means every item that comes after another one. So there is a line between items, and none at the top.' },
    { t: 'h', text: 'What the cards share' },
    { t: 'p', text: 'The card in the hero and the price plans have the same surface, border and corners. Write that once for both, and add only the differences: a shadow for one, and a green border for the recommended plan.' },
    { t: 'h', text: 'Compare again' },
    { t: 'list', items: [
      'Are the buttons as high as in the picture? About 48 pixels is good for a finger',
      'Does the price stand out most in each plan?',
      'Check the tag "Water": dark brown on pale orange needs a contrast of 4.5',
    ]},
    { t: 'tip', text: 'Stuck on a detail? Set a time limit of ten minutes, write it down and go on. Many details solve themselves once the rest is right.' },
  ],
  exercise: {
    task: 'Write step 3, the components: both kinds of button, the surface of the hero card and the plans, the task rows with their tags, the features, the prices, and the questions.',
    hint: 'Let .hero-card and .plan share one rule. Rows with something at both ends are flex with space-between.',
    ...step(2, 'Components'),
    tests: [
      { id: 'buttons', label: 'buttons are round, at least 44px high, and come in two kinds', expr: `(() => { const [a, b] = document.querySelectorAll('.actions .button'); const s = getComputedStyle(a), q = getComputedStyle(b); return a.offsetHeight >= 44 && a.offsetHeight === b.offsetHeight && parseFloat(s.borderTopLeftRadius) >= 20 && s.backgroundColor !== q.backgroundColor && s.textDecorationLine === 'none' })()` },
      { id: 'contrast', label: 'the button text has a contrast of at least 4.5', expr: `${contrast("getComputedStyle(document.querySelector('.actions .button')).color", "getComputedStyle(document.querySelector('.actions .button')).backgroundColor")} >= 4.5` },
      { id: 'cards', label: 'the hero card and the plans share surface, border and corners', expr: `(() => { const [h, p] = ['.hero-card', '.plan'].map(q => getComputedStyle(document.querySelector(q))); return h.backgroundColor !== 'rgba(0, 0, 0, 0)' && h.backgroundColor === p.backgroundColor && h.borderTopLeftRadius === p.borderTopLeftRadius && parseFloat(p.borderTopLeftRadius) >= 6 && parseFloat(p.borderTopWidth) >= 1 && parseFloat(p.paddingLeft) >= 12 })()` },
      { id: 'tasks', label: 'each plant is on the left and its tag on the right', expr: `[...document.querySelectorAll('.task-list li')].every(l => { const r = l.getBoundingClientRect(), t = l.querySelector('.tag').getBoundingClientRect(), n = l.firstElementChild.getBoundingClientRect(); return Math.abs(r.right - t.right) < 2 && n.right < t.left && Math.abs((n.top + n.bottom) - (t.top + t.bottom)) < 4 })` },
      { id: 'due', label: '"Water" stands out from "In 9 days", and is readable', expr: `getComputedStyle(document.querySelector('.tag-due')).backgroundColor !== getComputedStyle(document.querySelector('.tag:not(.tag-due)')).backgroundColor && ${contrast("getComputedStyle(document.querySelector('.tag-due')).color", "getComputedStyle(document.querySelector('.tag-due')).backgroundColor")} >= 4.5` },
      { id: 'featured', label: 'the recommended plan has another border', expr: `(() => { const [a, b] = [...document.querySelectorAll('.plan')].map(p => getComputedStyle(p)); return a.borderTopColor !== b.borderTopColor })()` },
      { id: 'price', label: 'the price is the largest text in a plan', expr: `parseFloat(getComputedStyle(document.querySelector('.price')).fontSize) > parseFloat(getComputedStyle(document.querySelector('.plan h3')).fontSize)` },
    ],
  },
}

export const projectWide = {
  id: 'project-wide',
  title: 'From phone to desktop',
  minutes: 35,
  blocks: [
    { t: 'p', text: 'Now pull the window slowly wider and watch. At some width the page starts to look stretched. That is where you need a media query, not at the width of some famous phone or tablet.' },
    desktop,
    { t: 'h', text: 'Only what changes' },
    { t: 'code', file: 'styles.css', code: `@media (min-width: 40rem) {
  .plans { grid-template-columns: 1fr 1fr; }
}

@media (min-width: 56rem) {
  .hero { grid-template-columns: 1.3fr 1fr; align-items: center; gap: 4rem; }
  .features { grid-template-columns: repeat(3, 1fr); gap: 2.5rem; }
}`, explain: [
      '40rem — 640 pixels. Two plans of about 280 pixels fit next to each other from here',
      '56rem — 896 pixels. Three features need more room, and so does the hero',
      '1.3fr 1fr — the text gets a little more than the card, as in the picture',
      'rem in a media query — follows the text size the visitor has chosen, so large text keeps the simple layout for longer',
    ]},
    { t: 'p', text: 'That is all. Headings and large spaces already grow by themselves with clamp(), and the width has its limit from step 2.' },
    { t: 'h', text: 'Test the widths in between' },
    { t: 'list', items: [
      'Drag from 320 to 1600 pixels. Is there any width at which it looks broken?',
      'Look closely just before and just after each change',
      'Is there a line of text longer than about 75 characters?',
      'Set the zoom to 200% on a 1280 pixel window. You should get the layout for small screens',
    ]},
    { t: 'tip', text: 'In Chrome, the device toolbar has "Show media queries" in its menu. It draws a bar for each one, and you can click to jump there.' },
  ],
  exercise: {
    task: 'Write step 4: at a width of your choice between 500 and 800 pixels the two plans stand next to each other. Between 700 and 1100 pixels, the hero gets two columns with its content centered vertically, and the features get three.',
    hint: 'Use min-width. The preview below may be narrower than your breakpoint, so also try it in your own browser.',
    ...step(3, 'Wider screens'),
    tests: [
      { id: 'plans', label: 'the plans get two columns from 500 to 800 pixels', expr: `${wide}.some(m => m.from >= 500 && m.from <= 800 && /\\.plans[^}]*grid-template-columns/.test(m.css))` },
      { id: 'hero', label: 'the hero gets two columns, centered, from 700 to 1100 pixels', expr: `${wide}.some(m => m.from >= 700 && m.from <= 1100 && /\\.hero \\{[^}]*grid-template-columns/.test(m.css) && /\\.hero \\{[^}]*(align-items|place-items): center/.test(m.css))` },
      { id: 'features', label: 'the features get three columns from 700 to 1100 pixels', expr: `${wide}.some(m => m.from >= 700 && m.from <= 1100 && /\\.features[^}]*grid-template-columns: (repeat\\(3|\\S+ \\S+ \\S+;)/.test(m.css))` },
      { id: 'phone', label: 'without a media query everything is still one column', expr: `['.hero', '.features', '.plans'].every(q => ![...document.styleSheets].flatMap(s => [...s.cssRules]).some(r => r.selectorText?.split(', ').includes(q) && r.style.gridTemplateColumns))` },
      { id: 'sideways', label: 'the page does not scroll sideways', expr: `document.documentElement.scrollWidth <= document.documentElement.clientWidth` },
    ],
  },
}

export const projectPolish = {
  id: 'project-polish',
  title: 'States, dark theme & launch',
  minutes: 60,
  blocks: [
    { t: 'p', text: 'The screenshots show a page that nobody touches. Real visitors move over it, tab through it, and open it at night. Designers often forget these states, so a developer who adds them stands out.' },
    { t: 'h', text: 'Hover, focus and motion' },
    { t: 'code', file: 'styles.css', code: `@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
  .button { transition: background-color 0.15s, border-color 0.15s, color 0.15s, translate 0.15s; }
  .button:hover { translate: 0 -2px; }
}`, explain: [
      'no-preference — motion is something you add for those who like it, so nobody has to switch it off',
      'translate — moves the button without moving its neighbours',
      'the list of properties — says exactly what changes. transition: all also animates things you did not mean to',
    ]},
    { t: 'h', text: 'The dark theme' },
    { t: 'p', text: 'Because every colour is a variable, the dark theme is only a new set of values. The brand green becomes lighter, so it stands out on dark, and the text on the button becomes dark instead of white.' },
    { t: 'code', file: 'styles.css', code: `@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --page: #101a14;
    --surface: #18251d;
    --text: #e6efe8;
    --muted: #a9bbae;
    --line: #2c3d32;
    --brand: #7fd6a2;
    --brand-dark: #a4e5bf;
    --on-brand: #0d2416;
    --warm: #4a3413;
    --on-warm: #ffd9a0;
    --shadow: 0 12px 32px rgb(0 0 0 / 0.4);
  }
}` },
    { t: 'h', text: 'The last check' },
    { t: 'list', items: [
      'Tab through the page. Is the ring visible on every link, button and question?',
      'Switch on dark mode in the Rendering panel. Is every text readable, including the small tags?',
      'Run Lighthouse and look at the accessibility result',
      'Compare with both screenshots once more, then ask someone else to find three differences',
      'Open it in another browser than your own',
    ]},
    { t: 'h', text: 'Put it online' },
    { t: 'p', text: 'Publish it as you learned in the HTML track. In the README, show the screenshot you worked from next to your result, and write down two decisions, for example why you chose your breakpoints. That is what an interviewer will ask about.' },
    { t: 'h', text: 'Make it yours' },
    { t: 'list', items: [
      'Change only the variables, and turn it into another brand',
      'Turn the features into cards that adapt with a container query',
      'Add a theme switch, as in the dark theme lesson',
      'Rebuild the start page of an app you like for practice, and keep it on your own computer',
    ]},
    { t: 'tip', text: 'Do the whole page again in a month, without looking at your first version. It will take a third of the time, and that is the best proof that you have learned it.' },
  ],
  exercise: {
    task: 'Write step 5: hover styles for links and buttons, transitions only for people who do not mind motion, and a dark theme that changes at least six variables. Then publish the page.',
    hint: 'In the dark theme, set --on-brand to a dark colour if the brand colour becomes light.',
    ...step(4, 'States, motion and dark theme'),
    tests: [
      { id: 'hover', label: 'links and buttons change on hover', expr: `${rules}.some(r => /\\.button[^,]*:hover/.test(r.selectorText)) && ${rules}.some(r => /a:hover/.test(r.selectorText))` },
      { id: 'focus', label: 'the focus is clearly visible', expr: `${rules}.some(r => /:focus-visible/.test(r.selectorText) && /outline(-width)?:[^;]*?(\\b([2-9]|\\d\\d)(\\.\\d+)?px|\\.\\d+r?em)/.test(r.style.cssText))` },
      { id: 'motion', label: 'transitions respect people who want less motion', expr: `${rules}.some(r => r instanceof CSSMediaRule && /prefers-reduced-motion/.test(r.conditionText) && /transition/.test(r.cssText))` },
      { id: 'dark', label: 'the dark theme changes six or more variables', expr: `${rules}.some(r => r instanceof CSSMediaRule && /prefers-color-scheme: dark/.test(r.conditionText) && (r.cssText.match(/--[\\w-]+:/g) ?? []).length >= 6)` },
      { id: 'dark-contrast', label: 'the button is readable in the dark theme', expr: `(() => { const root = document.documentElement; const dark = ${rules}.find(r => r instanceof CSSMediaRule && /prefers-color-scheme: dark/.test(r.conditionText)); const vars = [...dark.cssRules].flatMap(r => [...r.style].filter(p => p.startsWith('--')).map(p => [p, r.style.getPropertyValue(p)])); vars.forEach(([p, v]) => root.style.setProperty(p, v)); const b = document.querySelector('.actions .button'); b.style.transition = 'none'; const ratio = ${contrast('getComputedStyle(b).color', 'getComputedStyle(b).backgroundColor')}; vars.forEach(([p]) => root.style.removeProperty(p)); return ratio >= 4.5 })()` },
    ],
  },
}
