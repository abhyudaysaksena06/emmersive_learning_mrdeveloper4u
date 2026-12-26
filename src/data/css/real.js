import { contrast, file, starter, rules } from './helpers.js'

export const nestingHas = {
  id: 'nesting-has',
  title: 'Nesting & :has()',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'For twenty years, people used extra tools to write rules inside rules, and JavaScript to style a parent by what is in it. Now CSS does both by itself, in every current browser.' },
    { t: 'h', text: 'Nesting: keep together what belongs together' },
    { t: 'code', lang: 'css', code: `.card {
  padding: 16px;
  border: 1px solid #94a3b8;
  border-radius: 10px;

  h3 { margin: 0 0 8px; }

  &:hover { border-color: #0369a1; }

  &.featured { background: #e0f2fe; }

  @media (min-width: 40rem) { padding: 24px; }
}`, demo: { html: `<div class="card featured"><h3>Everything about .card in one place</h3>Hover me</div>`, height: 135, phone: 140 }, explain: [
      'h3 { … } — the same as .card h3',
      '&:hover — & stands for the outer selector, so this is .card:hover',
      '&.featured — .card.featured: an element with both classes',
      '& .featured — with a space: something with the class featured inside the card',
      '@media inside — the rule for wide screens is next to what it changes',
    ]},
    { t: 'p', text: 'Do not go deeper than two levels. Every level ties the CSS more closely to your HTML and makes it harder to override. Something like .page .list .item a span is a sign that the inner element needs a class of its own.' },
    { t: 'h', text: ':has() looks inside' },
    { t: 'code', lang: 'css', code: `.option { display: block; padding: 10px 14px; margin-bottom: 8px; border: 2px solid #cbd5e1; border-radius: 8px; }

.option:has(input:checked) { border-color: #15803d; background: #f0fdf4; }`, demo: { html: `<label class="option"><input type="radio" name="p" checked> Pick it up</label><label class="option"><input type="radio" name="p"> Deliver it</label>`, height: 135 }, explain: [
      '.option:has(input:checked) — an .option that contains a chosen input. The style goes to the .option',
    ]},
    { t: 'p', text: 'Before :has(), a selector could only look down and forwards. Now an element can react to its content and to what comes after it:' },
    { t: 'code', lang: 'css', code: `/* a card with a picture gets another layout */
.card:has(img) { grid-template-columns: 120px 1fr; }

/* a label whose field, right after it, is wrong */
label:has(+ input:user-invalid) { color: #b91c1c; }

/* a heading directly followed by a subtitle needs less space */
h2:has(+ .subtitle) { margin-bottom: 4px; }

/* no scrolling behind an open dialog */
body:has(dialog[open]) { overflow: hidden; }

/* a list with four items or more */
ul:has(> li:nth-child(4)) { columns: 2; }` },
    { t: 'h', text: 'The neighbours: + and ~' },
    { t: 'list', items: [
      'h2 + p: a p directly after an h2',
      'h2 ~ p: every p after the h2 with the same parent',
      '.stack > * + *: every child except the first. With margin-top it gives even spacing',
    ]},
    { t: 'tip', text: 'For a filter that hides items or a menu that opens, JavaScript is still right when something must be announced or remembered. Use :has() for looks.' },
  ],
  exercise: {
    task: 'Write all rules for .plan nested in one block. A plan has padding and a border. Its h3 has no top margin. On hover the border gets another colour. A plan whose checkbox is ticked gets a background, using :has().',
    hint: 'Inside .plan { … } use h3, &:hover and &:has(input:checked).',
    file, starter,
    html: `<label class="plan"><h3>Small</h3><input type="checkbox"> $5 a month</label>\n<label class="plan"><h3>Large</h3><input type="checkbox" checked> $12 a month</label>`,
    tests: [
      { id: 'nested', label: 'three rules are nested in .plan', expr: `[...document.styleSheets].flatMap(s => [...s.cssRules]).some(r => r.selectorText === '.plan' && r.cssRules.length >= 3)` },
      { id: 'box', label: 'a plan has padding and a border', expr: `(() => { const s = getComputedStyle(document.querySelector('.plan')); return parseFloat(s.paddingTop) >= 8 && parseFloat(s.borderTopWidth) >= 1 })()` },
      { id: 'heading', label: 'its h3 has no top margin', expr: `getComputedStyle(document.querySelector('.plan h3')).marginTop === '0px'` },
      { id: 'hover', label: 'hovering changes the border', expr: `${rules}.some(r => /:hover/.test(r.selectorText) && /border/.test(r.style.cssText))` },
      { id: 'has', label: 'only the ticked plan has a background', expr: `(() => { const [a, b] = document.querySelectorAll('.plan'), none = 'rgba(0, 0, 0, 0)'; const bg = e => getComputedStyle(e).backgroundColor; const first = bg(a) === none && bg(b) !== none; a.querySelector('input').checked = true; const second = bg(a) !== none; a.querySelector('input').checked = false; return first && second })()` },
    ],
    solution: `.plan {
  display: block;
  margin-bottom: 12px;
  padding: 16px;
  border: 2px solid #cbd5e1;
  border-radius: 10px;

  h3 { margin-top: 0; }
  &:hover { border-color: #0369a1; }
  &:has(input:checked) { background: #f0fdf4; }
}`,
  },
}

export const cascadeLayers = {
  id: 'cascade-layers',
  title: 'Cascade layers: end the specificity fight',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'You write .button { color: white } and nothing happens, because somewhere there is a stronger #sidebar a. So you add an id, then an !important, and the next person has to go one further. Layers stop this race: you decide which group of styles wins, whatever the selectors look like.' },
    { t: 'code', lang: 'css', code: `@layer reset, base, components, utilities;

@layer base {
  #content a { color: green; }        /* strong selector, weak layer */
}

@layer components {
  .button { color: white; background: #0369a1; padding: 8px 14px; border-radius: 8px; }
}`, demo: { html: `<div id="content"><p>A <a href="#">normal link</a> and a <a class="button" href="#">button link</a></p></div>`, height: 75 }, explain: [
      '@layer reset, base, … — the first line sets the order, once: the last one named is the strongest',
      '@layer base { … } — puts rules into that layer. You can add to it from several files',
      '.button wins — because components comes after base. The id in the other selector does not count',
    ]},
    { t: 'p', text: 'Inside one layer, the normal rules apply: specificity first, then order.' },
    { t: 'h', text: 'What goes where' },
    { t: 'list', items: [
      'reset: remove the differences between browsers, such as margins and box-sizing',
      'base: the look of plain elements: body, headings, links',
      'components: your classes, such as .card, .button and .menu',
      'utilities: small helpers with one job that must always win, such as .visually-hidden',
    ]},
    { t: 'h', text: 'Two surprises' },
    { t: 'list', items: [
      'Styles without a layer beat all layers. If you start with layers, put everything in one',
      '!important turns the order round: an important rule in the first layer beats one in the last. This lets a reset protect something, and it is one more reason to avoid !important',
    ]},
    { t: 'h', text: 'Tame other people\'s CSS' },
    { t: 'code', lang: 'css', code: `@layer library, mine;

@import url("datepicker.css") layer(library);

@layer mine {
  .datepicker { border-radius: 12px; }    /* wins, however strong theirs is */
}` },
    { t: 'p', text: '@import has to be at the top of the file. Only an @layer line that sets the order may come before it.' },
    { t: 'tip', text: 'Tailwind CSS is built on the same idea: its layers are called theme, base, components and utilities.' },
  ],
  exercise: {
    task: 'The library styles in the starter are too strong. Do not change their selectors and do not use !important. Set up two layers, library and mine, put the given rules into library, and make .button white on a colour of your choice from mine.',
    hint: 'Start with the line @layer library, mine; and wrap both groups in a block.',
    file,
    starter: `/* from a library: do not change the selectors */
#app .toolbar a.button { color: black; background: silver; }
#app a { text-decoration: underline; }

/* yours */
.button { color: white; background: #7c3aed; text-decoration: none; }
`,
    html: `<div id="app"><div class="toolbar"><a class="button" href="#">Save</a> <a class="plain" href="#">Cancel</a></div></div>`,
    tests: [
      { id: 'layers', label: 'there are two layers, library before mine', expr: `(() => { const names = [...document.styleSheets].flatMap(s => [...s.cssRules]).flatMap(r => r instanceof CSSLayerStatementRule ? [...r.nameList] : r instanceof CSSLayerBlockRule ? [r.name] : []); const l = names.indexOf('library'), m = names.indexOf('mine'); return l >= 0 && m >= 0 && l < m })()` },
      { id: 'wins', label: 'your button is white on your own colour', expr: `(() => { const s = getComputedStyle(document.querySelector('.button')); return s.color === 'rgb(255, 255, 255)' && s.backgroundColor !== 'rgb(192, 192, 192)' && s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.textDecorationLine === 'none' })()` },
      { id: 'library', label: 'the library rules are unchanged and still work elsewhere', expr: `${rules}.some(r => r.selectorText === '#app .toolbar a.button') && getComputedStyle(document.querySelector('.plain')).textDecorationLine === 'underline'` },
      { id: 'important', label: 'there is no !important', expr: `!${rules}.some(r => r.cssText.includes('!important'))` },
    ],
    solution: `@layer library, mine;

@layer library {
  #app .toolbar a.button { color: black; background: silver; }
  #app a { text-decoration: underline; }
}

@layer mine {
  .button { color: white; background: #7c3aed; text-decoration: none; }
}`,
  },
}

export const organisingCss = {
  id: 'organising-css',
  title: 'Organising the CSS of a real project',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'The first 200 lines of CSS are easy. At 2,000 lines, nobody dares to delete anything, because nobody knows what it is for. A few agreements from the start prevent that.' },
    { t: 'h', text: 'Name what it is, not what it looks like' },
    { t: 'code', lang: 'css', code: `/* breaks as soon as the design changes */
.red-text { color: green; }
.left-box { float: right; }

/* still true after a redesign */
.error { color: var(--danger); }
.sidebar { … }` },
    { t: 'h', text: 'Blocks, elements and variants' },
    { t: 'p', text: 'Many teams use a naming system called BEM. You can see from the name alone what belongs together, and every selector is just one class, so nothing has to fight.' },
    { t: 'code', lang: 'html', code: `<style>
  .product { border: 1px solid #94a3b8; border-radius: 10px; padding: 14px; margin-bottom: 10px; }
  .product__title { margin: 0; font-size: 1.1rem; }
  .product__price { color: #475569; }
  .product--sale { border-color: #be123c; }
  .product--sale .product__price { color: #be123c; font-weight: 700; }
</style>
<article class="product">
  <h3 class="product__title">Teapot</h3>
  <span class="product__price">$30</span>
</article>
<article class="product product--sale">
  <h3 class="product__title">Kettle</h3>
  <span class="product__price">$18</span>
</article>`, demo: { height: 190 }, explain: [
      '.product — the block: something that stands on its own',
      '.product__title — an element: a part of the block, and meaningless without it',
      '.product--sale — a variant. It is always used together with the block class',
    ]},
    { t: 'p', text: 'With nesting, many people now write .product and .title inside it. Both are fine. What matters is that a project does it one way.' },
    { t: 'h', text: 'Files' },
    { t: 'code', lang: 'text', code: `css/
├── main.css          only the layer order and the imports
├── tokens.css        :root with colours, spaces and sizes
├── base.css          reset, body, headings, links
├── layout.css        header, main, footer, page grid
└── components/
    ├── button.css
    ├── card.css
    └── menu.css` },
    { t: 'p', text: 'Without a build tool, use one link per file, or one file with clear headings. @import in the browser is slow, because the files load one after the other. A tool such as Vite joins them for you.' },
    { t: 'h', text: 'Tokens in two steps' },
    { t: 'code', file: 'tokens.css', code: `:root {
  /* the paint box */
  --blue-600: #0369a1;
  --red-600: #be123c;

  /* what it is used for */
  --link: var(--blue-600);
  --danger: var(--red-600);
  --space-s: 0.75rem;
  --space-m: 1.5rem;
}` },
    { t: 'p', text: 'Components only use the second group. A dark theme or a new brand colour then changes in one place.' },
    { t: 'h', text: 'Agreements that pay off' },
    { t: 'list', items: [
      'One class per selector where you can, no ids, and no !important',
      'A component sets its inside. Its parent decides the space around it, with gap',
      'No magic numbers: top: 37px without a comment is a riddle for the next person',
      'A comment says why, not what: "Safari needs this height" is useful, "sets the colour" is not',
      'Delete what you replace. The Coverage tool in Chrome DevTools shows unused CSS',
    ]},
    { t: 'tip', text: 'Before you write something new, search the project for something similar. The best CSS is the CSS you did not have to add.' },
  ],
  exercise: {
    task: 'Tidy up this stylesheet without changing how it looks. Put the two repeated colours in :root as --text and --danger and use them. Rename .red-box to .alert (the HTML already uses .alert). Every selector has at most one class and no id, and there is no !important.',
    hint: 'Once each selector is a single class, you no longer need !important. The title is .alert__title.',
    file,
    starter: `#page .content .red-box { border: 2px solid #be123c; color: #1e293b; padding: 16px; }
#page .content .red-box h3 { color: #be123c !important; margin: 0; }
#page p { color: #1e293b; margin: 8px 0 0; }
`,
    html: `<div id="page"><div class="content">\n  <div class="alert">\n    <h3 class="alert__title">Payment failed</h3>\n    <p class="alert__text">Check your card and try again.</p>\n  </div>\n</div></div>`,
    tests: [
      { id: 'same', label: 'it still looks the same', expr: `(() => { const s = q => getComputedStyle(document.querySelector(q)); return s('.alert').borderTopColor === 'rgb(190, 18, 60)' && s('.alert').borderTopWidth === '2px' && s('.alert').paddingTop === '16px' && s('.alert__title').color === 'rgb(190, 18, 60)' && s('.alert__title').marginTop === '0px' && s('.alert__text').color === 'rgb(30, 41, 59)' && s('.alert__text').marginTop === '8px' })()` },
      { id: 'tokens', label: '--text and --danger are defined once, and used', expr: `(() => { const css = ${rules}.map(r => r.cssText).join('\\n'); return /--text:/.test(css) && /--danger:/.test(css) && /var\\(--text\\)/.test(css) && (css.match(/var\\(--danger\\)/g) ?? []).length >= 2 && (css.match(/#be123c|rgb\\(190, 18, 60\\)/gi) ?? []).length === 1 })()` },
      { id: 'simple', label: 'no ids, and at most one class per selector', expr: `${rules}.filter(r => r.selectorText).every(r => r.selectorText.split(',').every(s => !s.includes('#') && (s.match(/\\./g) ?? []).length <= 1))` },
      { id: 'important', label: 'there is no !important', expr: `!${rules}.some(r => r.cssText.includes('!important'))` },
    ],
    solution: `:root {
  --text: #1e293b;
  --danger: #be123c;
}

.alert { border: 2px solid var(--danger); color: var(--text); padding: 16px; }
.alert__title { color: var(--danger); margin: 0; }
.alert__text { margin: 8px 0 0; }`,
  },
}

export const darkTheme = {
  id: 'dark-theme',
  title: 'A dark theme, with a switch',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'If your colours are variables with a meaning, a dark theme is one extra block. If they are spread over the stylesheet, it is weeks of work. This is where good organisation pays you back.' },
    { t: 'h', text: 'Follow the device' },
    { t: 'code', lang: 'css', code: `:root {
  color-scheme: light dark;
  --page:    light-dark(#ffffff, #0f172a);
  --surface: light-dark(#f1f5f9, #1e293b);
  --text:    light-dark(#1e293b, #e2e8f0);
  --link:    light-dark(#0369a1, #7dd3fc);
}
body { background: var(--page); color: var(--text); }
.card { background: var(--surface); padding: 16px; border-radius: 10px; }
a { color: var(--link); }`, demo: { html: `<div class="card">I follow the setting of your device. <a href="#">A link</a></div><p><label>Fields too: <input value="text"></label></p>`, height: 145 }, explain: [
      'color-scheme: light dark — this page supports both. Fields, scrollbars and the default background follow',
      'light-dark(a, b) — the first colour in the light theme, the second in the dark one',
      'variables — the rest of the CSS never mentions a theme',
    ]},
    { t: 'p', text: 'You will also often see the older form, a @media (prefers-color-scheme: dark) block that sets the same variables again. It does the same, and it can change more than colours, such as shadows and pictures.' },
    { t: 'h', text: 'Let the visitor choose' },
    { t: 'p', text: 'Some people want the opposite of their device setting. Because light-dark() listens to color-scheme, one attribute is enough to force a theme.' },
    { t: 'code', lang: 'css', code: `:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"]  { color-scheme: dark; }` },
    { t: 'code', lang: 'html', code: `<head>
  <script>
    // in the head and before the CSS, so the page never flashes in the wrong colour
    const saved = localStorage.getItem('theme')
    if (saved) document.documentElement.dataset.theme = saved
  </script>
</head>

<button id="theme">Change theme</button>
<script>
  document.querySelector('#theme').addEventListener('click', () => {
    const root = document.documentElement
    const isDark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches
    root.dataset.theme = isDark ? 'light' : 'dark'
    localStorage.setItem('theme', root.dataset.theme)
  })
</script>`, explain: [
      'dataset.theme — reads and writes the data-theme attribute',
      'matchMedia(…) — asks for the device setting, for visitors who have not chosen yet',
      'localStorage — remembers the choice for the next visit',
    ]},
    { t: 'h', text: 'Dark is not just inverted' },
    { t: 'list', items: [
      'Use a very dark blue or grey instead of pure black, and a soft white for text',
      'In the light theme, shadows create depth. In the dark one, lighter surfaces do',
      'Make strong colours lighter and calmer. A blue that is fine on white can be hard to read on dark',
      'Check the contrast again in both themes',
      'Dim bright photos slightly with filter: brightness(0.9)',
    ]},
    { t: 'tip', text: 'You do not have to change your device to test. In Chrome DevTools, open the Rendering panel and choose "prefers-color-scheme: dark".' },
  ],
  exercise: {
    task: 'Give this page both themes. Define --page, --text and --link with light-dark(), and use them. The page has to follow the device, and data-theme="dark" or "light" on the html element has to force a theme. The text needs a contrast of at least 7 in both.',
    hint: 'color-scheme: light dark on :root, and one line for each [data-theme].',
    file, starter,
    html: `<h1>Night shift</h1>\n<p>This page is easy on the eyes. <a href="#">Read more</a></p>`,
    tests: [
      { id: 'both', label: 'the page supports both themes', expr: `getComputedStyle(document.documentElement).colorScheme === 'light dark'` },
      { id: 'forced', label: 'data-theme forces dark and light', expr: `(() => { const r = document.documentElement; const bg = t => { r.dataset.theme = t; return getComputedStyle(document.body).backgroundColor }; const d = bg('dark'), l = bg('light'); delete r.dataset.theme; return d !== l })()` },
      { id: 'light', label: 'the light theme has a contrast of at least 7', expr: `(() => { document.documentElement.dataset.theme = 'light'; const c = ${contrast('getComputedStyle(document.body).color', 'getComputedStyle(document.body).backgroundColor')}; delete document.documentElement.dataset.theme; return c >= 7 && getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)' })()` },
      { id: 'dark', label: 'so does the dark theme', expr: `(() => { document.documentElement.dataset.theme = 'dark'; const c = ${contrast('getComputedStyle(document.body).color', 'getComputedStyle(document.body).backgroundColor')}; delete document.documentElement.dataset.theme; return c >= 7 && getComputedStyle(document.body).backgroundColor !== 'rgba(0, 0, 0, 0)' })()` },
      { id: 'link', label: 'links get their colour from --link', expr: `${rules}.some(r => /(^|[\\s,])a\\b/.test(r.selectorText) && r.style.color === 'var(--link)')` },
    ],
    solution: `:root {
  color-scheme: light dark;
  --page: light-dark(#ffffff, #0f172a);
  --text: light-dark(#1e293b, #e2e8f0);
  --link: light-dark(#0369a1, #7dd3fc);
}
:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"]  { color-scheme: dark; }

body { background: var(--page); color: var(--text); }
a { color: var(--link); }`,
  },
}

export const devtoolsCss = {
  id: 'devtools-css',
  title: 'Debugging CSS with DevTools',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'CSS never reports an error. A typo is skipped in silence. Guessing and reloading takes hours, while DevTools shows in seconds what the browser really does. Right-click any element and choose Inspect.' },
    { t: 'h', text: 'Four questions, in this order' },
    { t: 'list', items: [
      'Is my rule there at all? If it is not in the Styles panel, the selector does not match or the file is not loaded',
      'Is it crossed out? Then another rule wins. The winner is higher up in the list',
      'Is there a warning sign? Then the name or the value is wrong, and the browser ignored the line',
      'Is it greyed out, with an info icon? Then it has no effect here. Hover over the icon and it tells you why, for example that the parent is not a flex container',
    ]},
    { t: 'h', text: 'Common silent mistakes' },
    { t: 'code', lang: 'css', code: `.card {
  color: #33;                       /* not a valid colour: ignored */
  padding: 16 px;                   /* no space before the unit */
  margin: calc(100%-20px);          /* + and - need spaces around them */
  background: red                   /* no semicolon: also takes the next line with it */
  border-radius: 8px;
}
.card. title { }                    /* a stray dot: the whole rule is skipped */` },
    { t: 'h', text: 'Tools worth knowing' },
    { t: 'list', items: [
      'Computed: the final value of every property. Click the arrow to see which rule it came from',
      'The box model drawing shows margin, border, padding and content in pixels',
      'Click a value and use the up and down arrow keys to change it live. Hold Shift for steps of 10',
      'The small labels "flex" and "grid" in the Elements tab draw lines over the page',
      ':hov locks hover and focus. .cls switches classes on and off',
      'The device toolbar (Ctrl or Cmd + Shift + M) shows other screen sizes. Then check on a real phone',
    ]},
    { t: 'p', text: 'Changes in DevTools disappear when you reload. Copy what works into your file.' },
    { t: 'h', text: 'When you do not understand it at all' },
    { t: 'code', lang: 'css', code: `/* see every box at once */
* { outline: 1px solid tomato; }` },
    { t: 'p', text: 'An outline takes no space, so it shows the boxes without moving them. A border would. If that does not help, delete half of the page in the Elements tab and look whether the problem is still there. Undo, and continue with the half that causes it. Ten steps like that find anything.' },
    { t: 'h', text: 'A short list of usual suspects' },
    { t: 'code', lang: 'text', code: `Does nothing at all            typo in the class name, or the file is not linked
height: 100% does nothing      the parent has no height of its own
z-index does nothing           the element has no position, or a parent is a group
margin sticks out at the top   margins of parent and child collapse: use padding or gap
Gap below an image             display: block
Works here but not online      old file in the cache: reload with Ctrl or Cmd + Shift + R` },
    { t: 'tip', text: 'Explain the problem out loud, line by line, to someone or to a rubber duck. You often hear the mistake before you have finished.' },
  ],
  exercise: {
    task: 'This stylesheet has six mistakes that the browser never tells you about. Find and fix them all. The card should be 300px wide with 16px of padding, dark text (#334155) and rounded corners of 12px, and the title should be blue (#0369a1) with the button in the right corner.',
    hint: 'Look at units, semicolons, colour codes, the class name in the HTML, and what justify-content needs in order to work.',
    file,
    starter: `.card {
  width: 300;
  padding: 16 px;
  color: #33415;
  border: 1px solid #94a3b8
  border-radius: 12px;
}
.card-titel { color: #0369a1; }
.actions { justify-content: flex-end; }
`,
    html: `<div class="card" style="box-sizing: border-box">\n  <h3 class="card-title">Your order</h3>\n  <p>It is on its way.</p>\n  <div class="actions"><button>Follow it</button></div>\n</div>`,
    tests: [
      { id: 'width', label: 'the card is 300px wide', expr: `document.querySelector('.card').offsetWidth === 300` },
      { id: 'padding', label: 'it has 16px of padding', expr: `getComputedStyle(document.querySelector('.card')).paddingLeft === '16px'` },
      { id: 'colour', label: 'the text is #334155', expr: `getComputedStyle(document.querySelector('.card p')).color === 'rgb(51, 65, 85)'` },
      { id: 'corners', label: 'it has a border and rounded corners', expr: `(() => { const s = getComputedStyle(document.querySelector('.card')); return s.borderTopWidth === '1px' && s.borderTopLeftRadius === '12px' })()` },
      { id: 'title', label: 'the title is blue', expr: `getComputedStyle(document.querySelector('.card-title')).color === 'rgb(3, 105, 161)'` },
      { id: 'button', label: 'the button is on the right', expr: `(() => { const c = document.querySelector('.card').getBoundingClientRect(), b = document.querySelector('button').getBoundingClientRect(); return Math.abs(c.right - 17 - b.right) < 2 })()` },
    ],
    solution: `.card {
  width: 300px;
  padding: 16px;
  color: #334155;
  border: 1px solid #94a3b8;
  border-radius: 12px;
}
.card-title { color: #0369a1; }
.actions { display: flex; justify-content: flex-end; }`,
  },
}
