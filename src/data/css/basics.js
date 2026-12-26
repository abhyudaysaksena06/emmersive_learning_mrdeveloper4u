import { pick } from './helpers.js'

const blue = 'background:#0369a1;color:#fff;padding:10px 14px;border-radius:6px'

export const syntaxSelectors = {
  id: 'syntax-selectors',
  title: 'Syntax & selectors',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'HTML says what things are, and CSS says how they look. A stylesheet is a list of rules. Every rule answers two questions: which elements do I mean, and what should change about them?' },
    { t: 'code', lang: 'css', code: `p {
  color: #334155;
  line-height: 1.6;
}`, explain: [
      'p — the selector: which elements the rule is about. Here every paragraph on the page',
      '{ } — everything between the braces belongs to this selector',
      'color — a property: what you want to change',
      '#334155 — the value: what it becomes. A colon goes before it and a semicolon after it',
    ]},
    { t: 'p', text: 'A property, its value and the semicolon together are called a declaration. If you forget the semicolon, the browser reads on into the next line and throws both away. It shows no error, so look there first when a line does nothing.' },
    { t: 'h', text: 'Connect the stylesheet to the page' },
    { t: 'code', lang: 'html', file: 'index.html', code: `<head>
  <title>My page</title>
  <link rel="stylesheet" href="styles.css" />
</head>`, explain: [
      'rel="stylesheet" — tells the browser what kind of file this is. Without it, the file is ignored',
      'href="styles.css" — the path to the file, written like the path of a link or picture',
    ]},
    { t: 'p', text: 'One stylesheet can serve every page of a site. That is why you put your CSS in its own file: change a colour once, and the whole site follows.' },
    { t: 'h', text: 'Three ways to point at something' },
    { t: 'code', lang: 'css', code: `li { color: #475569; }
.sold-out { text-decoration: line-through; }
#total { font-weight: 700; }`, demo: { html: `<ul><li>Bread</li><li class="sold-out">Croissants</li><li>Rye loaf</li><li class="sold-out">Buns</li></ul><p id="total">Two things left</p>`, height: 180 }, explain: [
      'li — no sign in front: the name of an element. It matches all four items',
      '.sold-out — a dot: everything with class="sold-out". You may use a class as often as you like',
      '#total — a hash: the one element with id="total"',
    ]},
    { t: 'p', text: 'Use classes for nearly everything. Element names are good for the basics of the whole page, such as the font of the body. Leave ids to links and labels, because a rule with an id is hard to override later. The next lesson explains why.' },
    { t: 'h', text: 'Combine them' },
    { t: 'code', lang: 'css', code: `h1, h2, h3 { color: #0f172a; }
.card h2 { margin-top: 0; }
.nav > li { display: inline-block; }
p.intro { font-size: 1.25rem; }
a:hover { color: #be123c; }`, explain: [
      'h1, h2, h3 — a comma means "and also". The rule counts for all three',
      '.card h2 — a space means "somewhere inside". Every h2 in a card, however deep',
      '.nav > li — only direct children. An li in a list inside that list is not matched',
      'p.intro — no space: one element that is both a p and has the class intro',
      'a:hover — a colon adds a state. The rule works only while the mouse is over the link',
    ]},
    { t: 'p', text: 'That one space makes a big difference. `p.intro` is a paragraph with the class, and `p .intro` is something with the class inside a paragraph. When a selector does not match, check the spaces and dots. To read a long selector, start at the right: `.card h2` is an h2 that sits in a card.' },
    { t: 'h', text: 'When nothing happens' },
    { t: 'list', items: [
      'Is the file connected? Put `body { background: pink }` at the top. If the page stays white, the path in the link is wrong',
      'Is the name spelled the same in both files? Capitals count: `.Card` does not match class="card"',
      'Is there a dot in the HTML? The dot belongs in the CSS only, so write class="card"',
      'Look in DevTools: right-click the element and choose Inspect. A line that the browser does not understand is crossed out with a warning sign',
    ]},
    { t: 'tip', text: 'Name a class after what something is, not after how it looks. `.warning` still makes sense when you change the colour, and `.red-text` does not.' },
  ],
  exercise: {
    task: 'Style your HTML page: body font-family sans-serif, h1 a color you like, and a .highlight class that gives any paragraph a yellow background.',
    hint: 'You need three rules: one with the name of an element, one with another element, and one with a dot. The HTML already has a paragraph with class="highlight".',
    solution: `body { font-family: system-ui, sans-serif; }
h1 { color: #2563eb; }
.highlight { background: #fef08a; padding: 4px 8px; }`,
  },
}

export const boxModel = {
  id: 'box-model',
  title: 'The box model',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'To the browser, everything on a page is a rectangle: a heading, a link, even a round picture. Each rectangle has four layers. If you know them, you know where every gap on a page comes from.' },
    { t: 'code', lang: 'css', code: `.card {
  margin: 24px;
  border: 6px solid #0369a1;
  padding: 24px;
  width: 200px;
}`, demo: { html: `<style>body{margin:0}.space{background:#fed7aa;display:inline-block}.card{background:#bbf7d0;font-size:14px}.card div{background:#fff}</style><div class="space"><div class="card"><div>White is the content. Green is the padding, blue the border and orange the margin.</div></div></div>`, height: 165 }, explain: [
      'content — the text or picture itself. By default, width is the width of this part only',
      'padding — space between the content and the border. The background colour fills it as well',
      'border — the line around it: how thick, which style and which colour. Without a style such as solid you see nothing',
      'margin — space outside the border that keeps others away. It is always transparent',
    ]},
    { t: 'p', text: 'Padding or margin? If the space should have the background colour or be part of what you can click, it is padding. If it is distance to the neighbours, it is margin.' },
    { t: 'h', text: 'Four sides, one line' },
    { t: 'code', lang: 'css', code: `.a { padding: 16px; }
.b { padding: 8px 24px; }
.c { padding: 8px 24px 32px; }
.d { padding: 4px 8px 16px 32px; }
.e { padding-left: 32px; }`, explain: [
      '16px — one value: all four sides',
      '8px 24px — two values: top and bottom, then left and right. The one you will use most, for example on buttons',
      '8px 24px 32px — three values: top, left and right together, bottom',
      '4px 8px 16px 32px — four values: top, right, bottom, left, like the hands of a clock',
      'padding-left — one side by its name. Margin works in all the same ways',
    ]},
    { t: 'h', text: 'The width that is not the width' },
    { t: 'p', text: 'By default, padding and border are added to the width. A card of 300px with 20px padding and a 2px border takes up 300 + 40 + 4 = 344px. And two columns of 50% with padding no longer fit next to each other. With `border-box`, the width is what you see, and the content gets what is left. Try both:' },
    { t: 'code', lang: 'css', code: `.box {
  width: 200px;
  padding: 24px;
  border: 4px solid #0369a1;
}`, demo: { html: `${pick('How is the width counted?', '.box', ['box-sizing: content-box', 'box-sizing: border-box'])}<div style="width:200px;background:#fed7aa;font-size:13px;margin-bottom:6px">This bar is 200px wide</div><div class="box" style="background:#e0f2fe">width: 200px</div>`, height: 220 } },
    { t: 'p', text: 'Nobody wants to do that sum all day, so nearly every project starts with this line. Put it at the top of every stylesheet you write:' },
    { t: 'code', lang: 'css', code: `*, *::before, *::after { box-sizing: border-box; }`, explain: [
      '* — every element',
      '*::before, *::after — the extra boxes that CSS can make itself. You meet them in a few lessons',
    ]},
    { t: 'h', text: 'Centre a block' },
    { t: 'code', lang: 'css', code: `.page {
  max-width: 260px;
  margin: 0 auto;
}`, demo: { html: `<div class="page" style="background:#e0f2fe;padding:12px">Equal space on the left and right.</div>`, height: 100 }, explain: [
      'max-width: 260px — at most this wide, but narrower on a small screen. With width it would stick out there',
      'margin: 0 auto — nothing above and below, and the space that is left shared between left and right',
    ]},
    { t: 'p', text: 'It works only when the block is narrower than its parent. A block without a width fills the whole line, and then there is nothing to share. Up and down, auto does nothing here. Flexbox and grid do that later in this track.' },
    { t: 'h', text: 'Margins that disappear' },
    { t: 'p', text: 'Between two blocks above each other, margins do not add up. The larger one wins. This is called collapsing. It is on purpose, because otherwise the space between paragraphs would be twice as large as above the first one.' },
    { t: 'code', lang: 'css', code: `.first  { margin-bottom: 30px; }
.second { margin-top: 20px; }`, demo: { html: `<style>.first,.second{background:#e0f2fe;padding:8px}</style><div class="first">30px below me</div><div class="second">20px above me. The gap is 30px, not 50px.</div>`, height: 145, phone: 155 } },
    { t: 'list', items: [
      'It happens only up and down, never from left to right',
      'The margin of a first child can also stick out through the top of its parent. Give the parent some padding and it stays inside',
      'In flexbox and grid, margins never collapse. There you use `gap` for the space between things',
    ]},
    { t: 'h', text: 'See it for yourself' },
    { t: 'p', text: 'Right-click anything on this page and choose Inspect. In the Elements tab, the parts of the box light up in colour as you point at a line of HTML. Under Computed you find a drawing with all the numbers. Do this whenever a gap surprises you, before you change any code.' },
    { t: 'tip', text: 'Avoid a fixed height on anything with text. With a larger font or a longer translation, the text runs out of the box. Use padding for the space and let the content decide the height, or use min-height.' },
  ],
  exercise: {
    task: 'Build a .profile-card: fixed width, visible border, comfortable padding, centered on the page with margin auto.',
    hint: 'A block with a width is centered by auto on its left and right. Remember that a border needs a style as well as a thickness.',
    solution: `* { box-sizing: border-box; }
.profile-card {
  width: 320px;
  margin: 40px auto;
  padding: 24px;
  border: 1px solid #ddd;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,.08);
}`,
  },
}

export const unitsDisplay = {
  id: 'units-display',
  title: 'Units, display & position',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'This lesson answers three questions about any element: how big is it, how does it behave next to others, and can it leave its place? The answers are the unit, `display` and `position`.' },
    { t: 'h', text: 'Which unit?' },
    { t: 'list', items: [
      'rem — for font sizes and most spacing. 1rem is the font size of the browser, normally 16px, so 1.5rem is 24px',
      'px — for thin things that should not grow, such as borders and shadows',
      '% — a part of the parent. A width of 50% is half of the box around it',
      'em — a multiple of the font size of the element itself. Useful for the padding of a button that should grow with its text',
      'ch — about the width of one character. max-width: 65ch gives lines that are pleasant to read',
      'vw and vh — one hundredth of the width or height of the window',
    ]},
    { t: 'p', text: 'Why rem and not px for text? People with poor eyesight set a larger font in their browser. Text in rem grows with that setting, and text in px does not.' },
    { t: 'code', lang: 'css', code: `.text { font-size: 1.25rem; max-width: 30ch; }
.half { width: 50%; }
.hero { min-height: 100dvh; }`, explain: [
      '1.25rem — 20px with the normal setting, and 25px for somebody who chose 20px as their font size',
      '30ch — the line ends after about 30 characters, on every screen',
      '100dvh — the full height of the window. On phones, 100vh is too tall while the address bar is showing. dvh follows it',
    ]},
    { t: 'h', text: 'display: how a box behaves' },
    { t: 'p', text: 'Every element starts as one of two kinds. A block begins on a new line and takes the full width, like a paragraph. An inline element flows along in the text, like a link. With `display` you change that:' },
    { t: 'code', lang: 'css', code: `.badge {
  width: 110px;
  padding: 10px;
  background: #bae6fd;
}`, demo: { html: `${pick('Choose a display value', '.badge', ['display: inline', 'display: inline-block', 'display: block', 'display: none'])}<p style="line-height:1.5;margin:0">Some text before the badge, then <span class="badge">the badge</span> and some text after it, long enough to go on to another line of this paragraph.</p>`, height: 210, phone: 300 }, explain: [
      'inline — flows in the text. It ignores width and height, and its padding slides over the lines above and below',
      'inline-block — flows in the text as well, but listens to width, height and padding. Good for badges and buttons',
      'block — on a line of its own',
      'none — gone, as if it was not in the HTML. Screen readers skip it too',
    ]},
    { t: 'p', text: 'Two more values, `flex` and `grid`, change how the children of an element are placed. They have a module of their own.' },
    { t: 'h', text: 'position: leave your place' },
    { t: 'p', text: 'Normally, elements follow each other down the page. This is called the flow. `position` lets one of them step out of it:' },
    { t: 'list', items: [
      'static — the default: just in the flow. top and left do nothing',
      'relative — stays in the flow, but may shift a little. Mostly used to be the anchor for something inside it',
      'absolute — leaves the flow. The others close up as if it was not there, and you place it with top, right, bottom and left',
      'fixed — like absolute, but attached to the window. It stays while you scroll, like a chat button',
      'sticky — in the flow until it reaches the edge, and then it stays there',
    ]},
    { t: 'h', text: 'A badge in the corner' },
    { t: 'code', lang: 'css', code: `.badge {
  position: absolute;
  top: 8px;
  right: 8px;
}`, demo: { html: `${pick('The card around it', '.card', ['position: relative', 'position: static'])}<div style="padding:16px;background:#f1f5f9"><div class="card" style="background:#fff;border:1px solid #94a3b8;border-radius:8px;padding:16px;max-width:220px">A card<br>with two lines<span class="badge" style="background:#f59e0b;border-radius:99px;padding:2px 10px;font-size:12px">NEW</span></div></div>`, height: 195, phone: 220 }, explain: [
      'position: absolute — top and right are measured from the nearest parent that has a position other than static',
      'position: relative on the card — makes the card that parent. Without it, the badge flies to the corner of the page',
    ]},
    { t: 'p', text: 'Remember this pair: relative on the outside, absolute on the inside. You will use it for badges, close buttons and text on pictures.' },
    { t: 'h', text: 'A header that stays' },
    { t: 'code', lang: 'css', code: `header {
  position: sticky;
  top: 0;
  background: white;
}`, demo: { html: `<style>body{margin:0}header{padding:12px 16px;border-bottom:1px solid #94a3b8;font-weight:700}p{margin:16px}</style><header>Scroll in this box</header><p>The header is at the top.</p><p>It starts like any other element.</p><p>When it reaches the edge, it stops there.</p><p>The text slides away underneath it.</p><p>That is why it needs a background.</p><p>This is the end.</p>`, height: 170 }, explain: [
      'top: 0 — where it stops. Without this line sticky does nothing',
      'background: white — otherwise you see the text through the header',
    ]},
    { t: 'p', text: 'If sticky does not work, look at the parents. One of them probably has `overflow: hidden`, or is no taller than the header itself. A sticky element never leaves its parent.' },
    { t: 'tip', text: 'Do not build a layout with absolute. Elements that left the flow do not know about each other, so they overlap as soon as a text gets longer. Use it for small things on top of others.' },
  ],
  exercise: {
    task: 'Add a "NEW" badge pinned to the top-right corner of your profile card, and make your page header stick to the top while scrolling.',
    hint: 'relative on the card, absolute + top/right on the badge, sticky + top: 0 on the header.',
    solution: `.profile-card { position: relative; }
.badge {
  position: absolute; top: 10px; right: 10px;
  background: #f59e0b; padding: 2px 10px; border-radius: 999px;
  font-size: 0.75rem;
}
header { position: sticky; top: 0; background: white; }`,
  },
}

const row = `<style>.row{background:#e0f2fe;padding:8px}.row>*{${blue}}</style>`

export const flexbox = {
  id: 'flexbox',
  title: 'Flexbox: one-dimensional layout',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Blocks stack from top to bottom. As soon as you want things next to each other, such as a logo and a menu, an icon and a text or three buttons, you need flexbox. It lines up children in one direction and shares out the space between them.' },
    { t: 'code', lang: 'css', code: `.row {
  display: flex;
  gap: 12px;
}`, demo: { html: `${pick('The parent', '.row', ['display: flex', 'display: block'])}${row}<div class="row"><div>One</div><div>Two</div><div>Three</div></div>`, height: 225, phone: 250 }, explain: [
      'display: flex — goes on the parent. Its direct children line up in a row, each as wide as its content',
      'gap: 12px — the space between the children, and never at the outside. You need no margins for this',
    ]},
    { t: 'p', text: 'Two words come back everywhere. The element with `display: flex` is the container, and its direct children are the items. Grandchildren do not take part. If a menu does not line up, `display: flex` is often one level too high: on the nav, for example, while the links are in a ul inside it.' },
    { t: 'h', text: 'Along the row: justify-content' },
    { t: 'p', text: 'What happens to the space that is left over? That is what `justify-content` decides. Try all of them:' },
    { t: 'code', lang: 'css', code: `.row { display: flex; gap: 8px; }`, demo: { html: `${pick('Choose a value', '.row', ['justify-content: flex-start', 'justify-content: center', 'justify-content: flex-end', 'justify-content: space-between', 'justify-content: space-evenly'])}${row}<div class="row"><div>One</div><div>Two</div><div>Three</div></div>`, height: 190, phone: 235 }, explain: [
      'flex-start — the default: everything at the beginning',
      'space-between — the first and last at the edges, and the space between them. Made for a logo and a menu',
      'space-evenly — the same space everywhere, also at the edges',
    ]},
    { t: 'h', text: 'Across the row: align-items' },
    { t: 'p', text: 'When one item is taller than the others, `align-items` decides where the short ones go. The default is stretch, which makes all items equally tall. That is why cards in a row have the same height without any work.' },
    { t: 'code', lang: 'css', code: `.row { display: flex; gap: 8px; }`, demo: { html: `${pick('Choose a value', '.row', ['align-items: stretch', 'align-items: flex-start', 'align-items: center', 'align-items: flex-end', 'align-items: baseline'])}${row}<div class="row"><div>Short</div><div style="font-size:32px;padding-block:20px">Tall</div><div>Short</div></div>`, height: 225, phone: 275 }, explain: [
      'center — the one you want for an icon next to a text, and for menus',
      'baseline — lines up the letters themselves. Good for a large price next to a small word',
    ]},
    { t: 'h', text: 'Turn it: flex-direction' },
    { t: 'p', text: 'A flex container has a main axis, which is the direction of the row, and a cross axis at a right angle to it. `justify-content` always works along the main axis and `align-items` across it. With `flex-direction: column` the main axis runs down, so the two swap jobs:' },
    { t: 'code', lang: 'css', code: `.row {
  display: flex;
  gap: 8px;
  height: 200px;
  justify-content: center;
  align-items: flex-start;
}`, demo: { html: `${pick('Choose the direction', '.row', ['flex-direction: row', 'flex-direction: column'])}${row}<div class="row"><div>One</div><div>Two</div><div>Three</div></div>`, height: 305, phone: 330 } },
    { t: 'p', text: 'If something moves in the wrong direction, do not keep guessing. Ask yourself which way the main axis runs, and then you know which of the two properties you need.' },
    { t: 'h', text: 'Exactly in the middle' },
    { t: 'code', lang: 'css', code: `.hero {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 160px;
}`, demo: { html: `<div class="hero" style="background:#dcfce7"><b>In the middle</b></div>`, height: 195 }, explain: [
      'justify-content + align-items — centre on both axes',
      'min-height — without extra height there is no space to centre in. If "it does not work", this is nearly always the reason',
    ]},
    { t: 'h', text: 'Who takes the rest?' },
    { t: 'code', lang: 'css', code: `.page { display: flex; gap: 8px; }
.sidebar { flex: 0 0 110px; }
.content { flex: 1; }`, demo: { html: `<style>.page>*{${blue}}</style><div class="page"><div class="sidebar">Sidebar</div><div class="content">Content takes everything that is left</div></div>`, height: 95, phone: 115 }, explain: [
      'flex: 0 0 110px — do not grow, do not shrink, stay 110px wide',
      'flex: 1 — grow and take all the space that is left',
    ]},
    { t: 'p', text: 'A row does not go on to a new line by itself: the items first shrink and then stick out. Add `flex-wrap: wrap` for buttons or tags that may continue on the next line. The next lesson goes deeper into growing, shrinking and wrapping.' },
    { t: 'tip', text: 'Flexbox Froggy (flexboxfroggy.com) is a free game with 24 levels in which you move frogs with these properties. Half an hour of it saves you weeks of looking things up.' },
  ],
  exercise: {
    task: 'Build a navbar: logo left, three links right, everything vertically centered, with gap between the links.',
    hint: 'Two flex containers: the bar, and the link group inside it.',
    solution: `.navbar { display: flex; justify-content: space-between; align-items: center; padding: 12px 24px; }
.nav-links { display: flex; gap: 20px; list-style: none; }`,
  },
}

const cells = n => `<style>.grid>*{background:#ddd6fe;padding:12px;border-radius:6px}</style><div class="grid">${Array.from({ length: n }, (_, i) => `<div>${i + 1}</div>`).join('')}</div>`

export const grid = {
  id: 'grid',
  title: 'Grid: two-dimensional layout',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Flexbox puts things in a line. Grid makes columns and rows at the same time, so that things line up in both directions. You draw the grid on the parent, and the children fill the cells one after another.' },
    { t: 'code', lang: 'css', code: `.grid {
  display: grid;
  grid-template-columns: 100px 1fr 1fr;
  gap: 12px;
}`, demo: { html: cells(6), height: 150 }, explain: [
      'display: grid — goes on the parent, just as with flexbox. By itself it changes little, because there is only one column',
      'grid-template-columns — one value for each column. Three values are three columns',
      '1fr — one share of the space that is left. Here 100px goes to the first column, and the other two share the rest',
      'gap: 12px — space between columns and rows. gap: 24px 12px gives rows 24px and columns 12px',
    ]},
    { t: 'p', text: 'You did not say how many rows there are. The grid adds a row whenever the last one is full, and each row is as tall as its tallest cell. Usually you only describe the columns.' },
    { t: 'h', text: 'Choose the columns' },
    { t: 'code', lang: 'css', code: `.grid { display: grid; gap: 8px; }`, demo: { html: `${pick('Choose the columns', '.grid', ['grid-template-columns: 1fr 1fr', 'grid-template-columns: 1fr 2fr', 'grid-template-columns: repeat(4, 1fr)', 'grid-template-columns: auto 1fr'])}${cells(8)}`, height: 355, phone: 390 }, explain: [
      '1fr 2fr — the second column gets twice as much as the first',
      'repeat(4, 1fr) — the same as writing 1fr four times',
      'auto 1fr — the first column is as wide as its content. Handy for a list of labels and values',
    ]},
    { t: 'p', text: 'Why not 33.33% three times? Percentages do not know about the gap: three times a third plus two gaps is more than the whole, and the page scrolls sideways. `fr` shares out what is left after the gaps.' },
    { t: 'h', text: 'Columns that count themselves' },
    { t: 'p', text: 'This one line is worth learning by heart. It makes as many columns as fit, on every screen, without a media query:' },
    { t: 'code', lang: 'css', code: `.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
}`, demo: { html: `<style>.frame{resize:horizontal;overflow:auto;border:2px dashed #94a3b8;padding:8px;max-width:100%;box-sizing:border-box}</style><div class="frame">${cells(5)}</div><p style="font-size:14px;margin:8px 0 0">Drag the bottom right corner of the frame to make it narrower.</p>`, height: 245, phone: 250 }, explain: [
      'minmax(120px, 1fr) — a column is never narrower than 120px, and may grow to an equal share',
      'auto-fit — fit in as many of those columns as possible. When it gets too tight, one moves down',
      'choose the minimum — by your content: about 220px for a card with a picture, 120px for a small tile',
    ]},
    { t: 'h', text: 'Make one item larger' },
    { t: 'code', lang: 'css', code: `.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.wide { grid-column: span 2; }
.tall { grid-row: span 2; }`, demo: { html: `<style>.grid>*{background:#ddd6fe;padding:12px;border-radius:6px}</style><div class="grid"><div class="wide">wide</div><div class="tall">tall</div><div>3</div><div>4</div><div>5</div><div>6</div><div>7</div></div>`, height: 190 }, explain: [
      'grid-column: span 2 — two columns wide',
      'grid-row: span 2 — two rows tall. The others flow around it',
    ]},
    { t: 'p', text: 'Be careful with span in a grid that counts its own columns. If only one column fits on a phone, `span 2` forces a second one, and the page scrolls sideways. Put the span in a media query for wider screens, as in the exercise. You write it as `@media (min-width: 520px) { … }`, and everything inside counts only for windows of 520px or wider.' },
    { t: 'h', text: 'Grid or flexbox?' },
    { t: 'list', items: [
      'Things in one line, each as wide as its content — flexbox: menus, buttons, an icon with text',
      'Things that must line up in rows and columns — grid: cards, photo galleries, dashboards',
      'The whole page with a header and a sidebar — grid, with the named areas from the next lesson',
      'Both together — very normal: a grid of cards, with flexbox inside each card',
    ]},
    { t: 'h', text: 'See the lines' },
    { t: 'p', text: 'In DevTools, an element with a grid has a small label that says "grid". Click it, and the browser draws the columns, rows and gaps over your page. You then see at once whether an item is in the wrong cell or the cell has the wrong size.' },
    { t: 'tip', text: 'If a grid is wider than the page, a long word or a large picture is often the cause: `1fr` does not get narrower than its content. Write `minmax(0, 1fr)` instead, and give pictures `max-width: 100%`.' },
  ],
  exercise: {
    task: 'Build a 6-card gallery that shows 3 columns on desktop and reflows automatically on narrow windows, with the first card spanning 2 columns.',
    hint: 'auto-fit + minmax does the reflow. To stop at three columns, limit the width of the gallery. Let card one span 2 only on screens wide enough for two columns.',
    solution: `.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  max-width: 900px;   /* room for 3 columns, not 4 */
  margin: 0 auto;
}

/* span only when two columns fit: on a phone, span 2 would
   force a second column and push the page sideways */
@media (min-width: 520px) {
  .gallery .card:first-child { grid-column: span 2; }
}`,
  },
}

export const colorsTypography = {
  id: 'colors-typography',
  title: 'Custom properties, color & type',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'A site uses the same blue in forty places. Then somebody asks for green. With a custom property, also called a CSS variable, you give the blue a name, use the name everywhere, and change it in one place.' },
    { t: 'code', lang: 'css', code: `:root {
  --brand: #0369a1;
  --radius: 10px;
}

.button {
  background: var(--brand);
  border-radius: var(--radius);
}
.price { color: var(--brand); }`, demo: { html: `<style>.button{color:#fff;border:0;padding:10px 16px;font:inherit}.price{font-weight:700;font-size:20px}</style>${pick('Change one line in :root', ':root', ['--brand: #0369a1', '--brand: #15803d', '--brand: #be123c'])}<span class="price">€ 24</span> &nbsp; <button class="button">Order now</button>`, height: 145, phone: 175 }, explain: [
      ':root — the html element, at the top of the page. What you define here counts everywhere',
      '--brand — a name you make up. It always starts with two dashes, and capitals count',
      'var(--brand) — put the value in here',
    ]},
    { t: 'h', text: 'They pass down to the children' },
    { t: 'p', text: 'A variable goes down to everything inside the element, just like a text colour. You can therefore give one part of the page another value, and all the rules in it follow without a new line of CSS:' },
    { t: 'code', lang: 'css', code: `.card { --accent: #0369a1; border-left: 6px solid var(--accent); padding: 12px; margin-bottom: 8px; }
.card b { color: var(--accent); }

.card.sale { --accent: #be123c; }`, demo: { html: `<div class="card"><b>Garden chair</b> The normal card.</div><div class="card sale"><b>Garden table</b> Only --accent is different.</div>`, height: 135, phone: 150 }, explain: [
      '--accent — belongs to the card, so it does not need to be in :root',
      '.card.sale — a variant in one line. The border and the title both change',
      'var(--accent, gray) — with a second value: used when the variable does not exist',
    ]},
    { t: 'p', text: 'A mistake in the name gives no error. `var(--brnad)` has no value, and the property quietly goes back to its default. In DevTools, hover over the var() to see what it has become.' },
    { t: 'h', text: 'A palette you can keep up' },
    { t: 'p', text: 'Name variables after their job, not after their colour. `--blue` is a lie as soon as the brand turns green, and `--brand` stays true. For a first site, these six are enough:' },
    { t: 'code', lang: 'css', code: `:root {
  --brand: #0369a1;     /* buttons and links */
  --text: #1e293b;      /* nearly black */
  --muted: #64748b;     /* dates, captions */
  --surface: #ffffff;   /* background */
  --border: #cbd5e1;    /* lines */
  --radius: 10px;
}

body { color: var(--text); background: var(--surface); }`, explain: [
      '#0369a1 — a colour as three pairs: red, green and blue, each from 00 to ff. Here little red and a lot of blue',
      '#1e293b instead of black — a little softer on a bright screen, and still easy to read',
      '--muted — not lighter than this. Pale grey text on white cannot be read by many people. The contrast should be at least 4.5 to 1, and the colour picker in DevTools shows it',
    ]},
    { t: 'h', text: 'Text that is pleasant to read' },
    { t: 'code', lang: 'css', code: `body { font-size: 1rem; line-height: 1.6; }
h1 { font-size: 2rem; line-height: 1.1; }
h2 { font-size: 1.5rem; line-height: 1.2; }
p  { max-width: 65ch; }`, demo: { html: `<h1>Bread from Mill Street</h1><p>We bake before sunrise, with flour from the mill around the corner. A short line and a little air between the lines make a text like this easy to follow.</p>`, height: 200, phone: 260 }, explain: [
      '1rem — the size the visitor has chosen, normally 16px. Do not make the main text smaller',
      'line-height: 1.6 — a number without a unit, so it follows the font size of every element',
      '1.1 for the h1 — large letters need less air, or the lines fall apart',
      '65ch — after about 65 characters the eye has trouble finding the next line',
    ]},
    { t: 'p', text: 'Pick four or five sizes and stay with them, for example 0.875, 1, 1.5, 2 and 3rem. With ten sizes that are nearly the same, a page looks untidy without anybody knowing why.' },
    { t: 'h', text: 'Another theme in one block' },
    { t: 'code', lang: 'css', code: `@media (prefers-color-scheme: dark) {
  :root { --surface: #0f172a; --text: #e2e8f0; --border: #334155; }
}`, explain: [
      'prefers-color-scheme: dark — true when the device is set to dark',
      ':root — only the values change. Every rule that uses the variables follows',
    ]},
    { t: 'tip', text: 'You do not have to begin with variables. Write the page first, and turn a value into a variable the second time you type it.' },
  ],
  exercise: {
    task: 'Refactor your page to use CSS variables for brand color, text color, and radius, then change the whole theme by editing :root once.',
    hint: 'Define in :root, consume with var(--name).',
    solution: `:root { --brand: #0ea5e9; --text: #17233a; --radius: 12px; }
h1 { color: var(--brand); }
body { color: var(--text); }
.profile-card { border-radius: var(--radius); }`,
  },
}
