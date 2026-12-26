// Tailwind lessons: utilities for spacing, type, colour and one-off values.
import { checks } from './check.js'

const file = 'index.html'
const mode = 'tailwind'

export const setupPhilosophy = {
  id: 'setup-philosophy',
  title: 'Setup & philosophy',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'With plain CSS you invent a class name, switch to another file, write rules for it, and switch back. Tailwind gives you hundreds of small ready-made classes instead, and each one does one thing. You combine them right where the element is.' },
    { t: 'code', lang: 'html', code: `<!-- Plain CSS: a name here, the rules in another file -->
<div class="card">Hello</div>
<style>
  .card { padding: 24px; border-radius: 12px; background: white; }
</style>

<!-- Tailwind: the same card -->
<div class="p-6 rounded-xl bg-white">Hello</div>`, explain: [
      'p-6 — padding on every side: 6 steps of 4px, so 24px',
      'rounded-xl — border-radius: 12px',
      'bg-white — background-color: white',
    ]},
    { t: 'h', text: 'Why teams like it' },
    { t: 'list', items: [
      'Changes are safe. Editing one element cannot break a page you forgot about',
      'You stop inventing names such as card-inner-wrapper-2',
      'Sizes and colours come from a fixed scale, so pages look consistent',
      'The CSS file stays small, because only the classes you use end up in it',
    ]},
    { t: 'p', text: 'The price is long class lists, and you still need to know CSS. Tailwind is a shorter way to write CSS, not a way around learning it. If you know what display: flex does, you already know what flex does.' },
    { t: 'h', text: 'Try it with no setup' },
    { t: 'code', file: 'index.html', code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  </head>
  <body>
    <h1 class="text-3xl font-bold text-sky-700">It works</h1>
  </body>
</html>` },
    { t: 'p', text: 'This script builds the CSS inside the browser. It is fine for learning and quick experiments, and it is what the exercises here use. For a real site, build the CSS ahead of time.' },
    { t: 'h', text: 'Set it up in a real project' },
    { t: 'code', lang: 'bash', code: `npm create vite@latest my-site
cd my-site
npm install tailwindcss @tailwindcss/vite` },
    { t: 'code', file: 'vite.config.js', code: `import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss()], // in a React project, keep react() in this list too
})` },
    { t: 'code', file: 'src/style.css', code: `@import "tailwindcss";` },
    { t: 'p', text: 'That one line is all the CSS you need to start. It also adds a small reset called Preflight: headings lose their size and weight, lists lose their bullets, and margins go to zero. Nothing is broken when your h1 suddenly looks like plain text. You now decide how it looks.' },
    { t: 'tip', text: 'Install the "Tailwind CSS IntelliSense" extension in VS Code. It suggests class names as you type and shows the CSS behind each one when you hover.' },
  ],
  exercise: {
    task: 'Turn this plain markup into a profile card using classes only. Give the card padding, rounded corners and a shadow or border, and make the name big and bold.',
    hint: 'On the div: p-6 rounded-xl shadow-md. On the h2: text-xl font-bold.',
    file, mode,
    starter: `<div>
  <h2>Ada Lovelace</h2>
  <p>Frontend learner</p>
</div>`,
    tests: checks('setup-philosophy', [
      ['the card has at least 16px of padding', `px('div', 'paddingTop') >= 16 && px('div', 'paddingLeft') >= 16`],
      ['the card has rounded corners', `px('div', 'borderTopLeftRadius') >= 4`],
      ['the card has a shadow or a border', `/[1-9]/.test(css('div', 'boxShadow').replace(/rgba?\\([^)]*\\)/g, '')) || px('div', 'borderTopWidth') > 0`],
      ['the name is bold and at least 20px', `px('h2', 'fontSize') >= 20 && px('h2', 'fontWeight') >= 600`],
    ]),
    solution: `<div class="max-w-sm p-6 rounded-xl bg-white shadow-md border border-gray-200">
  <h2 class="text-xl font-bold text-gray-900">Ada Lovelace</h2>
  <p class="text-gray-600">Frontend learner</p>
</div>`,
  },
}

export const coreUtilities = {
  id: 'core-utilities',
  title: 'The core utility vocabulary',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Tailwind has hundreds of classes, but most of what you write comes from about fifty. Learn how the names are built and you can guess the rest.' },
    { t: 'h', text: 'How a class name is built' },
    { t: 'p', text: 'Most names are a property and a value with a dash between them: p-4, bg-white, text-lg. A prefix with a colon says when it applies: hover:bg-sky-600. That is the whole grammar.' },
    { t: 'list', items: [
      'Spacing: p-4 (padding), px-6 (left and right), mt-8 (margin on top), gap-4',
      'Type: text-sm, text-base, text-xl, font-bold, text-center, leading-relaxed',
      'Colour: bg-slate-900, text-white, border-gray-200. Shades run from 50 (lightest) to 950 (darkest)',
      'Borders: border, border-2, rounded-lg, rounded-full',
      'Effects: shadow-md, opacity-75, blur-sm',
      'Size: w-full, max-w-md, min-h-screen, size-10',
    ]},
    { t: 'h', text: 'Reading a real button' },
    { t: 'code', lang: 'html', code: `<button class="px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-semibold shadow-sm hover:bg-indigo-700">
  Get started
</button>`, explain: [
      'px-5 — padding on the x-axis (left and right): 5 × 4px = 20px',
      'py-2.5 — padding on the y-axis (top and bottom): 10px',
      'rounded-lg — corners with an 8px radius',
      'bg-indigo-600 — background from the indigo family, shade 600',
      'text-white font-semibold — text colour and weight',
      'shadow-sm — a small shadow',
      'hover:bg-indigo-700 — a darker background, only while the mouse is over it',
    ]},
    { t: 'h', text: 'Read a long list in groups' },
    { t: 'p', text: 'Nobody reads thirty classes from left to right. Look for one group at a time: layout, then size and spacing, then type, then colour, then states. If you write them in that order too, your own code gets easier to scan.' },
    { t: 'h', text: 'When two classes disagree' },
    { t: 'code', lang: 'html', code: `<p class="text-red-600 text-blue-600">Which colour?</p>` },
    { t: 'p', text: 'You cannot tell from the order in the class attribute. The browser uses whichever rule comes later in the CSS file, and Tailwind decides that order. So never put two classes for the same property on one element.' },
    { t: 'tip', text: 'Forgot a name? Search the property on tailwindcss.com, for example "letter spacing". The docs are organised by CSS property.' },
  ],
  exercise: {
    task: 'Style three buttons that belong together: Save with a solid indigo background and white text, Cancel white with a border, and Delete with a solid red background and white text. All three share the same padding and corner radius.',
    hint: 'Start each one with px-5 py-2.5 rounded-lg font-semibold. Then change only the bg, text and border classes.',
    file, mode,
    starter: `<button id="save">Save</button>
<button id="cancel">Cancel</button>
<button id="delete">Delete</button>`,
    tests: checks('core-utilities', [
      ['all three have the same padding, and it is not zero', `new Set($$('button').map(b => css(b, 'paddingLeft') + css(b, 'paddingTop'))).size === 1 && px('#save', 'paddingLeft') >= 8 && px('#save', 'paddingTop') >= 4`],
      ['all three have the same rounded corners', `new Set($$('button').map(b => css(b, 'borderTopLeftRadius'))).size === 1 && px('#save', 'borderTopLeftRadius') > 0`],
      ['Save is indigo or blue, with readable light text', `(() => { const [r, g, b] = rgba(css('#save', 'backgroundColor')); return b > r + 30 && b > g + 30 && contrast('#save') >= 4.5 && rgba(css('#save', 'color'))[0] > 200 })()`],
      ['Cancel has a visible border', `px('#cancel', 'borderTopWidth') >= 1 && css('#cancel', 'borderTopStyle') !== 'none'`],
      ['Delete is red, with readable light text', `(() => { const [r, g, b, a] = rgba(css('#delete', 'backgroundColor')); return a > .9 && r > g + 60 && r > b + 60 && contrast('#delete') >= 4.5 })()`],
    ]),
    solution: `<button id="save" class="px-5 py-2.5 rounded-lg font-semibold bg-indigo-600 text-white hover:bg-indigo-700">Save</button>
<button id="cancel" class="px-5 py-2.5 rounded-lg font-semibold bg-white text-gray-800 border border-gray-300 hover:bg-gray-50">Cancel</button>
<button id="delete" class="px-5 py-2.5 rounded-lg font-semibold bg-red-700 text-white hover:bg-red-800">Delete</button>`,
  },
}

export const spacingSizing = {
  id: 'spacing-sizing',
  title: 'Spacing & sizing',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Good spacing does more for a design than any colour. Tailwind helps by giving you steps instead of endless pixel values: once you choose from 2, 4, 6 and 8, things line up almost by themselves.' },
    { t: 'h', text: 'One scale for everything' },
    { t: 'p', text: 'One step is 0.25rem, which is 4px at the normal text size. Multiply by 4 to get pixels: p-4 is 16px, mt-10 is 40px, w-64 is 256px. The same numbers work for padding, margin, gap, width, height and position.' },
    { t: 'list', items: [
      'p- all sides, px- and py- for one axis, pt- pr- pb- pl- for one side',
      'm- works the same way. mx-auto centres a block that has a width',
      '-mt-4 is a negative margin, which pulls an element up',
      'gap- sets the space between children of a flex or grid parent',
      'space-y-4 puts vertical space between children without flex or grid',
    ]},
    { t: 'h', text: 'Inside, between, outside' },
    { t: 'p', text: 'A useful habit: padding for space inside a box, gap for space between siblings, and margin only when neither fits. Gap never leaves a stray space after the last item.' },
    { t: 'code', lang: 'html', code: `<section class="max-w-2xl mx-auto px-4 py-12">
  <h2 class="text-2xl font-bold">Your week</h2>
  <div class="mt-6 flex flex-col gap-4">
    <article class="p-4 border border-slate-200 rounded-lg">Monday</article>
    <article class="p-4 border border-slate-200 rounded-lg">Tuesday</article>
  </div>
</section>`, explain: [
      'max-w-2xl — never wider than 672px, but free to shrink on a phone',
      'mx-auto — equal margins left and right, so it sits in the middle',
      'px-4 — keeps the text off the edges of a small screen',
      'mt-6 — a gap between the heading and the list',
      'gap-4 — 16px between the two articles',
    ]},
    { t: 'h', text: 'Width and height' },
    { t: 'list', items: [
      'w-full is 100% of the parent, w-1/2 is half, w-fit hugs the content',
      'max-w-prose limits text to about 65 characters a line, which is comfortable to read',
      'size-10 sets width and height together. Use it for icons and avatars',
      'min-h-dvh is at least the full visible height, even while a phone browser bar slides away',
      'min-w-0 lets a flex child shrink below the width of its content',
    ]},
    { t: 'p', text: 'Be careful with fixed heights such as h-40 on anything that holds text. When someone makes their text bigger, it spills out. Use padding, or a minimum height.' },
    { t: 'tip', text: 'Put more space around a group than inside it. If items are gap-4 apart, give the section py-12. That is how the eye sees what belongs together.' },
  ],
  exercise: {
    task: 'Lay out this comment section. Limit the section to at most 700px wide and centre it, with padding on both sides. Stack the two comments with an even gap, give each one padding, and make the avatars 40px squares.',
    hint: 'On the section: max-w-2xl mx-auto px-4. On #list: flex flex-col gap-4. On the avatars: size-10.',
    file, mode,
    starter: `<section>
  <h2>Comments</h2>
  <div id="list">
    <article class="border">
      <div class="avatar rounded-full bg-sky-300"></div>
      <p>Lovely work, Ada!</p>
    </article>
    <article class="border">
      <div class="avatar rounded-full bg-amber-300"></div>
      <p>How did you do the gap?</p>
    </article>
  </div>
</section>`,
    tests: checks('spacing-sizing', [
      ['the section is limited and centred on a wide screen', `sim({ w: 1400 }, () => { const s = box('section'), b = box('body'); return s.width <= 700 && Math.abs((s.left - b.left) - (b.right - s.right)) < 2 })`],
      ['the section still fits a phone, with side padding', `sim({ w: 360 }, () => box('section').width <= 360 && px('section', 'paddingLeft') >= 12 && px('section', 'paddingRight') >= 12)`],
      ['there is space between the comments', `(() => { const [a, b] = $$('article'); return box(b).top - box(a).bottom >= 8 })()`],
      ['each comment has padding', `$$('article').every(a => px(a, 'paddingTop') >= 8 && px(a, 'paddingLeft') >= 8)`],
      ['the avatars are 40px squares', `$$('.avatar').every(a => a.offsetWidth === 40 && a.offsetHeight === 40)`],
    ]),
    solution: `<section class="max-w-2xl mx-auto px-4 py-8">
  <h2 class="text-xl font-bold">Comments</h2>
  <div id="list" class="mt-4 flex flex-col gap-4">
    <article class="border p-4">
      <div class="avatar size-10 rounded-full bg-sky-300"></div>
      <p class="mt-2">Lovely work, Ada!</p>
    </article>
    <article class="border p-4">
      <div class="avatar size-10 rounded-full bg-amber-300"></div>
      <p class="mt-2">How did you do the gap?</p>
    </article>
  </div>
</section>`,
  },
}

export const typography = {
  id: 'typography',
  title: 'Typography that reads well',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Most of a web page is text, so text styles decide whether it looks finished. You need surprisingly few: two or three sizes, two weights, and enough space between the lines.' },
    { t: 'h', text: 'Size and line height come together' },
    { t: 'p', text: 'Each text size also sets a line height that suits it. Small text gets roomy lines and huge headings get tight ones. Add a slash to choose your own: text-lg/8 is large text with lines 32px apart.' },
    { t: 'code', lang: 'html', code: `<article class="max-w-prose">
  <p class="text-sm font-medium tracking-wide uppercase text-sky-700">Guide</p>
  <h1 class="mt-2 text-4xl font-bold tracking-tight text-balance">
    How to read a train timetable without missing your train
  </h1>
  <p class="mt-4 text-lg/8 text-slate-600 text-pretty">
    Start with the day at the top, not with the time.
  </p>
</article>`, explain: [
      'tracking-wide uppercase — small capitals need extra space between the letters',
      'tracking-tight — big headings look better with slightly less',
      'text-balance — makes the lines of a heading similar in length',
      'text-lg/8 — font size, then line height in spacing steps',
      'text-pretty — avoids a single lonely word on the last line',
    ]},
    { t: 'h', text: 'Weights and fonts' },
    { t: 'list', items: [
      'font-normal 400, font-medium 500, font-semibold 600, font-bold 700',
      'font-sans, font-serif and font-mono choose the family',
      'tabular-nums gives every digit the same width, so numbers in a column line up',
      'underline, decoration-sky-400 and underline-offset-4 style a link underline',
    ]},
    { t: 'h', text: 'Text that is too long' },
    { t: 'p', text: 'Real names and titles are longer than the ones in your design. Decide what happens before it happens.' },
    { t: 'code', lang: 'html', code: `<p class="truncate">One line, then three dots…</p>
<p class="line-clamp-3">At most three lines, then three dots…</p>
<p class="wrap-anywhere">a.very.long.address@example.com breaks instead of sticking out</p>` },
    { t: 'p', text: 'Truncating hides information. Use it for previews where the full text is one click away, not for an error message or a price. In a flex row, the box around the truncated text also needs min-w-0, otherwise it refuses to shrink and the dots never appear.' },
    { t: 'h', text: 'Colour carries rank too' },
    { t: 'p', text: 'You can show what matters by colour alone: text-slate-900 for the heading, text-slate-600 for supporting text. Do not go lighter than about 600 on white for normal text, because many people cannot read it.' },
    { t: 'tip', text: 'Keep body text at text-base (16px) or larger. On an iPhone, a form field with smaller text makes the page zoom in when you tap it.' },
  ],
  exercise: {
    task: 'Make this article preview readable. The title is at least 24px, bold, with balanced lines. The summary is a softer grey than the title, still readable, and cut off after two lines. Limit the article to a comfortable reading width.',
    hint: 'max-w-prose on the article, text-2xl font-bold text-balance on the h2, line-clamp-2 text-slate-600 on the p.',
    file, mode,
    starter: `<article>
  <h2>Seven small habits that make your code easier to read</h2>
  <p>Good code is read far more often than it is written. These habits take a few seconds each, and your team will thank you for every one of them. The first is to name things after what they mean, not after what they are made of. The second is to delete code that nobody calls. The third is to keep functions short enough to see at once.</p>
</article>`,
    tests: checks('typography', [
      ['the title is bold and at least 24px', `px('h2', 'fontSize') >= 24 && px('h2', 'fontWeight') >= 600`],
      ['the title has balanced lines', `css('h2', 'textWrap').includes('balance') || css('h2', 'textWrapStyle') === 'balance'`],
      ['the summary stops after two lines', `sim({ w: 420 }, () => { const p = $('p'); return p.offsetHeight <= 2.2 * px(p, 'lineHeight') && p.scrollHeight > p.offsetHeight + 4 })`],
      ['the summary is softer than the title but still readable', `contrast('p') < contrast('h2') && contrast('p') >= 4.5`],
      ['the article is at most 750px wide on a big screen', `sim({ w: 1600 }, () => box('article').width <= 750)`],
    ]),
    solution: `<article class="max-w-prose">
  <h2 class="text-2xl font-bold tracking-tight text-balance text-slate-900">Seven small habits that make your code easier to read</h2>
  <p class="mt-2 line-clamp-2 text-slate-600">Good code is read far more often than it is written. These habits take a few seconds each, and your team will thank you for every one of them. The first is to name things after what they mean, not after what they are made of. The second is to delete code that nobody calls. The third is to keep functions short enough to see at once.</p>
</article>`,
  },
}

export const colorEffects = {
  id: 'color-effects',
  title: 'Colour, borders, shadows & gradients',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Tailwind comes with more than twenty colour families, each in eleven shades. You will not use them all. A calm interface needs one grey family, one brand colour, and red and green for bad and good news.' },
    { t: 'h', text: 'What each shade is for' },
    { t: 'list', items: [
      '50 and 100: soft backgrounds for badges, hovered rows and quiet panels',
      '200 and 300: borders and dividers',
      '400 and 500: icons and decoration. Usually too light for text on white',
      '600 and 700: buttons, links and body text',
      '800 to 950: headings, and backgrounds in dark mode',
    ]},
    { t: 'p', text: 'There are several greys. slate leans blue, stone leans warm, and neutral has no tint. Pick one and use it everywhere.' },
    { t: 'h', text: 'See-through colours' },
    { t: 'p', text: 'Add a slash and a percentage to any colour. bg-black/50 is half see-through black, border-white/10 is a faint line on a dark panel. This is different from opacity-50, which fades the whole element including its text.' },
    { t: 'h', text: 'Borders, rings and shadows' },
    { t: 'code', lang: 'html', code: `<div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
  A border takes up space.
</div>

<div class="rounded-xl bg-white p-6 ring-2 ring-sky-500">
  A ring is drawn around the box, so nothing moves.
</div>`, explain: [
      'border border-slate-200 — width first, then colour. Without a colour it uses the text colour',
      'shadow-sm — from shadow-2xs up to shadow-2xl',
      'ring-2 ring-sky-500 — good for "selected", because the layout does not jump when it appears',
    ]},
    { t: 'p', text: 'Bigger shadows mean closer to the reader. Keep shadow-sm for cards on the page and shadow-xl for things that float, such as menus and dialogs. On dark backgrounds shadows are nearly invisible, so use a lighter panel colour or a faint border there.' },
    { t: 'h', text: 'Gradients' },
    { t: 'code', lang: 'html', code: `<div class="rounded-2xl bg-linear-to-r from-sky-600 to-indigo-700 p-8 text-white">
  Left to right, sky to indigo
</div>

<h1 class="bg-linear-to-r from-sky-600 to-indigo-700 bg-clip-text text-5xl font-extrabold text-transparent">
  Gradient text
</h1>`, explain: [
      'bg-linear-to-r — the direction: r is right, br is bottom right. Older code says bg-gradient-to-r',
      'from- and to- — the first and last colour. via- adds one in the middle',
      'bg-clip-text text-transparent — shows the background only through the letters',
    ]},
    { t: 'h', text: 'Check the contrast' },
    { t: 'p', text: 'Accessibility guidelines ask for a contrast of at least 4.5 to 1 for normal text and 3 to 1 for large text. On white, a 500 shade usually fails and a 700 shade usually passes. DevTools shows the number when you click the colour square next to a color property.' },
    { t: 'tip', text: 'Never let colour be the only signal. Pair the red border with a message and the green badge with the word "Paid", because some people cannot tell the two apart.' },
  ],
  exercise: {
    task: 'Style this plan. The banner gets a gradient background with readable text. The badge gets a soft tinted background with darker text of the same family. The panel gets a border in a light grey and a shadow.',
    hint: 'Banner: bg-linear-to-r from-indigo-700 to-sky-700 text-white. Badge: bg-emerald-100 text-emerald-800. Panel: border border-slate-200 shadow-sm.',
    file, mode,
    starter: `<div id="panel" class="rounded-xl overflow-hidden">
  <div id="banner" class="p-6 font-bold">Pro plan</div>
  <div class="p-6">
    <span id="badge" class="rounded-full px-3 py-1 text-sm">Active</span>
  </div>
</div>`,
    tests: checks('color-effects', [
      ['the banner has a gradient', `css('#banner', 'backgroundImage').includes('gradient')`],
      ['the banner text is readable on the gradient', `(() => { const t = lum(rgba(css('#banner', 'color')).slice(0, 3)); return ['--tw-gradient-from', '--tw-gradient-to'].every(v => { const b = lum(rgba(getComputedStyle($('#banner')).getPropertyValue(v)).slice(0, 3)); return (Math.max(t, b) + .05) / (Math.min(t, b) + .05) >= 4.5 }) })()`],
      ['the badge has a soft tinted background', `(() => { const [r, g, b, a] = rgba(css('#badge', 'backgroundColor')); return a > 0 && lum(backdrop($('#badge'))) > .6 && Math.max(r, g, b) - Math.min(r, g, b) > 5 })()`],
      ['the badge text is readable and not black', `contrast('#badge') >= 4.5 && (([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b) > 20)(rgba(css('#badge', 'color')))`],
      ['the panel has a light border and a shadow', `px('#panel', 'borderTopWidth') > 0 && lum(rgba(css('#panel', 'borderTopColor')).slice(0, 3)) > .4 && css('#panel', 'boxShadow') !== 'none'`],
    ]),
    solution: `<div id="panel" class="rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm">
  <div id="banner" class="p-6 font-bold bg-linear-to-r from-indigo-700 to-sky-700 text-white">Pro plan</div>
  <div class="p-6">
    <span id="badge" class="rounded-full px-3 py-1 text-sm font-medium bg-emerald-100 text-emerald-800">Active</span>
  </div>
</div>`,
  },
}

export const oneOffValues = {
  id: 'one-off-values',
  title: 'One-off values & class names that vanish',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Sometimes the scale does not have what you need: a map that must be 340px tall, or a brand colour used once. Square brackets let you write any value. This lesson also explains the most confusing Tailwind bug there is, where a class is in your HTML but does nothing.' },
    { t: 'h', text: 'Square brackets' },
    { t: 'code', lang: 'html', code: `<div class="h-[340px]">an exact height</div>
<div class="bg-[#1da1f2]">an exact colour</div>
<div class="grid grid-cols-[200px_1fr]">a fixed sidebar and a flexible column</div>
<div class="w-[calc(100%-2rem)]">a calculation</div>
<div class="[writing-mode:vertical-rl]">any CSS property at all</div>
<div class="bg-(--brand)">the value of a CSS variable</div>`, explain: [
      'h-[340px] — the utility you know, with your own value',
      'grid-cols-[200px_1fr] — an underscore stands for a space, because a class name cannot contain one',
      '[writing-mode:vertical-rl] — a whole CSS declaration, for properties Tailwind has no class for',
      'bg-(--brand) — round brackets are for variables. In older code you will see bg-[--brand]',
    ]},
    { t: 'p', text: 'Brackets are an escape hatch. If you type p-[17px], ask whether p-4 would do. If the same bracket value appears a third time, it belongs in your theme, which a later lesson covers.' },
    { t: 'h', text: 'How Tailwind finds your classes' },
    { t: 'p', text: 'Tailwind does not run your code. It reads your files as plain text, looks for anything that could be a class name, and makes CSS for those. So a class name has to appear in your code as one complete word.' },
    { t: 'code', lang: 'js', code: `const color = isError ? 'red' : 'green';

// ✗ The file never contains "text-red-600", so no CSS is made for it
element.className = \`text-\${color}-600\`;

// ✓ Both full names are in the file
element.className = isError ? 'text-red-600' : 'text-green-600';` },
    { t: 'p', text: 'The broken version is nasty because it sometimes works. If another file happens to use text-red-600, the CSS exists. Then someone deletes that file and your colour disappears.' },
    { t: 'h', text: 'Use a map from meaning to classes' },
    { t: 'code', lang: 'js', code: `const tones = {
  success: 'bg-green-100 text-green-800',
  warning: 'bg-amber-100 text-amber-800',
  danger: 'bg-red-100 text-red-800',
};

badge.className = tones[status];` },
    { t: 'h', text: 'Values that are only known later' },
    { t: 'p', text: 'A progress bar can be at any percentage, so you cannot list every class. Set a CSS variable or a normal style from your code, and let the class read it.' },
    { t: 'code', lang: 'html', code: `<div class="h-2 w-(--progress) rounded-full bg-sky-600" style="--progress: 64%"></div>` },
    { t: 'h', text: 'Classes that live somewhere else' },
    { t: 'code', file: 'src/style.css', code: `@import "tailwindcss";

/* also read a package that Tailwind skips, because it ignores node_modules */
@source "../node_modules/@acme/ui";

/* always create these, for example when names come from a database */
@source inline("bg-red-100 bg-green-100");` },
    { t: 'tip', text: 'If a class does nothing, search your project for its complete name. If the search finds nothing, neither did Tailwind.' },
  ],
  exercise: {
    task: 'Write badgeClass(status). It returns a complete class list for "paid" (greens), "late" (reds) and "draft" (greys), and the draft classes for anything it does not know. Do not build class names out of pieces. The starting code seems to work here, because the browser version of Tailwind reads the finished page. In a built project those badges would have no colour.',
    hint: 'Make an object with three full strings, then return tones[status] ?? tones.draft.',
    file: 'main.js', mode,
    html: `<span data-status="paid" class="badge">Paid</span>
<span data-status="late" class="badge">Late</span>
<span data-status="draft" class="badge">Draft</span>`,
    starter: `function badgeClass(status) {
  // This looks clever, but Tailwind never sees a full class name
  const color = { paid: 'green', late: 'red' }[status];
  return \`bg-\${color}-100 text-\${color}-800\`;
}

for (const badge of document.querySelectorAll('.badge')) {
  badge.className = 'badge ' + badgeClass(badge.dataset.status);
}`,
    tests: checks('one-off-values', [
      ['paid returns green classes and late returns red ones', `/\\bbg-(green|emerald|lime)-\\d+/.test(badgeClass('paid')) && /\\bbg-(red|rose)-\\d+/.test(badgeClass('late'))`],
      ['draft and unknown words return the grey classes', `/\\bbg-(gray|slate|zinc|neutral|stone)-\\d+/.test(badgeClass('draft')) && badgeClass('something else') === badgeClass('draft')`],
      ['no class name is built from pieces', `!badgeClass.toString().includes('\${')`],
      ['every badge has a background and readable text', `$$('.badge').every(b => rgba(css(b, 'backgroundColor'))[3] > 0 && contrast(b) >= 4.5)`],
    ]),
    solution: `const tones = {
  paid: 'bg-green-100 text-green-800',
  late: 'bg-red-100 text-red-800',
  draft: 'bg-slate-100 text-slate-800',
};

function badgeClass(status) {
  return tones[status] ?? tones.draft;
}

for (const badge of document.querySelectorAll('.badge')) {
  badge.className = 'badge ' + badgeClass(badge.dataset.status);
}`,
  },
}
