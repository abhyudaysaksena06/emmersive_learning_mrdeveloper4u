export const detailsDisclosure = {
  id: 'details-disclosure',
  title: 'Show & hide with details',
  minutes: 10,
  blocks: [
    { t: 'p', text: 'Questions that fold open, a menu of filters, a spoiler: people often reach for JavaScript here. HTML has it built in, with keyboard and screen reader support included.' },
    { t: 'code', lang: 'html', code: `<details>
  <summary>How long does delivery take?</summary>
  <p>Two to three working days. We send a tracking link by email.</p>
</details>

<details open>
  <summary>Can I return it?</summary>
  <p>Yes, within 30 days.</p>
</details>`, demo: { height: 150 }, explain: [
      '<details> — the box that opens and closes',
      '<summary> — the part that is always visible. It must be the first child, and it works as a button',
      'open — starts opened. The browser adds and removes this attribute as people click',
    ]},
    { t: 'h', text: 'An accordion: one open at a time' },
    { t: 'p', text: 'Give several details elements the same name. Opening one closes the others, just as with radio buttons. All major browsers have supported this since September 2024. In older ones, several can be open at once, which does no harm.' },
    { t: 'code', lang: 'html', code: `<details name="faq"><summary>Do you ship abroad?</summary><p>To 30 countries.</p></details>
<details name="faq"><summary>Do you gift wrap?</summary><p>Yes, for free.</p></details>
<details name="faq"><summary>Where are you?</summary><p>In Porto.</p></details>`, demo: { height: 150 } },
    { t: 'h', text: 'Style the marker' },
    { t: 'code', lang: 'html', code: `<style>
  details { border: 1px solid #94a3b8; border-radius: 8px; padding: 12px; }
  summary { cursor: pointer; font-weight: 600; }
  summary::marker { color: #0ea5e9; }
  details[open] summary { margin-bottom: 8px; }
</style>
<details>
  <summary>Allergies</summary>
  Contains nuts and milk.
</details>`, demo: { height: 100 } },
    { t: 'h', text: 'When not to hide' },
    { t: 'list', items: [
      'Do not hide what most visitors need. Every click is a chance to miss it',
      'Do not put important warnings, prices or errors inside a closed details',
      'Avoid links and buttons inside summary. A button within a button confuses both people and screen readers',
      'Search with Ctrl+F does not find closed text in every browser',
    ]},
    { t: 'tip', text: 'Keep the summary a real question or a clear name. "More info" says nothing when a screen reader lists the buttons on a page.' },
  ],
  exercise: {
    task: 'Build an FAQ with three questions where only one can be open at a time. The first one starts open.',
    hint: 'All three details need the same name. Only the first gets the open attribute.',
    file: 'index.html',
    starter: `<h2>Frequently asked questions</h2>\n\n`,
    tests: [
      { id: 'three', label: 'there are three questions with a summary and an answer', expr: `[...document.querySelectorAll('details')].filter(d => d.firstElementChild?.tagName === 'SUMMARY' && d.firstElementChild.textContent.trim() && d.textContent.trim().length > d.firstElementChild.textContent.trim().length).length >= 3` },
      { id: 'name', label: 'they share one name', expr: `(() => { const n = [...document.querySelectorAll('details')].map(d => d.getAttribute('name')); return n.length >= 3 && !!n[0] && new Set(n).size === 1 })()` },
      { id: 'open', label: 'only the first starts open', expr: `[...document.querySelectorAll('details')].map(d => d.open).join() === 'true,false,false'` },
    ],
    solution: `<h2>Frequently asked questions</h2>

<details name="faq" open>
  <summary>Do I need to book?</summary>
  <p>Only for groups of six or more.</p>
</details>
<details name="faq">
  <summary>Are dogs welcome?</summary>
  <p>Yes, on the terrace.</p>
</details>
<details name="faq">
  <summary>Do you have vegan food?</summary>
  <p>About half of the menu is vegan.</p>
</details>`,
  },
}

export const dialogPopover = {
  id: 'dialog-popover',
  title: 'Dialogs & popovers',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'A window on top of the page is hard to build yourself. The focus has to move into it, Escape has to close it, and the page behind must not react. HTML has two elements that do this for you.' },
    { t: 'list', items: [
      'Popover: something small beside the page, such as a menu, a tip or a notice. The rest of the page keeps working, and a click outside closes it',
      'Modal dialog: something that needs an answer first, such as "Delete this photo?". The rest of the page is blocked',
    ]},
    { t: 'h', text: 'Popover: two attributes, no JavaScript' },
    { t: 'code', lang: 'html', code: `<button popovertarget="menu">Account</button>

<ul id="menu" popover>
  <li><a href="#">Profile</a></li>
  <li><a href="#">Sign out</a></li>
</ul>`, demo: { height: 190 }, explain: [
      'popover — hides the element until it is opened, then shows it on top of everything else',
      'id="menu" — the name the button refers to',
      'popovertarget="menu" — this button opens and closes that popover',
      'free with it — Escape closes it, a click outside closes it, and the focus returns to the button',
    ]},
    { t: 'p', text: 'A popover opens in the middle of the screen at first. CSS decides where it goes. No z-index is needed, because it lives in the "top layer", above the whole page.' },
    { t: 'h', text: 'Modal dialog' },
    { t: 'code', lang: 'html', code: `<button commandfor="confirm" command="show-modal">Delete photo</button>

<dialog id="confirm" aria-labelledby="confirm-title">
  <h2 id="confirm-title">Delete this photo?</h2>
  <p>You cannot undo this.</p>
  <form method="dialog">
    <button value="cancel" autofocus>Keep it</button>
    <button value="delete">Delete</button>
  </form>
</dialog>`, demo: { height: 290 }, explain: [
      'commandfor + command="show-modal" — this button opens that dialog as a modal',
      '<dialog> — hidden until opened. While it is open, Tab stays inside it',
      'aria-labelledby — the heading is announced as the name of the dialog',
      '<form method="dialog"> — its buttons close the dialog instead of sending data',
      'value="delete" — JavaScript can read which button was used, as dialog.returnValue',
      'autofocus — the focus starts on the safe choice',
    ]},
    { t: 'p', text: 'command and commandfor have worked in all major browsers since December 2025. That is recent, so many sites still open the dialog with one line of JavaScript. This version works everywhere:' },
    { t: 'code', lang: 'html', code: `<button id="open">Delete photo</button>
<script>
  document.querySelector('#open').addEventListener('click', () => {
    document.querySelector('#confirm').showModal()
  })
</script>` },
    { t: 'h', text: 'Style the area behind it' },
    { t: 'code', lang: 'css', code: `dialog { border: 0; border-radius: 12px; padding: 24px; max-width: 28rem; }
dialog::backdrop { background: rgb(0 0 0 / 0.6); }` },
    { t: 'h', text: 'Rules of thumb' },
    { t: 'list', items: [
      'Do not open a dialog the visitor did not ask for. A newsletter window on arrival interrupts everyone',
      'Always include a visible way to close it. Not everybody knows the Escape key',
      'Never write <dialog open> yourself for a modal. It shows the box, but the page behind is not blocked',
      'If it is long enough to scroll, it should probably be a page of its own',
    ]},
    { t: 'tip', text: 'Use popover for helping and dialog for deciding.' },
  ],
  exercise: {
    task: 'Build both. First, a "Share" button that opens a popover with two links. Then a "Log out" button that opens a dialog as a modal, using command and commandfor. The dialog has a heading that names it, and a form with two buttons that close it.',
    hint: 'popovertarget and commandfor both hold the id of the thing they open.',
    file: 'index.html',
    starter: `<!-- 1. the share popover -->\n\n<!-- 2. the log out dialog -->\n`,
    tests: [
      { id: 'popover', label: 'the Share button opens a popover with two links', expr: `(() => { const b = document.querySelector('button[popovertarget]'), p = b && document.getElementById(b.getAttribute('popovertarget')); if (!p?.hasAttribute('popover') || p.querySelectorAll('a[href]').length < 2) return false; b.click(); const open = p.matches(':popover-open'); p.hidePopover(); return open })()` },
      { id: 'button', label: 'the other button is set to open the dialog as a modal', expr: `(() => { const b = document.querySelector('button[command="show-modal"]'); return document.getElementById(b?.getAttribute('commandfor'))?.tagName === 'DIALOG' })()` },
      { id: 'closed', label: 'the dialog starts closed', expr: `document.querySelector('dialog')?.open === false` },
      { id: 'name', label: 'a heading names the dialog', expr: `(() => { const h = document.getElementById(document.querySelector('dialog')?.getAttribute('aria-labelledby')); return /^H[1-6]$/.test(h?.tagName) && !!h.textContent.trim() })()` },
      { id: 'close', label: 'two buttons in the form close it', expr: `document.querySelectorAll('dialog form[method="dialog"] button').length === 2` },
    ],
    solution: `<!-- 1. the share popover -->
<button popovertarget="share">Share</button>
<div id="share" popover>
  <p><a href="mailto:?subject=Look at this">By email</a></p>
  <p><a href="https://example.com/share">Copy a link</a></p>
</div>

<!-- 2. the log out dialog -->
<button commandfor="logout" command="show-modal">Log out</button>
<dialog id="logout" aria-labelledby="logout-title">
  <h2 id="logout-title">Log out now?</h2>
  <p>Your draft is saved.</p>
  <form method="dialog">
    <button value="stay" autofocus>Stay</button>
    <button value="logout">Log out</button>
  </form>
</dialog>`,
  },
}
