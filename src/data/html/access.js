export const ariaNames = {
  id: 'aria-names-states',
  title: 'ARIA: names, roles & states',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'For every element, the browser tells screen readers three things: its role (what it is), its name (what it is called) and its state (open, ticked, invalid). Normal HTML fills these in for you. ARIA is a set of attributes for the cases where HTML cannot.' },
    { t: 'code', lang: 'html', code: `<button>Save</button>
<!-- role: button, name: "Save" -->

<input id="news" type="checkbox" checked /><label for="news">Newsletter</label>
<!-- role: checkbox, name: "Newsletter", state: checked -->

<div class="btn">Save</div>
<!-- no role, no name, no keyboard: for a screen reader it is only text -->` },
    { t: 'h', text: 'The first rule: do not use ARIA if HTML can do it' },
    { t: 'p', text: 'ARIA changes only what is announced. It adds no behaviour. A div with role="button" is announced as a button, but it still cannot be reached with Tab and does not react to Enter. Wrong ARIA is worse than none, because it promises things that are not true.' },
    { t: 'h', text: 'Give things a name' },
    { t: 'code', lang: 'html', code: `<button aria-label="Search">🔍</button>

<nav aria-label="Main">…</nav>
<nav aria-label="Footer">…</nav>

<section aria-labelledby="news-title">
  <h2 id="news-title">Latest news</h2>
</section>

<a href="/post-1">Read more<span class="visually-hidden"> about our new roof</span></a>`, explain: [
      'aria-label="Search" — a name nobody sees, for a button that shows only an icon',
      'aria-label on nav — tells several navigations on one page apart',
      'aria-labelledby — uses text that is already on the page. Prefer this, because it can never go out of date',
      'visually-hidden — a CSS class that hides text from the screen but not from screen readers',
    ]},
    { t: 'code', lang: 'css', code: `/* the standard recipe. display: none would hide it from everybody */
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}` },
    { t: 'h', text: 'Say what state something is in' },
    { t: 'list', items: [
      'aria-current="page" on the link to the page you are on. CSS can use it to highlight the link too',
      'aria-expanded="true" or "false" on a button that opens something. JavaScript has to change it',
      'aria-pressed on a button that is on or off, such as Mute',
      'aria-hidden="true" removes decoration from what is read. Never put it on something that can get the focus',
      'aria-live="polite" on an element whose text changes later, such as "3 results". The new text is then read aloud',
    ]},
    { t: 'code', lang: 'html', code: `<nav aria-label="Main">
  <a href="/">Home</a>
  <a href="/menu" aria-current="page">Menu</a>
</nav>

<p role="status">3 items in your basket</p>`, explain: [
      'aria-current="page" — announced as "Menu, current page"',
      'role="status" — short for a polite live region. The element must already be there before its text changes',
    ]},
    { t: 'tip', text: 'DevTools shows what is announced: inspect an element and open the Accessibility tab. Check its name and role there before you add any ARIA.' },
  ],
  exercise: {
    task: 'Repair this header. The menu "button" must be a real button named "Menu" that says it is closed. Name the navigation "Main", mark the Shop link as the current page, and hide the decorative star from screen readers.',
    hint: 'A closed menu button has aria-expanded="false".',
    file: 'index.html',
    starter: `<header>
  <span id="star">⭐</span>
  <div id="menu">☰</div>
  <nav>
    <a href="/">Home</a>
    <a href="/shop">Shop</a>
  </nav>
</header>
`,
    tests: [
      { id: 'button', label: 'the menu is a real button', expr: `document.querySelector('#menu')?.tagName === 'BUTTON'` },
      { id: 'name', label: 'it is named Menu', expr: `(() => { const b = document.querySelector('#menu'); return (b.getAttribute('aria-label') ?? b.textContent).trim() === 'Menu' })()` },
      { id: 'closed', label: 'it says that it is closed', expr: `document.querySelector('#menu').getAttribute('aria-expanded') === 'false'` },
      { id: 'nav', label: 'the navigation is named Main', expr: `document.querySelector('nav').getAttribute('aria-label') === 'Main'` },
      { id: 'current', label: 'only Shop is the current page', expr: `[...document.querySelectorAll('[aria-current="page"]')].map(a => a.textContent.trim()).join() === 'Shop'` },
      { id: 'star', label: 'the star is hidden from screen readers', expr: `document.querySelector('#star').getAttribute('aria-hidden') === 'true'` },
    ],
    solution: `<header>
  <span id="star" aria-hidden="true">⭐</span>
  <button id="menu" aria-label="Menu" aria-expanded="false">☰</button>
  <nav aria-label="Main">
    <a href="/">Home</a>
    <a href="/shop" aria-current="page">Shop</a>
  </nav>
</header>`,
  },
}

export const skipLinks = {
  id: 'keyboard-screen-readers',
  title: 'Skip links, focus & a screen reader test',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Automatic checkers find only part of all accessibility problems. The rest you find by using the page the way your visitors do: first with only a keyboard, then with a screen reader. It feels strange the first time, and after that it takes about ten minutes per page.' },
    { t: 'h', text: 'Skip the menu' },
    { t: 'p', text: 'A keyboard user has to press Tab through every menu link on every page before reaching the content. A skip link lets them jump over it. It is the first thing on the page, hidden until it gets the focus.' },
    { t: 'code', lang: 'html', code: `<style>
  .skip-link { position: absolute; left: 8px; top: -60px; background: #0f172a; color: white; padding: 8px 16px; }
  .skip-link:focus { top: 8px; }
</style>
<a class="skip-link" href="#main">Skip to main content</a>
<header><a href="#">Home</a> <a href="#">Shop</a> <a href="#">Help</a></header>
<main id="main" tabindex="-1">
  <h1>Our new collection</h1>
  <p>Click in this box, then press Tab to see the skip link.</p>
</main>`, demo: { height: 170, phone: 215 }, explain: [
      'top: -60px — moved out of view, but still reachable. display: none would remove it for everybody',
      '.skip-link:focus — slides into view when Tab lands on it',
      'href="#main" — jumps to the element with that id',
      'tabindex="-1" — lets main receive the focus from the link, without adding it to the Tab order',
    ]},
    { t: 'h', text: 'What Tab does' },
    { t: 'list', items: [
      'Tab visits links, buttons and form fields in the order they are written in the HTML',
      'tabindex="0" adds an element to that order. You rarely need it, since real buttons and links are already there',
      'tabindex="-1" means: focus me from code or a link, but skip me with Tab',
      'Never use tabindex="1" or higher. It jumps ahead of the whole page and is impossible to maintain',
      'Never remove the focus outline without putting a clearer one in its place',
    ]},
    { t: 'h', text: 'Test 1: the keyboard' },
    { t: 'list', items: [
      'Put the mouse away and reload the page',
      'Press Tab repeatedly. Can you always see where you are?',
      'Does the order match what you see on the screen?',
      'Can you open and use everything with Enter, Space, the arrow keys and Escape?',
      'Can you get out of everything again?',
    ]},
    { t: 'h', text: 'Test 2: a screen reader' },
    { t: 'code', lang: 'text', code: `Mac      VoiceOver is built in     Cmd + F5 to start and stop
                                   Ctrl + Option + right arrow: next item
                                   Ctrl + Option + U: lists of headings and links

Windows  NVDA is free (nvaccess.org)
                                   Insert + Q to stop
                                   down arrow: next line,  H: next heading
                                   Insert + F7: list of links and headings

Phone    VoiceOver (iPhone) or TalkBack (Android)
                                   swipe right: next item,  double tap: activate` },
    { t: 'list', items: [
      'Open the list of headings. Does it read like a table of contents?',
      'Open the list of links. Do you know where each one goes?',
      'Go to the form. Do you hear the name of every field, its help text and whether it is required?',
      'Listen to the pictures. Is there anything you would rather skip?',
    ]},
    { t: 'tip', text: 'Learn how to stop the screen reader before you start it. Everybody\'s first test ends with a computer that will not stop talking.' },
  ],
  exercise: {
    task: 'Add a skip link to this page. It must be the first element you reach with Tab, be out of view until it gets the focus, and move the focus to main. Then fix the Tab order, so it follows the page.',
    hint: 'main needs an id and tabindex="-1". Delete the positive tabindex values.',
    file: 'index.html',
    starter: `<style>
  .skip-link { position: absolute; left: 8px; top: 8px; }
</style>

<header>
  <a href="/" tabindex="3">Home</a>
  <a href="/about" tabindex="2">About</a>
</header>
<main>
  <h1>Welcome</h1>
  <button tabindex="1">Book a visit</button>
</main>
`,
    tests: [
      { id: 'first', label: 'the first link on the page points to main', expr: `(() => { const a = document.querySelector('a[href], button'); return a.tagName === 'A' && a.hash.length > 1 && document.getElementById(a.hash.slice(1))?.tagName === 'MAIN' })()` },
// the preview does not have the focus, so apply the :focus rules by hand to see where the link goes
      { id: 'hidden', label: 'it is out of view until it has the focus', expr: `(() => { const a = document.querySelector('a[href^="#"]'); a.style.transition = 'none'; const away = r => r.bottom <= 0 || r.right <= 0; const before = a.getBoundingClientRect(); const focused = [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => r.selectorText?.includes(':focus') && a.matches(r.selectorText.replace(/:focus(-visible)?/g, ''))); focused.forEach(r => { a.style.cssText += r.style.cssText }); const after = a.getBoundingClientRect(); a.style.cssText = ''; return away(before) && !away(after) })()` },
      { id: 'target', label: 'main can receive the focus', expr: `document.querySelector('main').getAttribute('tabindex') === '-1'` },
      { id: 'order', label: 'nothing jumps ahead in the Tab order', expr: `[...document.querySelectorAll('[tabindex]')].every(e => e.tabIndex <= 0) && document.querySelectorAll('header a, main button').length === 3 && [...document.querySelectorAll('header a, main button')].every(e => e.tabIndex === 0)` },
    ],
    solution: `<style>
  .skip-link { position: absolute; left: 8px; top: -60px; }
  .skip-link:focus { top: 8px; }
</style>

<a class="skip-link" href="#main">Skip to main content</a>
<header>
  <a href="/">Home</a>
  <a href="/about">About</a>
</header>
<main id="main" tabindex="-1">
  <h1>Welcome</h1>
  <button>Book a visit</button>
</main>`,
  },
}
