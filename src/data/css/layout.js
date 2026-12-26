import { file, starter } from './helpers.js'

const boxes = '<style>.row{background:#e0f2fe;padding:8px;margin-bottom:12px}.row>*{background:#0369a1;color:#fff;padding:8px 12px;border-radius:6px}</style>'

export const flexboxRecipes = {
  id: 'flexbox-recipes',
  title: 'Flexbox: growing, shrinking & wrapping',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'You can line things up. The next step is deciding who gets the space that is left over, and who gives way when there is too little. That is what the property flex controls, and it is set on the children.' },
    { t: 'h', text: 'flex: grow, shrink, basis' },
    { t: 'code', lang: 'css', code: `.row { display: flex; gap: 8px; }

.fixed { flex: 0 0 120px; }
.fill  { flex: 1; }
.twice { flex: 2; }`, demo: { html: `${boxes}<div class="row"><div class="fixed">fixed</div><div class="fill">fill</div></div><div class="row"><div class="fill">one share</div><div class="twice">two shares</div></div>`, height: 150, phone: 170 }, explain: [
      'flex: 0 0 120px — do not grow, do not shrink, start at 120px. Good for sidebars and icons',
      'flex: 1 — short for 1 1 0: start at nothing, and take one share of all the space',
      'flex: 2 — two shares, so twice as wide as a neighbour with flex: 1',
      'flex: 0 1 auto — the default: as wide as the content, and shrinks if it must',
    ]},
    { t: 'h', text: 'Wrapping without media queries' },
    { t: 'code', lang: 'css', code: `.tiles { display: flex; flex-wrap: wrap; gap: 8px; }
.tiles > * { flex: 1 1 160px; }`, demo: { html: `${boxes}<div class="row tiles"><div>One</div><div>Two</div><div>Three</div><div>Four</div><div>Five</div></div>`, height: 175, phone: 260 }, explain: [
      'flex-wrap: wrap — items that do not fit move to a new line',
      'flex: 1 1 160px — each wants 160px. As many as fit share a line and stretch to fill it',
    ]},
    { t: 'p', text: 'Items on the last line stretch too, so a lonely one becomes very wide. If all items should have the same width, use grid.' },
    { t: 'h', text: 'Push one item away' },
    { t: 'code', lang: 'css', code: `.bar { display: flex; gap: 8px; align-items: center; }
.bar .last { margin-left: auto; }`, demo: { html: `${boxes}<div class="row bar"><div>Logo</div><div>Shop</div><div>About</div><div class="last">Sign in</div></div>`, height: 90, phone: 105 } },
    { t: 'p', text: 'In a flex container, an auto margin eats up all the free space on its side. The same trick with margin-top: auto keeps a button at the bottom of a card, however short the text is:' },
    { t: 'code', lang: 'css', code: `.cards { display: flex; gap: 12px; }
.card { flex: 1; display: flex; flex-direction: column; border: 1px solid #94a3b8; border-radius: 8px; padding: 12px; }
.card button { margin-top: auto; }`, demo: { html: `<div class="cards"><div class="card"><b>Basic</b><p>Short text.</p><button>Choose</button></div><div class="card"><b>Plus</b><p>A much longer text that needs several lines, so this card decides the height.</p><button>Choose</button></div></div>`, height: 210, phone: 275 } },
    { t: 'h', text: 'The bug everybody meets: it will not shrink' },
    { t: 'p', text: 'A flex item refuses to become narrower than its longest word or widest picture. One long address or file name then pushes the layout out of the screen. The cure is min-width: 0 on the item.' },
    { t: 'code', lang: 'css', code: `.file { display: flex; gap: 8px; }
.file .name {
  min-width: 0;               /* allow it to shrink */
  overflow: hidden;
  text-overflow: ellipsis;    /* … at the end */
  white-space: nowrap;
}
.file .size { flex-shrink: 0; }`, demo: { html: `${boxes}<div class="row file" style="max-width:320px"><div class="name">holiday-photos-from-the-long-trip-to-the-north.zip</div><div class="size">24 MB</div></div>`, height: 90 } },
    { t: 'tip', text: 'You can change the visual order with the order property, but Tab and screen readers still follow the HTML. If the order matters, change the HTML.' },
  ],
  exercise: {
    task: 'Build this message row. The avatar stays 48px wide. The text takes the rest, and a long subject is cut off with "…" on one line. The time stays at the right edge and never shrinks or wraps.',
    hint: 'Three things to combine: flex: 0 0 48px, flex: 1 with min-width: 0, and flex-shrink: 0. The dots belong on .subject.',
    file, starter,
    html: `<div class="message">\n  <div class="avatar" style="background: #0369a1; height: 48px"></div>\n  <div class="text">\n    <strong>Ada Lovelace</strong>\n    <div class="subject">Notes about the analytical engine, with a very long subject that will never fit on a small screen, however hard you try, because it simply goes on and on and on without ever getting to the point</div>\n  </div>\n  <time class="time">10:42 am</time>\n</div>`,
    tests: [
      { id: 'avatar', label: 'the avatar is 48px wide, also when space is tight', expr: `(() => { const m = document.querySelector('.message'); const w = () => document.querySelector('.avatar').getBoundingClientRect().width; const wide = w(); m.style.width = '240px'; const narrow = w(); m.style.width = ''; return wide === 48 && narrow === 48 })()` },
      { id: 'row', label: 'the three parts are next to each other, with a gap', expr: `(() => { const c = [...document.querySelector('.message').children].map(x => x.getBoundingClientRect()); return c[1].left - c[0].right >= 4 && c[2].left - c[1].right >= 4 && c[2].top < c[1].bottom })()` },
      { id: 'cut', label: 'the subject is one line that ends in …', expr: `(() => { const s = document.querySelector('.subject'), c = getComputedStyle(s); return c.textOverflow === 'ellipsis' && s.scrollWidth > s.clientWidth && s.getBoundingClientRect().height < parseFloat(c.fontSize) * 2.2 })()` },
      { id: 'inside', label: 'nothing sticks out of the row', expr: `(() => { const m = document.querySelector('.message'); return m.scrollWidth <= m.clientWidth + 1 && m.getBoundingClientRect().right <= document.documentElement.clientWidth + 1 })()` },
      { id: 'time', label: 'the time stays on one line at the right edge', expr: `(() => { const t = document.querySelector('.time'), m = document.querySelector('.message'), s = getComputedStyle(m); m.style.width = '240px'; const text = document.createRange(); text.selectNodeContents(t); const one = text.getClientRects().length === 1; const end = m.getBoundingClientRect().right - parseFloat(s.paddingRight) - parseFloat(s.borderRightWidth) - t.getBoundingClientRect().right; m.style.width = ''; return one && Math.abs(end) < 2 })()` },
    ],
    solution: `.message { display: flex; gap: 12px; }
.avatar { flex: 0 0 48px; border-radius: 50%; }
.text { flex: 1; min-width: 0; }
.subject {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.time { flex-shrink: 0; white-space: nowrap; }`,
  },
}

export const gridAreas = {
  id: 'grid-areas-subgrid',
  title: 'Grid: areas, alignment & subgrid',
  minutes: 18,
  blocks: [
    { t: 'h', text: 'Draw your page with words' },
    { t: 'p', text: 'With named areas you write the layout as a small map. Every line in quotes is a row, and every word is a cell. It is the easiest way to read and change a page layout.' },
    { t: 'code', lang: 'css', code: `.page {
  display: grid;
  gap: 8px;
  grid-template-columns: 140px 1fr;
  grid-template-areas:
    "head head"
    "side main"
    "foot foot";
}
.page > header { grid-area: head; }
.page > aside  { grid-area: side; }
.page > main   { grid-area: main; }
.page > footer { grid-area: foot; }`, demo: { html: `<style>.page>*{background:#e0f2fe;padding:12px;border-radius:6px}.page>main{min-height:70px}</style><div class="page"><header>head</header><aside>side</aside><main>main</main><footer>foot</footer></div>`, height: 230 }, explain: [
      '"head head" — the same word twice: this area is two columns wide',
      'grid-area: head — puts the element into that area. The names are up to you, without quotes here',
      'a dot . — leaves a cell empty',
      'every row — needs the same number of words, and every area must be a rectangle',
    ]},
    { t: 'p', text: 'On a phone you only draw another map: grid-template-columns: 1fr and one word per row. Nothing else changes.' },
    { t: 'h', text: 'Placing by line numbers' },
    { t: 'p', text: 'The lines between the columns are numbered from 1. Three columns have four lines. A negative number counts from the end, so 1 / -1 always means the full width.' },
    { t: 'code', lang: 'css', code: `.grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.wide { grid-column: 1 / -1; }      /* from the first line to the last */
.big  { grid-column: span 2; grid-row: span 2; }`, demo: { html: `<style>.grid>*{background:#ddd6fe;padding:12px;border-radius:6px}</style><div class="grid"><div class="wide">wide</div><div class="big">big</div><div>1</div><div>2</div><div>3</div><div>4</div></div>`, height: 190 } },
    { t: 'h', text: 'Alignment' },
    { t: 'code', lang: 'css', code: `.center { display: grid; place-items: center; min-height: 120px; background: #dcfce7; }` , demo: { html: `<div class="center"><b>Exactly in the middle</b></div>`, height: 155 } },
    { t: 'list', items: [
      'justify-items moves items sideways inside their cell, align-items moves them up and down. place-items sets both',
      'justify-self and align-self do the same for a single item',
      'justify-content and align-content move the whole grid, when it is smaller than its container',
    ]},
    { t: 'h', text: 'auto-fit or auto-fill?' },
    { t: 'p', text: 'Both make as many columns as fit. They differ only when there are fewer items than columns: auto-fit stretches the items over the empty columns, while auto-fill keeps the empty columns. To be safe on very narrow screens, write minmax(min(220px, 100%), 1fr), so that a column is never wider than its container.' },
    { t: 'h', text: 'Subgrid: line up across cards' },
    { t: 'p', text: 'Titles of different lengths make cards look untidy, because each card lays out its own content. With subgrid, the cards share the rows of the outer grid, so all titles, texts and buttons line up.' },
    { t: 'code', lang: 'css', code: `.cards { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.card {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
  gap: 8px;
  border: 1px solid #94a3b8; border-radius: 8px; padding: 12px;
}
.card > * { margin: 0; }`, demo: { html: `<div class="cards"><div class="card"><h3>Tea</h3><p>Green, black and white.</p><a href="#">Order</a></div><div class="card"><h3>Coffee from small farms in the mountains</h3><p>Roasted every Tuesday.</p><a href="#">Order</a></div></div>`, height: 230, phone: 270 }, explain: [
      'grid-row: span 3 — each card covers three rows of the outer grid: title, text and link',
      'grid-template-rows: subgrid — use those three rows instead of making new ones',
    ]},
    { t: 'tip', text: 'In DevTools, click the small "grid" label next to an element in the Elements tab. The lines, numbers and area names are drawn on top of the page.' },
  ],
  exercise: {
    task: 'Lay out this page with named areas: the header across the top, the nav (160px) next to main, and the footer across the bottom. The footer content is exactly centered in the footer.',
    hint: 'Two columns: 160px 1fr. For the footer, use display: grid with place-items: center.',
    file, starter,
    html: `<div class="page">\n  <header>Header</header>\n  <nav>Menu</nav>\n  <main>Main content</main>\n  <footer style="height: 80px"><span>Footer</span></footer>\n</div>`,
    tests: [
      { id: 'areas', label: '.page uses named areas', expr: `getComputedStyle(document.querySelector('.page')).gridTemplateAreas !== 'none'` },
      { id: 'header', label: 'header and footer span the full width', expr: `(() => { const w = s => Math.round(document.querySelector(s).getBoundingClientRect().width), s = getComputedStyle(document.querySelector('.page')); const inner = Math.round(document.querySelector('.page').clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)); return Math.abs(w('header') - inner) <= 1 && Math.abs(w('footer') - inner) <= 1 })()` },
      { id: 'middle', label: 'the nav is 160px wide, with main to its right', expr: `(() => { const n = document.querySelector('nav').getBoundingClientRect(), m = document.querySelector('main').getBoundingClientRect(); return Math.round(n.width) === 160 && m.left >= n.right && Math.abs(m.top - n.top) < 2 })()` },
      { id: 'order', label: 'the order is header, middle, footer', expr: `(() => { const t = s => document.querySelector(s).getBoundingClientRect().top; return t('header') < t('main') && t('main') < t('footer') })()` },
      { id: 'center', label: 'the footer content is centered both ways', expr: `(() => { const f = document.querySelector('footer').getBoundingClientRect(), s = document.querySelector('footer span').getBoundingClientRect(); return Math.abs((f.left + f.right) - (s.left + s.right)) < 3 && Math.abs((f.top + f.bottom) - (s.top + s.bottom)) < 3 })()` },
    ],
    solution: `.page {
  display: grid;
  gap: 12px;
  grid-template-columns: 160px 1fr;
  grid-template-areas:
    "header header"
    "nav    main"
    "footer footer";
}
header { grid-area: header; }
nav    { grid-area: nav; }
main   { grid-area: main; }
footer { grid-area: footer; display: grid; place-items: center; }`,
  },
}

export const overflowStacking = {
  id: 'overflow-stacking',
  title: 'Overflow, layers & z-index',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Two questions cause much of the frustration with CSS: why is my page wider than the screen, and why is my menu hidden behind the picture? Both have clear rules.' },
    { t: 'h', text: 'When the content does not fit' },
    { t: 'code', lang: 'css', code: `.box { width: 200px; height: 80px; border: 2px solid #0369a1; margin-bottom: 40px; }
.scroll { overflow: auto; }
.cut    { overflow: hidden; }`, demo: { html: `<div class="box">visible: this text is longer than its box, so it runs out at the bottom and covers what comes next.</div><div class="box scroll">auto: this text is longer than its box, so you can scroll to the rest of it with the mouse or the keyboard.</div><div class="box cut">hidden: this text is longer than its box, so nobody will ever be able to read the end of it.</div>`, height: 400 }, explain: [
      'overflow: visible — the default: the content runs out of the box',
      'overflow: auto — a scrollbar, but only if it is needed',
      'overflow: hidden — cuts it off. Whatever is outside cannot be reached',
      'height — is usually the real mistake. Use min-height, so that a box can grow with its text',
    ]},
    { t: 'h', text: 'The page scrolls sideways' },
    { t: 'p', text: 'One element that is too wide makes the entire page scroll sideways on phones. Do not hide the problem with overflow-x: hidden on the body. Find the element. Paste this into the DevTools console, and it lists everything that sticks out:' },
    { t: 'code', lang: 'js', code: `document.querySelectorAll('*').forEach(el => {
  if (el.getBoundingClientRect().right > innerWidth + 1) console.log(el)
})` },
    { t: 'list', items: [
      'A picture without max-width: 100%',
      'A fixed width such as width: 600px. Use max-width: 600px instead',
      'width: 100vw, which includes the scrollbar. Use 100%, or nothing at all',
      'A long word or web address. overflow-wrap: anywhere lets it break',
      'A table or code block. Give it a box of its own with overflow-x: auto',
      'A flex or grid item that will not shrink. Give it min-width: 0',
    ]},
    { t: 'h', text: 'Who is on top?' },
    { t: 'p', text: 'Without position, later elements are painted over earlier ones. Positioned elements are painted above all others. z-index changes the order between them, and it only works on positioned elements and on children of flex and grid.' },
    { t: 'code', lang: 'css', code: `.a, .b, .c { position: absolute; width: 110px; height: 70px; padding: 8px; color: white; }
.a { left: 16px;  top: 16px; background: #0369a1; z-index: 2; }
.b { left: 80px;  top: 40px; background: #be123c; z-index: 1; }
.c { left: 144px; top: 64px; background: #15803d; }`, demo: { html: `<div class="a">a: 2</div><div class="b">b: 1</div><div class="c">c: no z-index</div>`, height: 180 } },
    { t: 'h', text: 'Why z-index: 9999 does not help' },
    { t: 'p', text: 'Some properties turn an element into a stacking context: a closed group of layers. Its children are sorted inside the group, and the group moves as one. A child with 9999 in a group with z-index 1 stays below a neighbouring group with z-index 2, as a page in the bottom book of a pile can never lie on top of the pile.' },
    { t: 'list', items: [
      'These create a group: position with a z-index, opacity below 1, transform, filter, position: fixed and sticky, and isolation: isolate',
      'If something is stuck behind, look at the parents of both elements, not at the element itself',
      'isolation: isolate on a component keeps its inner z-index values from disturbing the rest of the page',
      'Give your layers names in one place: --z-header: 10; --z-menu: 20; --z-toast: 30',
      'A dialog or popover does not need z-index at all. The browser puts it above everything',
    ]},
    { t: 'tip', text: 'position: sticky fails silently when a parent has overflow: hidden or auto, because the element then sticks to that parent. Use overflow: clip on the parent instead.' },
  ],
  exercise: {
    task: 'Repair this card. The long address must break instead of sticking out. The notes box gets a scrollbar when its text does not fit. The "Sale" badge must be painted above the picture.',
    hint: 'overflow-wrap for the address, overflow for the notes. The badge has a position already, so what decides the order?',
    file,
    starter: `.card { width: 220px; border: 1px solid #94a3b8; }
.badge { position: absolute; background: #be123c; color: white; padding: 4px 8px; }
.picture { position: relative; z-index: 1; height: 80px; background: #bae6fd; }
.notes { height: 60px; }

/* Add your fixes below */
`,
    html: `<div class="card">\n  <span class="badge">Sale</span>\n  <div class="picture"></div>\n  <p class="address">https://example.com/a/very/long/address/that/never/ends/index.html</p>\n  <div class="notes">These notes are quite long. They tell you about the size, the material, the colour, how to wash it, and who made it.</div>\n</div>`,
    tests: [
      { id: 'address', label: 'the address stays inside the card', expr: `(() => { const a = document.querySelector('.address'); return a.scrollWidth <= a.clientWidth && document.querySelector('.card').offsetWidth <= 224 })()` },
      { id: 'notes', label: 'the notes can be scrolled, and the box keeps its height', expr: `(() => { const n = document.querySelector('.notes'); return ['auto', 'scroll'].includes(getComputedStyle(n).overflowY) && n.scrollHeight > n.clientHeight && n.clientHeight <= 62 })()` },
      { id: 'badge', label: 'the badge is on top of the picture', expr: `(() => { const b = document.querySelector('.badge'), r = b.getBoundingClientRect(), p = document.querySelector('.picture').getBoundingClientRect(); return r.top < p.bottom && r.bottom > p.top && r.left < p.right && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === b })()` },
    ],
    solution: `.card { width: 220px; border: 1px solid #94a3b8; }
.badge { position: absolute; background: #be123c; color: white; padding: 4px 8px; }
.picture { position: relative; z-index: 1; height: 80px; background: #bae6fd; }
.notes { height: 60px; }

.address { overflow-wrap: anywhere; }
.notes { overflow: auto; }
.badge { z-index: 2; }`,
  },
}
