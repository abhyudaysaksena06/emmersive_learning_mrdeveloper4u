import { file, starter, rules } from './helpers.js'

export const pseudoClasses = {
  id: 'pseudo-classes',
  title: 'Pseudo-classes: states & positions',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'A pseudo-class starts with one colon and matches an element only in a certain situation: the mouse is over it, it has the focus, it is the third in a row. You change nothing in the HTML.' },
    { t: 'h', text: 'What the visitor is doing' },
    { t: 'code', lang: 'css', code: `.button { background: #0369a1; color: white; padding: 10px 18px; border: 0; border-radius: 8px; font: inherit; }

.button:hover         { background: #075985; }
.button:active        { translate: 0 2px; }
.button:focus-visible { outline: 3px solid #f59e0b; outline-offset: 3px; }
.button:disabled      { background: #94a3b8; }`, demo: { html: `<button class="button">Hover, press, or Tab to me</button> <button class="button" disabled>Sold out</button>`, height: 80, phone: 115 }, explain: [
      ':hover — the mouse is over it. Phones have no hover, so never hide anything important behind it',
      ':active — it is being pressed right now',
      ':focus-visible — it was reached with the keyboard. A mouse click on a button does not trigger it, which is what you want',
      ':disabled — for buttons and fields with the disabled attribute. The opposite is :enabled',
    ]},
    { t: 'h', text: 'Where it is in the row' },
    { t: 'code', lang: 'css', code: `li { padding: 6px 12px; }

li:first-child     { font-weight: 700; }
li:last-child      { border-bottom: 2px solid #0369a1; }
li:nth-child(even) { background: #e0f2fe; }`, demo: { html: `<ul style="list-style:none;padding:0;margin:0"><li>Name</li><li>Ada</li><li>Grace</li><li>Alan</li><li>Linus</li></ul>`, height: 200 }, explain: [
      ':first-child — the first inside its parent. :last-child is the last',
      ':nth-child(even) — 2, 4, 6… Use odd for 1, 3, 5…',
      ':nth-child(3n) — every third: 3, 6, 9',
      ':nth-child(n + 4) — the fourth and everything after it',
      ':nth-child(-n + 3) — only the first three',
    ]},
    { t: 'p', text: 'nth-child counts all children of the parent, whatever they are. For p:nth-child(2), the second child has to be a p. To count only elements of one kind, use :nth-of-type.' },
    { t: 'h', text: 'Everything except' },
    { t: 'code', lang: 'css', code: `/* a line between items, but not after the last */
.menu li:not(:last-child) { border-bottom: 1px solid #cbd5e1; }

/* the same rule for several selectors */
:is(h1, h2, h3) a { color: inherit; }

/* the same, but with no specificity at all: easy to override later */
:where(ul, ol) { padding-left: 1.2rem; }

/* paragraphs that are empty take no space */
p:empty { display: none; }` },
    { t: 'h', text: 'Fields and links' },
    { t: 'list', items: [
      ':checked matches a ticked checkbox or the chosen radio button',
      ':user-invalid matches a field that is wrong, after the visitor has used it',
      ':placeholder-shown matches an empty field that shows its placeholder',
      ':visited matches links that were opened before. For privacy, it can only change colours',
      ':target matches the element that the # in the address points to',
    ]},
    { t: 'tip', text: 'In the DevTools Styles panel, click ":hov" to lock an element in hover or focus while you style it.' },
  ],
  exercise: {
    task: 'Style this price list: every even row gets a background, all rows except the last get a line below, and the first row is bold. Give the button a hover style, and a visible outline for keyboard users.',
    hint: 'nth-child(even), not(:last-child), first-child, hover and focus-visible.',
    file, starter,
    html: `<ul class="prices">\n  <li>Drink, price</li>\n  <li>Coffee, $3</li>\n  <li>Tea, $2</li>\n  <li>Cocoa, $4</li>\n</ul>\n<button class="order">Order</button>`,
    tests: [
      { id: 'even', label: 'only even rows have a background', expr: `(() => { const b = [...document.querySelectorAll('.prices li')].map(l => getComputedStyle(l).backgroundColor !== 'rgba(0, 0, 0, 0)'); return b.join() === 'false,true,false,true' })()` },
      { id: 'lines', label: 'every row but the last has a line below', expr: `[...document.querySelectorAll('.prices li')].map(l => parseFloat(getComputedStyle(l).borderBottomWidth) > 0).join() === 'true,true,true,false'` },
      { id: 'bold', label: 'only the first row is bold', expr: `[...document.querySelectorAll('.prices li')].map(l => +getComputedStyle(l).fontWeight >= 600).join() === 'true,false,false,false'` },
      { id: 'hover', label: 'the button changes on hover', expr: `${rules}.some(r => r.selectorText?.includes(':hover') && r.style.length > 0)` },
      { id: 'focus', label: 'keyboard users see an outline', expr: `${rules}.some(r => r.selectorText?.includes(':focus-visible') && /outline(-width)?:[^;]*?(\\b([2-9]|\\d\\d)(\\.\\d+)?px|\\.\\d+r?em)/.test(r.style.cssText))` },
    ],
    solution: `.prices li { padding: 8px 12px; }
.prices li:nth-child(even) { background: #f1f5f9; }
.prices li:not(:last-child) { border-bottom: 1px solid #cbd5e1; }
.prices li:first-child { font-weight: 700; }

.order { background: #0369a1; color: white; padding: 10px 18px; border: 0; }
.order:hover { background: #075985; }
.order:focus-visible { outline: 3px solid #f59e0b; outline-offset: 3px; }`,
  },
}

export const pseudoElements = {
  id: 'pseudo-elements',
  title: 'Pseudo-elements: before, after & friends',
  minutes: 13,
  blocks: [
    { t: 'p', text: 'A pseudo-element starts with two colons and styles a part of an element, or adds a small extra box to it. You can use it for decoration that has no place in the HTML.' },
    { t: 'h', text: 'Two free boxes: ::before and ::after' },
    { t: 'code', lang: 'css', code: `.checklist { list-style: none; padding: 0; }
.checklist li::before {
  content: "✓";
  margin-right: 10px;
  color: #15803d;
  font-weight: 700;
}

.new::after {
  content: "new";
  margin-left: 8px;
  padding: 1px 8px;
  border-radius: 99px;
  background: #fde68a;
  font-size: 0.75rem;
}`, demo: { html: `<ul class="checklist"><li>Free delivery</li><li>Two years of warranty</li><li class="new">Pay later</li></ul>`, height: 120 }, explain: [
      '::before — a box inside the element, before its content',
      '::after — the same, after its content',
      'content — required. Without it, the box does not exist. For a purely visual shape use content: ""',
    ]},
    { t: 'p', text: 'The boxes are inline by default, so width and height do nothing until you set display or position. Elements without content of their own, such as img and input, cannot have them.' },
    { t: 'h', text: 'A shape drawn with an empty box' },
    { t: 'code', lang: 'css', code: `.heading { position: relative; padding-bottom: 12px; }
.heading::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: 0;
  width: 48px;
  height: 4px;
  border-radius: 2px;
  background: #e11d48;
}`, demo: { html: `<h2 class="heading">Our story</h2>`, height: 90 } },
    { t: 'h', text: 'A whole card that is clickable' },
    { t: 'p', text: 'Wrapping a card in one big link makes a screen reader read out all of it as the link text. Instead, link only the title and stretch the link over the card with an empty box.' },
    { t: 'code', lang: 'css', code: `.card { position: relative; border: 1px solid #cbd5e1; border-radius: 10px; padding: 16px; }
.card a::after { content: ""; position: absolute; inset: 0; }
.card:hover { border-color: #0369a1; }`, demo: { html: `<article class="card"><h3 style="margin:0"><a href="#">Sourdough for beginners</a></h3><p style="margin-bottom:0">Click anywhere in this card.</p></article>`, height: 130 } },
    { t: 'h', text: 'Parts of the text' },
    { t: 'code', lang: 'css', code: `.story::first-letter { font-size: 3rem; float: left; line-height: 1; margin-right: 8px; color: #e11d48; }
.story::first-line   { font-weight: 600; }
.story::selection    { background: #fde047; }`, demo: { html: `<p class="story">Once upon a time a developer selected some text with the mouse, just to see which colour it would turn into. It was yellow, and everyone was happy.</p>`, height: 130, phone: 135 }, explain: [
      '::first-letter — a drop cap, as in an old book',
      '::first-line — the first line as it is shown. It changes with the width of the screen',
      '::selection — text the visitor has selected. Keep the contrast high',
      '::marker — the bullet or number of a list item. You can change its colour, size and content',
      '::placeholder — the placeholder of a field',
    ]},
    { t: 'tip', text: 'Some screen readers read the text in content, and nobody can search for it. Use it for decoration, never for words that matter.' },
  ],
  exercise: {
    task: 'Style this quote with pseudo-elements only: an opening quotation mark before the text, a line 60px wide and at least 3px high after it, and a colour of your choice for selected text.',
    hint: 'The line is an empty box: content: "" with display: block, a width, a height and a background.',
    file, starter,
    html: `<blockquote class="quote">Simplicity is the ultimate sophistication.</blockquote>`,
    tests: [
      { id: 'before', label: 'a quotation mark comes before the text', expr: `/["“«„‘']/.test(getComputedStyle(document.querySelector('.quote'), '::before').content.slice(1, -1))` },
      { id: 'line', label: 'the line after it is 60px wide and at least 3px high', expr: `(() => { const s = getComputedStyle(document.querySelector('.quote'), '::after'); return s.content === '""' && s.width === '60px' && parseFloat(s.height) >= 3 && s.display !== 'inline' })()` },
      { id: 'visible', label: 'the line has a colour', expr: `(() => { const s = getComputedStyle(document.querySelector('.quote'), '::after'); return s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none' })()` },
      { id: 'selection', label: 'selected text has its own background', expr: `${rules}.some(r => r.selectorText?.includes('::selection') && (r.style.backgroundColor || r.style.background))` },
    ],
    solution: `.quote { font-size: 1.5rem; margin: 24px; }
.quote::before { content: "“"; color: #e11d48; font-size: 3rem; line-height: 0; }
.quote::after {
  content: "";
  display: block;
  width: 60px;
  height: 4px;
  margin-top: 16px;
  background: #e11d48;
}
.quote::selection { background: #fde047; }`,
  },
}
