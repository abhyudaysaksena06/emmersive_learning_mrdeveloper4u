// Missions that go with the HTML and CSS tracks. Same shape as missions.js, plus
//   track     the course a mission belongs to
//   hint      a nudge in words, on each step
//   solution  the complete files after that step
// Snippets are starting points with the thinking left out, not answers.

const rules = `(function all(list) { return [...list].flatMap(r => [r, ...(r.cssRules ? all(r.cssRules) : [])]) })([...document.styleSheets].flatMap(s => [...s.cssRules]))`

// ── solutions, built up step by step ──

const eventHead = `<header>
  <a href="#">Riverside Film Club</a>
  <nav aria-label="Main">
    <a href="#programme">Programme</a>
    <a href="#questions">Questions</a>
  </nav>
</header>
`
const eventIntro = `  <h1>Films by the river</h1>
  <p>Three evenings in <time datetime="2027-07">July 2027</time>, under the open sky.</p>
`
const eventTable = `
  <h2 id="programme">Programme</h2>
  <table>
    <caption>Films in July</caption>
    <thead>
      <tr><th scope="col">Film</th><th scope="col">Day</th><th scope="col">Starts</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">Metropolis</th><td>Friday</td><td>9 pm</td></tr>
      <tr><th scope="row">Playtime</th><td>Saturday</td><td>9:30 pm</td></tr>
    </tbody>
  </table>
`
const eventFaq = `
  <h2 id="questions">Questions</h2>
  <details name="faq">
    <summary>What if it rains?</summary>
    <p>We show the film in the boathouse.</p>
  </details>
  <details name="faq">
    <summary>Can I bring my dog?</summary>
    <p>Yes, on a lead.</p>
  </details>
`
const eventFooter = `<footer>
  <address><a href="mailto:hello@example.com">hello@example.com</a></address>
</footer>
`
const eventPage = (main, footer = '') => ({ 'index.html': `${eventHead}<main>\n${main}</main>\n${footer}` })

const bookingForm = (fields) => ({ 'index.html': `<h1>Rent a bike</h1>\n<form action="/bookings" method="post">\n${fields}\n  <button>Book it</button>\n</form>\n` })
const nameEmail = `  <p><label for="name">Name</label>
  <input id="name" name="name" autocomplete="name" required /></p>
  <p><label for="email">Email</label>
  <input id="email" name="email" type="email" autocomplete="email" required /></p>`
const bikes = `
  <fieldset>
    <legend>Which bike?</legend>
    <label><input type="radio" name="bike" value="city" required /> City</label>
    <label><input type="radio" name="bike" value="mountain" /> Mountain</label>
    <label><input type="radio" name="bike" value="cargo" /> Cargo</label>
  </fieldset>`
const days = `
  <p><label for="day">Day</label>
  <input id="day" name="day" type="date" min="2027-01-01" required /></p>
  <p><label for="hours">Hours</label>
  <input id="hours" name="hours" type="number" min="1" max="8" value="2" required /></p>`
const code = `
  <p><label for="code">Member code</label>
  <span id="code-help">Three capital letters and two digits, such as ABC12.</span>
  <input id="code" name="code" pattern="[A-Z]{3}[0-9]{2}" title="Three capital letters and two digits" aria-describedby="code-help" /></p>`

const planHtml = `<article class="plan">
  <p class="badge">Most popular</p>
  <h2>Plus</h2>
  <p class="price">$12 <small>a month</small></p>
  <ul class="perks">
    <li>Unlimited projects</li>
    <li>Share with five people</li>
    <li>Answers within a day</li>
  </ul>
  <a class="button" href="#">Try it free</a>
</article>
`
const planCss = [
  `body { font-family: system-ui, sans-serif; }

.plan {
  box-sizing: border-box;
  max-width: 320px;
  margin: 40px auto;
  padding: 24px;
  border: 1px solid #cbd5e1;
  border-radius: 16px;
  box-shadow: 0 12px 32px rgb(15 23 42 / 0.12);
}
`,
  `
.price { font-size: 2.5rem; font-weight: 800; margin: 0; }
.price small { font-size: 1rem; font-weight: 400; }
.perks { list-style: none; padding: 0; }
.perks li { padding: 6px 0; }
.perks li::before { content: "✓"; margin-right: 10px; color: #15803d; }
`,
  `
.plan { position: relative; }
.badge {
  position: absolute;
  top: 0;
  left: 50%;
  translate: -50% -50%;
  margin: 0;
  padding: 4px 14px;
  border-radius: 99px;
  background: #7c3aed;
  color: white;
  white-space: nowrap;
}
`,
  `
.button {
  display: block;
  padding: 12px;
  border-radius: 10px;
  background: #7c3aed;
  color: white;
  text-align: center;
  text-decoration: none;
  transition: background-color 0.15s;
}
.button:hover { background: #5b21b6; }
.button:focus-visible { outline: 3px solid #f59e0b; outline-offset: 3px; }
`,
]

const dashHtml = `<div class="app">
  <header class="top"><strong>Studio</strong> <a class="account" href="#">Ada</a></header>
  <nav class="side"><a href="#">Projects</a> <a href="#">Calendar</a> <a href="#">Settings</a></nav>
  <main class="main">
    <h1>Projects</h1>
    <div class="tiles">
      <div class="tile"><b>Website</b><p>12 tasks left</p></div>
      <div class="tile"><b>Poster</b><p>Waiting for an answer from the client about the colours</p></div>
      <div class="tile"><b>Podcast</b><p>Done</p></div>
      <div class="tile"><b>Book</b><p>3 tasks left</p></div>
    </div>
  </main>
</div>
`
const dashCss = [
  `* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }

.top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;
  background: #1e293b;
  color: white;
}
.account { color: white; }
`,
  `
.app {
  display: grid;
  grid-template-columns: 130px minmax(0, 1fr);
  grid-template-areas:
    "top  top"
    "side main";
}
.top { grid-area: top; }
.side { grid-area: side; }
.main { grid-area: main; }
`,
  `
.side { display: grid; align-content: start; gap: 8px; padding: 20px; background: #f1f5f9; }
.main { padding: 20px; }
.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr));
  gap: 16px;
}
.tile { padding: 16px; border: 1px solid #cbd5e1; border-radius: 10px; }
`,
  `
@media (max-width: 500px) {
  .app {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "top" "side" "main";
  }
  .side { display: flex; flex-wrap: wrap; }
}
`,
]
const upTo = (html, css, n) => ({ 'index.html': html, 'styles.css': css.slice(0, n).join('') })

export const htmlCssMissions = [
  {
    id: 'html-event-page',
    title: '19 · HTML page',
    track: 'html',
    type: 'code',
    mode: 'plain',
    heading: 'Mission 19 · A page with a purpose',
    blurb: 'A film club needs a page for its summer programme. Build it with tags that mean something, and no divs at all.',
    files: { 'index.html': `<!-- Riverside Film Club, summer programme -->\n` },
    steps: [
      {
        title: 'The frame',
        text: 'Add a header with the name of the club and a navigation named "Main" with two links: one to #programme and one to #questions. Below it, add a main with an h1, and a paragraph that mentions July 2027 in a time element.',
        hint: 'A navigation gets a name with `aria-label`. The time element needs a `datetime` that a computer can read: the year first, then the month as two digits, with a hyphen between them.',
        snippet: { file: 'index.html', code: `<header>\n  <!-- name and nav -->\n</header>\n<main>\n  <!-- h1 and intro -->\n</main>\n` },
        solution: eventPage(eventIntro),
        tests: [
          { id: 'frame', label: 'a header and a main, with the h1 in main', expr: `document.querySelectorAll('header').length === 1 && document.querySelectorAll('main').length === 1 && !!document.querySelector('main h1')?.textContent.trim()` },
          { id: 'nav', label: 'a navigation named Main links to both sections', expr: `!!document.querySelector('header nav[aria-label="Main"] a[href="#programme"]') && !!document.querySelector('header nav a[href="#questions"]')` },
          { id: 'time', label: 'the month is a time element', expr: `document.querySelector('main p time')?.getAttribute('datetime')?.startsWith('2027-07')` },
        ],
      },
      {
        title: 'The programme',
        text: 'Add an h2 with the id programme, and a table with a caption, three columns (film, day, start time) and at least two films. Each film name is the header of its row.',
        hint: 'A header cell is a `th`, both at the top of a column and at the start of a row. Its `scope` tells a screen reader which of the two it is.',
        snippet: { file: 'index.html', code: `<h2 id="programme">Programme</h2>\n<table>\n  <!-- caption, thead, tbody -->\n</table>\n` },
        solution: eventPage(eventIntro + eventTable),
        tests: [
          { id: 'programme', label: 'the link in the navigation leads to the h2', expr: `document.querySelector('#programme')?.tagName === 'H2'` },
          { id: 'table', label: 'the table has a caption and three column headers', expr: `!!document.querySelector('table > caption')?.textContent.trim() && document.querySelectorAll('th[scope="col"]').length === 3` },
          { id: 'films', label: 'two or more films name their rows', expr: `document.querySelectorAll('tbody th[scope="row"], table tr:not(:first-child) th[scope="row"]').length >= 2 && document.querySelectorAll('td').length >= 4` },
        ],
      },
      {
        title: 'Questions that open',
        text: 'Add an h2 with the id questions and at least two questions that open and close without JavaScript. Opening one closes the other.',
        hint: 'details elements with the same name behave like radio buttons.',
        snippet: { file: 'index.html', code: `<details>\n  <summary>What if it rains?</summary>\n  <!-- answer -->\n</details>\n` },
        solution: eventPage(eventIntro + eventTable + eventFaq),
        tests: [
          { id: 'questions', label: 'the second link leads to the h2', expr: `document.querySelector('#questions')?.tagName === 'H2'` },
          { id: 'details', label: 'two or more questions, each with a summary', expr: `document.querySelectorAll('details > summary:first-child').length >= 2` },
          { id: 'one-open', label: 'opening one closes the other', expr: `(async () => { const [a, b] = document.querySelectorAll('details'); const was = [a.open, b.open]; a.open = true; b.open = true; await new Promise(r => setTimeout(r, 30)); const ok = !a.open && b.open; b.open = was[1]; a.open = was[0]; return ok })()` },
        ],
      },
      {
        title: 'Boss check: a page for everyone',
        text: 'Add a footer with an address that holds an email link. Then check the whole page: no divs, no skipped heading level, and every link has text.',
        hint: 'The footer comes after main, not inside it. The link starts with mailto:.',
        snippet: { file: 'index.html', code: `<footer>\n  <!-- address with an email link -->\n</footer>\n` },
        solution: eventPage(eventIntro + eventTable + eventFaq, eventFooter),
        tests: [
          { id: 'contact', label: 'the footer has an email link in an address', expr: `!!document.querySelector('footer address a[href^="mailto:"]') && !document.querySelector('main footer')` },
          { id: 'no-divs', label: 'there are no divs', expr: `document.querySelectorAll('div').length === 0` },
          { id: 'outline', label: 'the headings do not skip a level', expr: `(() => { const h = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(x => +x.tagName[1]); return h[0] === 1 && h.filter(n => n === 1).length === 1 && h.every((n, i) => !i || n <= h[i - 1] + 1) })()` },
          { id: 'link-text', label: 'every link has text', expr: `[...document.querySelectorAll('a')].every(a => a.textContent.trim() && a.getAttribute('href'))` },
        ],
      },
    ],
  },
  {
    id: 'html-booking-form',
    title: '20 · HTML form',
    track: 'html',
    type: 'code',
    mode: 'plain',
    heading: 'Mission 20 · A form that helps',
    blurb: 'A bike rental loses customers because its form is annoying. Build one that is quick to fill in and hard to get wrong, without JavaScript.',
    files: { 'index.html': `<h1>Rent a bike</h1>\n<form action="/bookings" method="post">\n\n  <button>Book it</button>\n</form>\n` },
    steps: [
      {
        title: 'Who are you?',
        text: 'Inside the form, add a name and an email field. Both are required, have a label and a name, and can be filled in by the browser.',
        hint: 'The browser fills in a field when its `autocomplete` says what belongs there. Have you also chosen the right `type` for the address, and marked both fields as required?',
        snippet: { file: 'index.html', code: `<p><label for="name">Name</label>\n<input id="name" /></p>\n<!-- complete it, then add the email field. Move both into the form -->\n` },
        solution: bookingForm(nameEmail),
        tests: [
          { id: 'who', label: 'both fields are in the form and required', expr: `!!document.querySelector('form [autocomplete="name"][required]') && !!document.querySelector('form [type="email"][required]')` },
          { id: 'autofill', label: 'the browser can fill in both', expr: `!!document.querySelector('[autocomplete="name"]') && !!document.querySelector('[type="email"][autocomplete="email"]')` },
          { id: 'who-labels', label: 'every field has a label and a name', expr: `document.querySelectorAll('form input').length >= 2 && [...document.querySelectorAll('form input')].every(i => i.labels.length && i.name)` },
        ],
      },
      {
        title: 'Which bike?',
        text: 'Let people choose exactly one of three bikes: city, mountain or cargo. Group the choices under the question, and make an answer required.',
        hint: 'Radio buttons with the same name and different values, inside a fieldset with a legend.',
        snippet: { file: 'index.html', code: `<fieldset>\n  <legend>Which bike?</legend>\n  <!-- three choices -->\n</fieldset>\n` },
        solution: bookingForm(nameEmail + bikes),
        tests: [
          { id: 'bikes', label: 'one of three can be chosen', expr: `(() => { const r = [...document.querySelectorAll('form fieldset [type="radio"]')]; if (r.length !== 3 || !r[0].name) return false; r.forEach(x => { x.checked = true }); const one = r.filter(x => x.checked).length === 1; r.forEach(x => { x.checked = false }); return one })()` },
          { id: 'values', label: 'the values city, mountain and cargo are sent', expr: `[...document.querySelectorAll('[type="radio"]')].map(r => r.value).sort().join() === 'cargo,city,mountain'` },
          { id: 'legend', label: 'the group has a question and needs an answer', expr: `!!document.querySelector('fieldset > legend')?.textContent.trim() && !!document.querySelector('[type="radio"][required]')` },
        ],
      },
      {
        title: 'When, and for how long?',
        text: 'Add a required date from 1 January 2027 on, and a number of hours from 1 to 8 that starts at 2.',
        hint: 'min works for dates too, written as 2027-01-01.',
        snippet: { file: 'index.html', code: `<p><label for="day">Day</label>\n<input id="day" name="day" type="date" /></p>\n` },
        solution: bookingForm(nameEmail + bikes + days),
        tests: [
          { id: 'day', label: 'dates before 2027 are refused', expr: `(() => { const d = document.querySelector('form [type="date"]'); const was = d.value; d.value = '2026-12-31'; const early = d.checkValidity(); d.value = '2027-01-01'; const ok = d.checkValidity(); d.value = was; return !early && ok && d.required })()` },
          { id: 'hours', label: '1 to 8 hours, starting at 2', expr: `(() => { const h = document.querySelector('form [type="number"]'); const first = h.value; const ok = v => { h.value = v; return h.checkValidity() }; const range = ok('1') && ok('8') && !ok('0') && !ok('9'); h.value = first; return first === '2' && range })()` },
          { id: 'when-labels', label: 'both have a label and a name', expr: `['date', 'number'].every(t => { const i = document.querySelector('form [type="' + t + '"]'); return i.labels.length && i.name })` },
        ],
      },
      {
        title: 'Boss check: explain the rule',
        text: 'Members have a code such as ABC12: three capital letters and two digits. Add an optional field named code that checks this, with a visible explanation that a screen reader reads out together with the field.',
        hint: 'pattern checks the value, and aria-describedby points to the id of the explanation.',
        snippet: { file: 'index.html', code: `<p><label for="code">Member code</label>\n<span id="code-help"><!-- explain it --></span>\n<input id="code" name="code" /></p>\n` },
        solution: bookingForm(nameEmail + bikes + days + code),
        tests: [
          { id: 'code', label: 'ABC12 is accepted, and so is an empty field', expr: `['ABC12', ''].every(v => { const c = document.querySelector('form [name="code"]'); c.value = v; const ok = c.checkValidity(); c.value = ''; return ok })` },
          { id: 'code-wrong', label: 'abc12, AB123 and ABC123 are refused', expr: `['abc12', 'AB123', 'ABC123'].every(v => { const c = document.querySelector('form [name="code"]'); c.value = v; const ok = c.checkValidity(); c.value = ''; return !ok })` },
          { id: 'code-help', label: 'the explanation is connected to the field', expr: `(document.getElementById(document.querySelector('[name="code"]').getAttribute('aria-describedby'))?.textContent.trim().length ?? 0) >= 15` },
          { id: 'all-labels', label: 'every field in the form has a label and a name', expr: `[...document.querySelectorAll('form input')].length >= 8 && [...document.querySelectorAll('form input')].every(i => i.labels.length && i.name)` },
        ],
      },
    ],
  },
  {
    id: 'css-plan-card',
    title: '21 · CSS card',
    track: 'css',
    type: 'code',
    mode: 'plain',
    heading: 'Mission 21 · A card that sells',
    blurb: 'Turn plain HTML into a price card you would find on a real product page. You only write CSS.',
    files: { 'index.html': planHtml, 'styles.css': `/* The HTML is finished. Work in this file. */\n` },
    steps: [
      {
        title: 'Make it a card',
        text: 'Give .plan a width of at most 320px in the middle of the page, padding of at least 16px, a thin border, rounded corners and a soft shadow.',
        hint: 'max-width with margin: 40px auto. A soft shadow is large and very transparent.',
        snippet: { file: 'styles.css', code: `body { font-family: system-ui, sans-serif; }\n\n.plan {\n  /* width, space, border, corners, shadow */\n}\n` },
        solution: upTo(planHtml, planCss, 1),
        tests: [
          { id: 'card', label: 'at most 320px wide, and centered', expr: `(() => { const b = document.body, p = document.querySelector('.plan'); b.style.width = '1200px'; const r = p.getBoundingClientRect(), o = b.getBoundingClientRect(); b.style.width = ''; return r.width <= 370 && r.width >= 200 && Math.abs((r.left - o.left) - (o.right - r.right)) < 3 })()` },
          { id: 'space', label: 'padding, border and rounded corners', expr: `(() => { const s = getComputedStyle(document.querySelector('.plan')); return parseFloat(s.paddingLeft) >= 16 && parseFloat(s.borderTopWidth) > 0 && parseFloat(s.borderTopLeftRadius) >= 6 })()` },
          { id: 'shadow', label: 'a shadow', expr: `getComputedStyle(document.querySelector('.plan')).boxShadow !== 'none'` },
        ],
      },
      {
        title: 'What matters most',
        text: 'Make the price at least 32px and bold, with "a month" small and normal next to it. Remove the bullets from the list, and put a tick in front of every item with ::before.',
        hint: 'The bullets belong to the `list-style` of the list. Nothing shows up in `::before` until you give it `content`, even when everything else is right.',
        snippet: { file: 'styles.css', code: `.price { }\n.price small { }\n.perks { }\n.perks li::before { }\n` },
        solution: upTo(planHtml, planCss, 2),
        tests: [
          { id: 'price', label: 'the price is large and bold', expr: `(() => { const s = getComputedStyle(document.querySelector('.price')); return parseFloat(s.fontSize) >= 32 && +s.fontWeight >= 600 })()` },
          { id: 'small', label: '"a month" is small and normal', expr: `(() => { const s = getComputedStyle(document.querySelector('.price small')); return parseFloat(s.fontSize) <= 20 && +s.fontWeight <= 500 })()` },
          { id: 'ticks', label: 'ticks instead of bullets', expr: `getComputedStyle(document.querySelector('.perks li')).listStyleType === 'none' && /[✓✔☑✅]|2713|2714/.test(getComputedStyle(document.querySelector('.perks li'), '::before').content)` },
        ],
      },
      {
        title: 'A badge on the edge',
        text: 'Place the badge on the top edge of the card: centered from left to right, half above the edge and half below it. Give it a background and round ends.',
        hint: 'relative on the card, absolute on the badge. Then left: 50% and translate: -50% -50%. The badge is a p, so it also has a margin.',
        snippet: { file: 'styles.css', code: `.plan { position: relative; }\n.badge {\n  position: absolute;\n  /* where? */\n}\n` },
        solution: upTo(planHtml, planCss, 3),
        tests: [
          { id: 'badge', label: 'centered from left to right', expr: `(() => { const b = document.querySelector('.badge').getBoundingClientRect(), p = document.querySelector('.plan').getBoundingClientRect(); return b.width < p.width * 0.8 && Math.abs((b.left + b.right) - (p.left + p.right)) < 4 })()` },
          { id: 'badge-edge', label: 'half above and half below the edge', expr: `(() => { const b = document.querySelector('.badge').getBoundingClientRect(), p = document.querySelector('.plan').getBoundingClientRect(); return Math.abs((b.top + b.bottom) / 2 - p.top) < 4 })()` },
          { id: 'badge-look', label: 'a background and round ends', expr: `(() => { const e = document.querySelector('.badge'), s = getComputedStyle(e); return s.backgroundColor !== 'rgba(0, 0, 0, 0)' && parseFloat(s.borderTopLeftRadius) >= 10 })()` },
        ],
      },
      {
        title: 'Boss check: a button for everyone',
        text: 'Turn .button into a full-width button that is at least 44px high, with centered text and no underline. It changes smoothly on hover, and shows a clear ring for keyboard users.',
        hint: 'A link is inline, so give it display: block. The transition goes on .button, not on :hover.',
        snippet: { file: 'styles.css', code: `.button { }\n.button:hover { }\n.button:focus-visible { }\n` },
        solution: upTo(planHtml, planCss, 4),
        tests: [
          { id: 'button', label: 'as wide as the card and at least 44px high', expr: `(() => { const e = document.querySelector('.button'), p = document.querySelector('.plan'), s = getComputedStyle(p); return Math.abs(e.offsetWidth - (p.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight))) < 2 && e.offsetHeight >= 44 })()` },
          { id: 'button-text', label: 'centered text without an underline', expr: `(() => { const s = getComputedStyle(document.querySelector('.button')); return (s.textAlign === 'center' || s.justifyContent === 'center' || s.placeItems.includes('center')) && s.textDecorationLine === 'none' })()` },
          { id: 'button-hover', label: 'it changes smoothly on hover', expr: `${rules}.some(r => /\\.button:hover/.test(r.selectorText) && r.style.length > 0) && getComputedStyle(document.querySelector('.button')).transitionDuration.split(',').some(d => parseFloat(d) > 0)` },
          { id: 'button-focus', label: 'keyboard users see a ring', expr: `${rules}.some(r => /:focus-visible/.test(r.selectorText) && /outline:(?!\\s*(none|0))/.test(r.style.cssText))` },
        ],
      },
    ],
  },
  {
    id: 'css-dashboard',
    title: '22 · CSS layout',
    track: 'css',
    type: 'code',
    mode: 'plain',
    heading: 'Mission 22 · Lay out an app',
    blurb: 'A top bar, a side menu and tiles: the layout behind half of all web apps. Build it with flexbox and grid, and make it work on a phone.',
    files: { 'index.html': dashHtml, 'styles.css': `/* The HTML is finished. Work in this file. */\n* { box-sizing: border-box; }\n` },
    steps: [
      {
        title: 'The top bar',
        text: 'Remove the margin around the page. Put the name of the app on the left of .top and the account link on the right, centered vertically. Give the bar a dark background with light text.',
        hint: 'The link has its own colour, so set it as well.',
        snippet: { file: 'styles.css', code: `body { margin: 0; font-family: system-ui, sans-serif; }\n\n.top {\n  /* one line of flexbox does most of it */\n}\n` },
        solution: upTo(dashHtml, dashCss, 1),
        tests: [
          { id: 'bar', label: 'the bar touches the edges of the page', expr: `(() => { const r = document.querySelector('.top').getBoundingClientRect(); return r.left === 0 && r.top === 0 && Math.abs(r.right - document.documentElement.clientWidth) < 1 })()` },
          { id: 'ends', label: 'the name is on the left and the account on the right', expr: `(() => { const t = document.querySelector('.top'), s = getComputedStyle(t), r = t.getBoundingClientRect(), a = document.querySelector('.account').getBoundingClientRect(), n = t.querySelector('strong').getBoundingClientRect(); return Math.abs(r.right - parseFloat(s.paddingRight) - a.right) < 2 && Math.abs(r.left + parseFloat(s.paddingLeft) - n.left) < 2 && Math.abs((a.top + a.bottom) - (n.top + n.bottom)) < 4 })()` },
          { id: 'colours', label: 'it has a background, and the link is no longer blue', expr: `getComputedStyle(document.querySelector('.top')).backgroundColor !== 'rgba(0, 0, 0, 0)' && getComputedStyle(document.querySelector('.account')).color !== 'rgb(0, 0, 238)'` },
        ],
      },
      {
        title: 'Side by side',
        text: 'Make .app a grid with named areas: the bar over the full width, and below it the side menu (130px) next to main, which takes the rest.',
        hint: '130px minmax(0, 1fr). The minmax lets main become narrower than its content.',
        snippet: { file: 'styles.css', code: `.app {\n  display: grid;\n  grid-template-areas:\n    "top  top"\n    "side main";\n  /* columns? */\n}\n.top { grid-area: top; }\n` },
        solution: upTo(dashHtml, dashCss, 2),
        tests: [
          { id: 'areas', label: 'the layout uses named areas', expr: `(() => { const a = document.querySelector('.app'); return getComputedStyle(a).display === 'grid' && getComputedStyle(a).gridTemplateAreas !== 'none' })()` },
          { id: 'columns', label: 'the menu is 130px wide, with main next to it', expr: `(() => { const a = document.querySelector('.app'); if (innerWidth <= 500) return ${rules}.some(r => r.selectorText === '.app' && /130px/.test(r.style.gridTemplateColumns || r.cssText)); const s = document.querySelector('.side').getBoundingClientRect(), m = document.querySelector('.main').getBoundingClientRect(); return Math.round(s.width) === 130 && m.left >= s.right && Math.abs(m.top - s.top) < 1 && Math.abs(m.right - a.getBoundingClientRect().right) < 1 })()` },
        ],
      },
      {
        title: 'Tiles that flow',
        text: 'Give .side and .main some padding. Lay out .tiles as a grid that fits as many columns of at least 160px as there is room for, with a gap. Give every tile padding and a border.',
        hint: 'repeat(auto-fit, minmax(…, 1fr)). To be safe on narrow screens, use min(160px, 100%) as the smallest size.',
        snippet: { file: 'styles.css', code: `.tiles {\n  display: grid;\n  /* as many columns as fit */\n}\n.tile { }\n` },
        solution: upTo(dashHtml, dashCss, 3),
        tests: [
          { id: 'tiles', label: '3 columns in 560px, and 1 in 200px', expr: `(() => { const t = document.querySelector('.tiles'); const n = w => { t.style.width = w; const c = getComputedStyle(t).gridTemplateColumns.split(' ').length; t.style.width = ''; return c }; return n('560px') === 3 && n('200px') === 1 })()` },
          { id: 'gap', label: 'there is a gap', expr: `parseFloat(getComputedStyle(document.querySelector('.tiles')).columnGap) >= 8` },
          { id: 'inside', label: 'the tiles, the menu and main have padding', expr: `['.tile', '.side', '.main'].every(q => parseFloat(getComputedStyle(document.querySelector(q)).paddingLeft) >= 8) && parseFloat(getComputedStyle(document.querySelector('.tile')).borderTopWidth) > 0` },
        ],
      },
      {
        title: 'Boss check: on a phone',
        text: 'On screens of 500px and narrower, stack everything in one column: bar, menu, main. The links of the menu go next to each other there. Nothing may scroll sideways.',
        hint: 'Inside the media query, draw a new map with `grid-template-areas`. Each row is a text of its own, and here every row holds just one area. Do the columns still fit that map?',
        snippet: { file: 'styles.css', code: `@media (max-width: 500px) {\n  .app {\n    /* one column, a new map */\n  }\n}\n` },
        solution: upTo(dashHtml, dashCss, 4),
        tests: [
          { id: 'phone', label: 'a media query for 500px and narrower draws a new map', expr: `${rules}.some(r => r instanceof CSSMediaRule && /max-width:\\s*500px|width\\s*<=\\s*500px/.test(r.conditionText) && /\\.app[^}]*(grid-template-areas|grid-template|display: block)/.test(r.cssText))` },
          { id: 'phone-menu', label: 'the menu links are next to each other there', expr: `${rules}.some(r => r instanceof CSSMediaRule && /500px/.test(r.conditionText) && /\\.side[^}]*(display: flex|grid-auto-flow: column|grid-template-columns)/.test(r.cssText))` },
          { id: 'sideways', label: 'the page does not scroll sideways', expr: `document.documentElement.scrollWidth <= document.documentElement.clientWidth` },
        ],
      },
    ],
  },
]
