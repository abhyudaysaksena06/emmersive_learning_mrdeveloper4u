import { contrast, file, starter, rules } from './helpers.js'

export const fontsText = {
  id: 'fonts-text',
  title: 'Web fonts & comfortable text',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'Most of a website is text, so good typography does more for its look than any effect. You need very little: one or two fonts, a few sizes, and enough space.' },
    { t: 'h', text: 'Start with the fonts that are already there' },
    { t: 'code', lang: 'css', code: `body { font-family: system-ui, sans-serif; }
code { font-family: ui-monospace, Consolas, monospace; }`, explain: [
      'system-ui — the font of the device itself: San Francisco on a Mac, Segoe UI on Windows. It costs no download',
      'the list — the browser takes the first font it has. Always end with a general one: sans-serif, serif or monospace',
    ]},
    { t: 'h', text: 'Add your own font' },
    { t: 'code', lang: 'css', code: `@font-face {
  font-family: "Fraunces";
  src: url("fonts/fraunces.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}
h1, h2 { font-family: "Fraunces", Georgia, serif; }`, explain: [
      'src — a woff2 file in your own project. Every browser can read this format',
      'font-weight: 100 900 — a variable font: one file with all weights in between',
      'font-display: swap — shows the text in a fallback font at once, and swaps when the file has arrived. Without it, text can be invisible for up to three seconds',
      'Georgia, serif — the fallback. Choose one that looks similar, so the swap is barely noticed',
    ]},
    { t: 'p', text: 'Many free fonts are on fonts.google.com. Download the files and host them yourself: it is faster, and you do not send your visitors\' addresses to another company. Read the licence of any font before you use it.' },
    { t: 'h', text: 'Text that is pleasant to read' },
    { t: 'code', lang: 'css', code: `article { max-width: 60ch; font-size: 1.125rem; line-height: 1.6; }
article h2 { line-height: 1.15; letter-spacing: -0.02em; text-wrap: balance; }
article p { text-wrap: pretty; }`, demo: { html: `<article><h2>The quiet pleasure of a well set page of text</h2><p>Lines of about sixty characters let the eye find the next line without effort. More space between the lines helps when they are long, and headings can be tighter.</p></article>`, height: 220, phone: 300 }, explain: [
      'max-width: 60ch — lines of about 60 characters. Between 45 and 75 is comfortable',
      'line-height: 1.6 — without a unit, so it grows with the font size',
      'text-wrap: balance — makes the lines of a heading about equally long',
      'text-wrap: pretty — avoids a single word on the last line. Firefox does not do this yet and simply ignores it',
    ]},
    { t: 'h', text: 'Details' },
    { t: 'code', lang: 'css', code: `.price-list { font-variant-numeric: tabular-nums; }   /* digits line up below each other */
.label { text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.8rem; }
.link { text-decoration-thickness: 2px; text-underline-offset: 4px; }

/* cut a text off after three lines */
.summary {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}` },
    { t: 'list', items: [
      'Write the text in normal letters and let CSS make it uppercase. Some screen readers spell out words in capitals',
      'Do not justify text on the web. Without good hyphenation it leaves big holes between words',
      'Use at most two font families and three or four weights',
      'The strange webkit names for line-clamp are the version that works in every browser',
    ]},
    { t: 'tip', text: 'Text never needs to be smaller than 14px, and body text should be at least 16px. On iPhones, a field with text smaller than 16px makes the page zoom in when you tap it.' },
  ],
  exercise: {
    task: 'Make this article comfortable to read. Limit the lines to between 45 and 75ch, set a line-height between 1.4 and 1.8 without a unit, and use a font size in rem. The h1 is tighter (line-height 1.3 or less) and balanced. The list of prices uses digits of equal width.',
    hint: 'Set the first three on article, so everything inside inherits them.',
    file, starter,
    html: `<article>\n  <h1>How we bake our bread, from the first grain to the last crumb</h1>\n  <p>We start at four in the morning. The dough has rested all night, and that is where the taste comes from.</p>\n  <ul class="prices"><li>$11.10</li><li>$48.88</li></ul>\n</article>`,
    tests: [
      { id: 'lines', label: 'lines are limited to 45 to 75ch', expr: `${rules}.some(r => { const v = r.style?.maxWidth ?? ''; return v.endsWith('ch') && parseFloat(v) >= 45 && parseFloat(v) <= 75 })` },
      { id: 'height', label: 'the paragraph has a line-height of 1.4 to 1.8, without a unit', expr: `(() => { const s = getComputedStyle(document.querySelector('p')), n = parseFloat(s.lineHeight) / parseFloat(s.fontSize); return n >= 1.4 && n <= 1.81 && ${rules}.some(r => /^[\\d.]+$/.test(r.style?.lineHeight ?? '')) })()` },
      { id: 'size', label: 'a font size is set in rem, and the text is at least 16px', expr: `${rules}.some(r => (r.style?.fontSize ?? '').includes('rem')) && parseFloat(getComputedStyle(document.querySelector('p')).fontSize) >= 16` },
      { id: 'heading', label: 'the h1 is tighter and balanced', expr: `(() => { const s = getComputedStyle(document.querySelector('h1')); return parseFloat(s.lineHeight) / parseFloat(s.fontSize) <= 1.31 && (s.textWrapStyle ?? s.textWrap).includes('balance') })()` },
      { id: 'digits', label: 'the prices line up', expr: `getComputedStyle(document.querySelector('.prices')).fontVariantNumeric.includes('tabular-nums')` },
    ],
    solution: `article { max-width: 60ch; font-size: 1.125rem; line-height: 1.6; }
h1 { line-height: 1.15; text-wrap: balance; }
.prices { font-variant-numeric: tabular-nums; }`,
  },
}

export const modernColor = {
  id: 'modern-color',
  title: 'Colour: palettes, mixing & contrast',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'You need fewer colours than you think: one brand colour, a range of greys, and one colour each for success and error. The skill is in making lighter and darker versions that fit together, and in checking that people can read the text.' },
    { t: 'h', text: 'Ways to write a colour' },
    { t: 'code', lang: 'css', code: `.a { background: #0369a1; }                 /* hex: red, green, blue */
.b { background: rgb(3 105 161 / 0.5); }    /* the same, half transparent */
.c { background: hsl(200 96% 32%); }        /* hue, saturation, lightness */
.d { background: oklch(50% 0.12 242); }     /* lightness, colourfulness, hue */`, demo: { html: `<style>div{display:inline-grid;place-items:center;width:70px;height:60px;color:#fff;margin-right:8px;border-radius:8px}</style><div class="a">hex</div><div class="b">rgb</div><div class="c">hsl</div><div class="d">oklch</div>`, height: 95, phone: 155 } },
    { t: 'h', text: 'Why oklch is worth learning' },
    { t: 'p', text: 'In hsl, yellow and blue with the same lightness do not look equally light at all. oklch follows the human eye. So you can keep the lightness and change only the hue, and the colours look like a family. For a range of one colour, change only the first number.' },
    { t: 'code', lang: 'css', code: `:root {
  --hue: 250;
  --c-100: oklch(95% 0.03 var(--hue));
  --c-300: oklch(80% 0.09 var(--hue));
  --c-500: oklch(60% 0.15 var(--hue));
  --c-700: oklch(42% 0.12 var(--hue));
  --c-900: oklch(27% 0.07 var(--hue));
}`, demo: { html: `<style>.r{display:grid;grid-template-columns:repeat(5,1fr);margin-bottom:8px}.r>*{height:44px}</style>${[250, 150, 30].map(h => `<div class="r">${[[95, 0.03], [80, 0.09], [60, 0.15], [42, 0.12], [27, 0.07]].map(([l, c]) => `<div style="background:oklch(${l}% ${c} ${h})"></div>`).join('')}</div>`).join('')}`, height: 190 } },
    { t: 'p', text: 'The first row is the code above. The other two differ only in the hue: 150 and 30.' },
    { t: 'h', text: 'Mix instead of guessing' },
    { t: 'code', lang: 'css', code: `.button { --bg: #7c3aed; background: var(--bg); color: white; border: 0; padding: 10px 18px; border-radius: 8px; font: inherit; }
.button:hover { background: color-mix(in oklab, var(--bg), black 20%); }
.soft { background: color-mix(in oklab, #7c3aed, white 85%); color: #5b21b6; }`, demo: { html: `<button class="button">Hover me</button> <button class="button soft">A soft version</button>`, height: 75 }, explain: [
      'color-mix(in oklab, A, black 20%) — 80% of A and 20% black',
      'mix with white — a pale background that always suits the main colour',
      'mix with transparent — makes any colour see-through',
    ]},
    { t: 'h', text: 'Contrast: can people read it?' },
    { t: 'list', items: [
      'Normal text needs a contrast of at least 4.5 to 1 with its background',
      'Large text (24px, or 19px bold), icons and the borders of fields need 3 to 1',
      'Pale grey on white is the most common failure. #767676 is the lightest grey that passes on white',
      'About 1 in 12 men sees red and green differently. Add a word or an icon to every colour that means something',
    ]},
    { t: 'p', text: 'In Chrome DevTools, click the small coloured square next to a text colour. It shows the contrast ratio with a tick or a warning, and a line that marks how light you may go.' },
    { t: 'tip', text: 'Use your brand colour for about a tenth of the page: buttons, links and one accent. If everything is colourful, nothing stands out.' },
  ],
  exercise: {
    task: 'Repair this card. The text is too pale: make it dark enough for a contrast of at least 4.5 with its background. Define --brand once and use it for the button. On hover, the button gets darker with color-mix. The button text is readable too.',
    hint: 'Try #475569 or darker for the text. The mix is color-mix(in oklab, var(--brand), black 20%).',
    file,
    starter: `.card { background: #ffffff; padding: 20px; }
.card p { color: #b6bfcc; }
.card button { background: #fde047; color: white; border: 0; padding: 10px 18px; }
`,
    html: `<div class="card">\n  <h2>Spring sale</h2>\n  <p>Everything for the garden, this week only.</p>\n  <button>See the offers</button>\n</div>`,
    tests: [
      { id: 'text', label: 'the text has a contrast of at least 4.5', expr: `${contrast("getComputedStyle(document.querySelector('.card p')).color", "getComputedStyle(document.querySelector('.card')).backgroundColor")} >= 4.5` },
      { id: 'button', label: 'the button text has a contrast of at least 4.5', expr: `${contrast("getComputedStyle(document.querySelector('.card button')).color", "getComputedStyle(document.querySelector('.card button')).backgroundColor")} >= 4.5` },
      { id: 'variable', label: 'the button gets its colour from --brand', expr: `${rules}.some(r => /--brand\\s*:/.test(r.cssText)) && ${rules}.some(r => /button/.test(r.selectorText) && !/:hover/.test(r.selectorText) && /background(-color)?:[^;]*var\\(--brand/.test(r.style.cssText))` },
      { id: 'hover', label: 'on hover, --brand is mixed with something darker', expr: `${rules}.some(r => /:hover/.test(r.selectorText) && /color-mix\\(.*var\\(--brand/.test(r.style.cssText))` },
    ],
    solution: `:root { --brand: #15803d; }

.card { background: #ffffff; padding: 20px; }
.card p { color: #475569; }
.card button {
  background: var(--brand);
  color: white;
  border: 0;
  padding: 10px 18px;
}
.card button:hover { background: color-mix(in oklab, var(--brand), black 20%); }`,
  },
}

export const backgroundsShadows = {
  id: 'backgrounds-shadows',
  title: 'Backgrounds, gradients & shadows',
  minutes: 13,
  blocks: [
    { t: 'p', text: 'An element can have several backgrounds on top of each other: colours, gradients and pictures. Together with borders and shadows, they give a flat page its depth.' },
    { t: 'h', text: 'Gradients' },
    { t: 'code', lang: 'css', code: `.linear { background: linear-gradient(120deg, #7c3aed, #ec4899); }
.radial { background: radial-gradient(circle at 30% 30%, #fde68a, #f97316); }
.stripes { background: repeating-linear-gradient(45deg, #0369a1 0 10px, #0ea5e9 10px 20px); }
.pie { background: conic-gradient(#15803d 0 65%, #e2e8f0 0); border-radius: 50%; }`, demo: { html: `<style>div{display:inline-block;width:90px;height:90px;margin-right:10px;border-radius:10px}</style><div class="linear"></div><div class="radial"></div><div class="stripes"></div><div class="pie"></div>`, height: 130, phone: 220 }, explain: [
      '120deg — the direction. 0deg goes up, 90deg to the right',
      'circle at 30% 30% — where the light seems to come from',
      '0 10px — a colour from 0 to 10px, with a hard edge. That is how stripes are made',
      'conic-gradient — runs around the middle like a clock. A pie chart in one line',
    ]},
    { t: 'h', text: 'Pictures as a background' },
    { t: 'code', lang: 'css', code: `.hero {
  color: white;
  background:
    linear-gradient(rgb(0 0 0 / 0.5), rgb(0 0 0 / 0.5)),
    url("harbour.jpg") center / cover no-repeat
    #1e293b;
}`, explain: [
      'first in the list — is on top. Here a dark layer that keeps the text readable',
      'center / cover — position, then size. cover fills the box like object-fit: cover',
      'no-repeat — small pictures repeat like tiles otherwise',
      '#1e293b — the colour below. It shows while the picture loads, and white text stays readable',
    ]},
    { t: 'p', text: 'A background picture has no alt text and is not found by image search. If the picture says something, use an img. Backgrounds are for decoration.' },
    { t: 'h', text: 'Shadows that look real' },
    { t: 'code', lang: 'css', code: `.hard { box-shadow: 0 0 10px black; }
.soft {
  box-shadow:
    0 1px 2px rgb(15 23 42 / 0.1),
    0 8px 24px rgb(15 23 42 / 0.12);
}`, demo: { html: `<style>div{display:inline-grid;place-items:center;width:130px;height:80px;border-radius:12px;background:#fff;margin:12px 24px 12px 8px}</style><div class="hard">hard</div><div class="soft">soft</div>`, height: 140, phone: 240 }, explain: [
      '0 8px 24px — right, down, blur. Light comes from above, so shadows fall down',
      'rgb(… / 0.12) — very transparent. Pure black looks dirty',
      'two shadows — a small sharp one near the edge and a large soft one, as in real life',
      'inset — put this word in front for a shadow inside the box, for example on a pressed button',
    ]},
    { t: 'p', text: 'Use two or three shadows in the whole site, such as one for cards and one for menus. The higher something floats, the larger and softer its shadow.' },
    { t: 'h', text: 'Frosted glass' },
    { t: 'code', lang: 'css', code: `.bar {
  background: rgb(255 255 255 / 0.6);
  backdrop-filter: blur(8px);
  padding: 12px;
}`, demo: { html: `<div style="background:linear-gradient(90deg,#f97316,#ec4899,#7c3aed);padding:24px;border-radius:10px"><div class="bar">What is behind me is blurred</div></div>`, height: 125, phone: 145 } },
    { t: 'tip', text: 'A shadow on a coloured background looks better when it is a darker version of that colour, not grey.' },
  ],
  exercise: {
    task: 'Style this ticket. The .top has a gradient from one colour to another, with white text. The whole ticket has rounded corners that also cut off the coloured top, and a soft shadow that falls down and is at most 30% visible.',
    hint: 'overflow: hidden on the ticket cuts off the corners of its children. Write the shadow colour as rgb(0 0 0 / 0.15).',
    file, starter,
    html: `<div class="ticket" style="max-width: 280px">\n  <div class="top" style="padding: 20px">Open-air cinema</div>\n  <div class="bottom" style="padding: 20px">Friday, 9 pm</div>\n</div>`,
    tests: [
      { id: 'gradient', label: 'the top has a gradient', expr: `getComputedStyle(document.querySelector('.top')).backgroundImage.includes('gradient(')` },
      { id: 'white', label: 'its text is white', expr: `getComputedStyle(document.querySelector('.top')).color === 'rgb(255, 255, 255)'` },
      { id: 'corners', label: 'the rounded corners also cut off the top', expr: `(() => { const t = getComputedStyle(document.querySelector('.ticket')), p = getComputedStyle(document.querySelector('.top')); return parseFloat(t.borderTopLeftRadius) >= 6 && (['hidden', 'clip'].includes(t.overflowX) || parseFloat(p.borderTopLeftRadius) >= 6) })()` },
      { id: 'shadow', label: 'a soft shadow falls down', expr: `(() => { const m = getComputedStyle(document.querySelector('.ticket')).boxShadow.match(/([\\d.]+)\\) 0px ([\\d.]+)px ([\\d.]+)px/); return !!m && +m[1] <= 0.3 && +m[2] > 0 && +m[3] >= 6 })()` },
    ],
    solution: `.ticket {
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgb(0 0 0 / 0.15);
}
.top {
  background: linear-gradient(120deg, #7c3aed, #db2777);
  color: white;
  font-weight: 700;
}`,
  },
}

export const formStyling = {
  id: 'form-styling',
  title: 'Styling forms & focus states',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'A browser gives form fields a look of their own, and they ignore the font of your page. Bringing them into your design takes a few lines. The important part is that people still see where they are and what went wrong.' },
    { t: 'code', lang: 'css', code: `input, select, textarea, button { font: inherit; }

.field { display: grid; gap: 4px; margin-bottom: 14px; }
.field label { font-weight: 600; }
.field input, .field select {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1px solid #64748b;
  border-radius: 8px;
  background: white;
}
.field :focus-visible { outline: 3px solid #0ea5e9; outline-offset: 1px; }
.field input:user-invalid { border-color: #b91c1c; background: #fef2f2; }`, demo: { html: `<div class="field"><label for="e">Email</label><input id="e" type="email" required></div><div class="field"><label for="c">City</label><select id="c"><option>Lagos<option>Lima</select></div>`, height: 200 }, explain: [
      'font: inherit — fields use the font and size of the page. Forgotten on almost every beginner\'s site',
      'width: 100% — fields fill their column. Limit the width of the form instead',
      '#64748b — a border dark enough to see. Pale grey borders fail the 3 to 1 rule',
      ':focus-visible — a clear ring around the field you are in',
      ':user-invalid — red only after someone has used the field',
    ]},
    { t: 'h', text: 'Never remove the focus ring' },
    { t: 'p', text: 'outline: none is one of the most harmful lines in CSS. Someone who uses the keyboard then has no idea where they are. If you do not like the standard ring, make a better one. It needs to be at least 2px thick and stand out against the background.' },
    { t: 'h', text: 'Checkboxes, radio buttons and sliders' },
    { t: 'code', lang: 'css', code: `:root { accent-color: #be185d; }
input[type="checkbox"], input[type="radio"] { width: 1.25rem; height: 1.25rem; vertical-align: middle; }`, demo: { html: `<p><label><input type="checkbox" checked> Newsletter</label></p><p><label><input type="radio" checked> By post</label></p><p><label>Volume <input type="range"></label></p>`, height: 150 } },
    { t: 'p', text: 'accent-color gives them your colour in one line, and everything keeps working. It is seldom worth building your own checkbox.' },
    { t: 'h', text: 'A switch made from a checkbox' },
    { t: 'p', text: 'When you do need a special look, keep the real checkbox and restyle it. appearance: none removes the browser\'s drawing, while the keyboard, the label and the form keep working.' },
    { t: 'code', lang: 'css', code: `.switch {
  appearance: none;
  width: 48px; height: 28px;
  padding: 3px; margin: 0;
  border-radius: 99px;
  background: #64748b;
  cursor: pointer;
}
.switch::before {
  content: "";
  display: block;
  width: 22px; height: 22px;
  border-radius: 50%;
  background: white;
  transition: translate 0.15s;
}
.switch:checked { background: #15803d; }
.switch:checked::before { translate: 20px 0; }
.switch:focus-visible { outline: 3px solid #0ea5e9; outline-offset: 2px; }`, demo: { html: `<label style="display:flex;gap:10px;align-items:center"><input class="switch" type="checkbox" checked> Remind me every day</label>`, height: 65 } },
    { t: 'h', text: 'Big enough to tap' },
    { t: 'p', text: 'A finger is not a mouse pointer. Make buttons and fields about 44px high, and leave space between them. The accessibility rules require at least 24 by 24.' },
    { t: 'tip', text: 'Put your form in one column. People fill it in faster and miss fewer fields than in two.' },
  ],
  exercise: {
    task: 'Style this sign-up form. The field and the button use the font of the page and are at least 40px high. The field has a visible border and rounded corners. Keyboard users see a ring of at least 2px on both, a wrong email turns the border red after use, and the checkbox gets your own colour.',
    hint: 'font: inherit, padding, :focus-visible, :user-invalid and accent-color.',
    file, starter,
    html: `<form style="font-family: Georgia, serif; font-size: 18px; max-width: 320px">\n  <p><label for="email">Email</label><br><input id="email" type="email" required></p>\n  <p><label><input type="checkbox" class="news"> Send me news</label></p>\n  <button>Sign up</button>\n</form>`,
    tests: [
      { id: 'font', label: 'the field and the button use the font of the page', expr: `['#email', 'button'].every(q => { const s = getComputedStyle(document.querySelector(q)); return s.fontFamily.includes('Georgia') && s.fontSize === '18px' })` },
      { id: 'size', label: 'both are at least 40px high', expr: `['#email', 'button'].every(q => document.querySelector(q).offsetHeight >= 40)` },
      { id: 'border', label: 'the field has a solid border and rounded corners', expr: `(() => { const s = getComputedStyle(document.querySelector('#email')); return s.borderTopStyle === 'solid' && parseFloat(s.borderTopWidth) >= 1 && parseFloat(s.borderTopLeftRadius) >= 4 })()` },
      { id: 'focus', label: 'the field and the button have a focus ring of 2px or more', expr: `['#email', 'button'].every(q => ${rules}.some(r => /:focus/.test(r.selectorText) && /outline(-width)?:[^;]*?(\\b([2-9]|\\d\\d)(\\.\\d+)?px|\\.\\d+r?em)/.test(r.style.cssText) && document.querySelector(q).matches(r.selectorText.replace(/:focus(-visible)?/g, '') || '*')))` },
      { id: 'invalid', label: 'a wrong email changes the border after use', expr: `${rules}.some(r => /:user-invalid/.test(r.selectorText) && /border|outline/.test(r.style.cssText))` },
      { id: 'accent', label: 'the checkbox has its own colour', expr: `getComputedStyle(document.querySelector('.news')).accentColor !== 'auto'` },
    ],
    solution: `:root { accent-color: #be185d; }
input, button { font: inherit; }

input[type="email"] {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1px solid #64748b;
  border-radius: 8px;
}
button {
  padding: 10px 20px;
  border: 0;
  border-radius: 8px;
  background: #be185d;
  color: white;
}
input:focus-visible, button:focus-visible { outline: 3px solid #0ea5e9; outline-offset: 2px; }
input:user-invalid { border-color: #b91c1c; background: #fef2f2; }`,
  },
}
