// Tailwind lessons: debugging, tooling, upgrading from v3, long text.
import { checks } from './check.js'

const file = 'index.html'
const mode = 'tailwind'

export const debugging = {
  id: 'debugging-tw',
  title: 'When a class does nothing',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'You add a class, save, and nothing changes. There are only a handful of causes. Check them in this order and you will find the problem in a minute instead of an hour.' },
    { t: 'h', text: 'First question: does the CSS exist?' },
    { t: 'p', text: 'Right-click the element, choose Inspect, and look for your class in the Styles panel. That one look splits the problem in half.' },
    { t: 'h', text: 'The class is not in the list' },
    { t: 'list', items: [
      'A typo: text-grey-500 instead of text-gray-500, or items-centre instead of items-center',
      'A name built from pieces, such as `text-${color}-500`. Tailwind never saw the full word',
      'The file is not being read, because it is in node_modules or listed in .gitignore. Add @source',
      'A token with the wrong first word: --brand-color makes no classes, --color-brand does',
      'React: you wrote class instead of className',
    ]},
    { t: 'h', text: 'The class is there but crossed out' },
    { t: 'p', text: 'Another rule won. DevTools shows the winner above it.' },
    { t: 'list', items: [
      'Two utilities for the same property, such as p-4 and p-8. Remove one, or use tailwind-merge in components',
      'Old CSS that is in no layer. It beats every Tailwind class. Import it with layer(components)',
      'A variant such as md: that applies right now',
      'An inline style attribute, which always beats a class',
    ]},
    { t: 'p', text: 'You can force a class to win with an exclamation mark at the end: p-8!. It is useful for a quick test, and to beat a third-party widget. If you need it in your own code, something above in this list is the real problem.' },
    { t: 'h', text: 'The class applies but looks wrong' },
    { t: 'list', items: [
      'justify-between without flex or grid on the same element',
      'z-10 on an element with no position, outside flex and grid',
      'h-full while the parent has no height of its own',
      'truncate on text inside a flex child that has no min-w-0',
      'w-1/2 or translate-x-1 on a span. Make it inline-block first',
      'sticky inside a parent with overflow-hidden',
    ]},
    { t: 'p', text: 'You have probably noticed that these are CSS problems, not Tailwind problems. That is why knowing CSS still matters.' },
    { t: 'tip', text: 'Paste the class list into play.tailwindcss.com. If it works there, the problem is your setup. If it does not, the problem is the classes.' },
  ],
  exercise: {
    task: 'Six things are wrong here. The title should be centred and grey, the row should spread its two parts apart, the long file name should end in three dots, and the button should have 32px of side padding from one class. The badge is red in this preview, but in a built project it would not be: write its class name in full.',
    hint: 'Look for two typos, a missing flex, a missing min-w-0 on the div around the name, and two classes that fight. In the script, the class name is built from pieces.',
    file, mode,
    starter: `<h1 id="title" class="text-centre text-xl text-grey-600">My files</h1>

<div id="row" class="mt-4 w-72 items-center justify-between gap-4 border p-3">
  <div>
    <p id="name" class="truncate">holiday-photos-from-brighton-october-final-v2.zip</p>
  </div>
  <span id="badge" class="shrink-0 rounded px-2 text-white">New</span>
</div>

<button id="button" class="mt-4 rounded bg-slate-900 px-8 px-3 py-2 text-white">Upload</button>

<script>
  const color = 'red';
  document.querySelector('#badge').classList.add(\`bg-\${color}-700\`);
</script>`,
    tests: checks('debugging-tw', [
      ['the title is centred', `css('#title', 'textAlign') === 'center'`],
      ['the title is grey, not black', `(() => { const l = lum(rgba(css('#title', 'color')).slice(0, 3)); return l > .03 && l < .5 })()`],
      ['the name is on the left and the badge on the right', `css('#row', 'display') === 'flex' && Math.abs(box('#row').right - box('#badge').right) < 20 && Math.abs(box('#badge').top + box('#badge').bottom - box('#name').top - box('#name').bottom) < 10`],
      ['the long name ends in three dots inside the row', `css('#name', 'textOverflow') === 'ellipsis' && $('#name').scrollWidth > $('#name').clientWidth && box('#badge').right <= box('#row').right`],
      ['the badge is red, with its class name written in full', `![...document.scripts].some(s => !s.textContent.includes('__sandbox') && s.textContent.includes('\${')) && (() => { const [r, g, b, a] = rgba(css('#badge', 'backgroundColor')); return a === 1 && r > g + 60 && r > b + 60 })()`],
      ['the button has 32px on both sides, from one class', `px('#button', 'paddingLeft') === 32 && px('#button', 'paddingRight') === 32 && !$('#button').classList.contains('px-3') && !$('#button').className.includes('!')`],
    ]),
    solution: `<h1 id="title" class="text-center text-xl text-gray-600">My files</h1>

<div id="row" class="mt-4 flex w-72 items-center justify-between gap-4 border p-3">
  <div class="min-w-0">
    <p id="name" class="truncate">holiday-photos-from-brighton-october-final-v2.zip</p>
  </div>
  <span id="badge" class="shrink-0 rounded px-2 text-white">New</span>
</div>

<button id="button" class="mt-4 rounded bg-slate-900 px-8 py-2 text-white">Upload</button>

<script>
  document.querySelector('#badge').classList.add('bg-red-700');
</script>`,
  },
}

export const tooling = {
  id: 'tooling-tw',
  title: 'Editor, class order & production builds',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Good tools take away the annoying parts of Tailwind: remembering names, arguing about the order of classes, and worrying about file size. Setting them up takes ten minutes per project.' },
    { t: 'h', text: 'The editor' },
    { t: 'code', file: '.vscode/settings.json', code: `{
  "files.associations": { "*.css": "tailwindcss" },
  "editor.quickSuggestions": { "strings": "on" },
  "tailwindCSS.classFunctions": ["cva", "cn", "clsx"]
}`, explain: [
      'files.associations — VS Code stops underlining @theme and @apply as mistakes',
      'quickSuggestions — suggestions appear while you type inside quotes',
      'classFunctions — suggestions also work inside your own helpers',
    ]},
    { t: 'p', text: 'The extension also warns you when two classes on one element conflict, which catches a whole group of bugs before you save.' },
    { t: 'h', text: 'One order for everybody' },
    { t: 'code', lang: 'bash', code: `npm install -D prettier prettier-plugin-tailwindcss` },
    { t: 'code', file: '.prettierrc.json', code: `{
  "plugins": ["prettier-plugin-tailwindcss"],
  "tailwindStylesheet": "./src/style.css",
  "tailwindFunctions": ["cva", "cn", "clsx"]
}` },
    { t: 'code', lang: 'html', code: `<!-- before -->
<button class="text-white hover:bg-sky-800 px-4 md:px-6 bg-sky-700 rounded-lg flex">

<!-- after npx prettier --write . -->
<button class="flex rounded-lg bg-sky-700 px-4 text-white hover:bg-sky-800 md:px-6">` },
    { t: 'p', text: 'The order follows the generated CSS: base styles first, variants after them. It changes nothing on the page. But every file reads the same way, and pull requests only show real changes. tailwindStylesheet tells the plugin where your own tokens are.' },
    { t: 'h', text: 'The production build' },
    { t: 'p', text: 'npm run build writes only the classes you use, and compresses them. The final project of this track needs about 4 KB of CSS after compression, and larger sites often stay under 20 KB. It hardly grows with new pages, because they reuse the same classes. You do not have to set up anything.' },
    { t: 'p', text: 'If the CSS is unexpectedly large, look for a wide @source inline list, or a folder of generated files that Tailwind reads by accident. @source not "./generated" leaves a folder out.' },
    { t: 'h', text: 'Without Vite' },
    { t: 'code', lang: 'bash', code: `# plain HTML files, or a site in PHP, Python or Ruby
npm install tailwindcss @tailwindcss/cli
npx @tailwindcss/cli -i ./input.css -o ./output.css --watch

# for the live site
npx @tailwindcss/cli -i ./input.css -o ./output.css --minify` },
    { t: 'p', text: 'Next.js and other tools that use PostCSS need @tailwindcss/postcss instead. The CSS file stays the same everywhere.' },
    { t: 'h', text: 'Which browsers?' },
    { t: 'p', text: 'Tailwind v4 is made for Safari 16.4, Chrome 111 and Firefox 128 or newer. If your visitors use older ones, stay on v3.4. Ask before you start a project for a bank or a hospital.' },
    { t: 'tip', text: 'Never put the browser script from the first lesson on a live site. It downloads the whole compiler to every visitor and builds the CSS on their phone.' },
  ],
  exercise: {
    task: 'Set up a small project with Vite and Tailwind: install the Prettier plugin, add the VS Code settings, write one page with at least ten elements, and run the formatter. Then run npm run build and write down the size of the CSS file after gzip.',
    hint: 'The build prints the size of every file. Run npx prettier --write . and look at git diff to see how it sorted your classes.',
    solution: `npm create vite@latest class-order -- --template vanilla
cd class-order
npm install tailwindcss @tailwindcss/vite
npm install -D prettier prettier-plugin-tailwindcss
git init && git add . && git commit -m "Start from the Vite template"

# add vite.config.js, src/style.css, .prettierrc.json and .vscode/settings.json
# as shown in the lessons, then build your page

npx prettier --write .
git diff
npm run build
# dist/assets/index-….css    9 kB │ gzip: 3 kB   ← yours will differ`,
  },
}

export const upgradeV4 = {
  id: 'upgrade-v4',
  title: 'Reading v3 code & upgrading to v4',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Version 4 came out in January 2025. Many projects, tutorials, Stack Overflow answers and AI tools still use version 3. At work you will meet both, so learn to see at once which one you are looking at.' },
    { t: 'h', text: 'Signs of version 3' },
    { t: 'code', lang: 'css', code: `/* v3: three lines in the CSS file, and a tailwind.config.js next to it */
@tailwind base;
@tailwind components;
@tailwind utilities;

/* v4: one line, and the settings live in the CSS */
@import "tailwindcss";
@theme { --color-brand: #6d28d9; }` },
    { t: 'h', text: 'Names that moved' },
    { t: 'p', text: 'Some sizes shifted by one step, which is easy to miss: the class still exists, but it looks slightly different.' },
    { t: 'list', items: [
      'shadow-sm is now shadow-xs, and shadow is now shadow-sm',
      'rounded-sm is now rounded-xs, and rounded is now rounded-sm',
      'blur-sm is now blur-xs, and blur is now blur-sm',
      'ring was 3px and is now 1px. Use ring-3 for the old look',
      'outline-none is now outline-hidden. The new outline-none really removes the outline',
      'bg-gradient-to-r is now bg-linear-to-r',
      'flex-shrink-0 is now shrink-0, and flex-grow is now grow',
      'bg-black bg-opacity-50 is now bg-black/50',
      'bg-[--brand] is now bg-(--brand), and !p-4 is now p-4!',
    ]},
    { t: 'h', text: 'Defaults that changed' },
    { t: 'list', items: [
      'A border without a colour used to be light grey. It now has the colour of the text',
      'Buttons show the normal arrow, not the hand. Add cursor-pointer if you want it',
      'hover: only applies on devices that can hover, so a tap on a phone no longer triggers it',
      'Stacked variants are read from left to right: first:*:pt-0 becomes *:first:pt-0',
    ]},
    { t: 'h', text: 'Let the tool do it' },
    { t: 'code', lang: 'bash', code: `git switch -c tailwind-v4      # start from a clean branch
npx @tailwindcss/upgrade       # needs Node 20 or newer
git diff                       # read what it did` },
    { t: 'p', text: 'It updates the packages, moves tailwind.config.js into @theme, and renames classes in your files. It cannot fix names built from pieces, some opacity classes, or a plugin without a v4 version. Compare your most important pages before and after, in light and dark mode and at phone size.' },
    { t: 'p', text: 'You do not have to upgrade a site that works. Do it when you need something new, or together with other work on the design.' },
    { t: 'tip', text: 'When you ask an AI tool for help, write "Tailwind v4, configured in CSS with @theme". Otherwise you often get v3 answers with a config file that v4 does not read.' },
  ],
  exercise: {
    task: 'Upgrade this v3 card to v4 by hand, so that it looks the way it did before. That means: a 1px light grey border, corners of 4px, a small shadow, a gradient banner, a half see-through black label, an icon that does not shrink, and a 3px ring on the button when focused.',
    hint: 'rounded to rounded-sm, shadow to shadow-sm, border to border border-gray-200, bg-gradient-to-r to bg-linear-to-r, bg-black bg-opacity-50 to bg-black/50, flex-shrink-0 to shrink-0, focus:ring to focus:ring-3.',
    file, mode,
    starter: `<article id="card" class="w-72 border rounded shadow p-4">
  <div id="banner" class="flex bg-gradient-to-r from-sky-500 to-indigo-600 p-4">
    <span id="label" class="bg-black bg-opacity-50 px-2 text-white">New</span>
    <span id="icon" class="flex-shrink-0 ml-2">★</span>
  </div>
  <button id="button" class="mt-4 bg-gray-200 px-4 py-2 focus:outline-none focus:ring focus:ring-blue-500">Open</button>
</article>`,
    tests: checks('upgrade-v4', [
      ['the border is 1px and light grey again', `px('#card', 'borderTopWidth') === 1 && lum(rgba(css('#card', 'borderTopColor')).slice(0, 3)) > .5`],
      ['the corners are 4px and there is a small shadow, by their v4 names', `px('#card', 'borderTopLeftRadius') === 4 && $('#card').classList.contains('rounded-sm') && $('#card').classList.contains('shadow-sm')`],
      ['the banner uses the v4 gradient name', `css('#banner', 'backgroundImage').includes('gradient') && !$('#banner').className.includes('bg-gradient')`],
      ['the label is half see-through black', `(() => { const [r, g, b, a] = rgba(css('#label', 'backgroundColor')); return r + g + b < 10 && Math.abs(a - .5) < .02 })()`],
      ['the icon does not shrink, by its v4 name', `css('#icon', 'flexShrink') === '0' && $('#icon').classList.contains('shrink-0')`],
      ['focus shows a 3px ring, and high contrast mode keeps an outline', `sim({ focus: '#button' }, () => /0px 0px 0px 3px/.test(css('#button', 'boxShadow'))) && /outline-hidden/.test($('#button').className)`],
    ]),
    solution: `<article id="card" class="w-72 border border-gray-200 rounded-sm shadow-sm p-4">
  <div id="banner" class="flex bg-linear-to-r from-sky-500 to-indigo-600 p-4">
    <span id="label" class="bg-black/50 px-2 text-white">New</span>
    <span id="icon" class="shrink-0 ml-2">★</span>
  </div>
  <button id="button" class="mt-4 bg-gray-200 px-4 py-2 focus:outline-hidden focus:ring-3 focus:ring-blue-500">Open</button>
</article>`,
  },
}

export const longText = {
  id: 'long-text',
  title: 'Blog posts & HTML you do not control',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'A blog post from Markdown or a CMS arrives as finished HTML: headings, lists, links, quotes. You cannot put classes on those elements, and Preflight has removed their default look. So you style them from the outside.' },
    { t: 'h', text: 'The typography plugin' },
    { t: 'code', lang: 'bash', code: `npm install @tailwindcss/typography` },
    { t: 'code', file: 'src/style.css', code: `@import "tailwindcss";
@plugin "@tailwindcss/typography";` },
    { t: 'code', lang: 'html', code: `<article class="prose lg:prose-lg dark:prose-invert prose-a:text-sky-700 prose-headings:font-display">
  <!-- the HTML from your CMS -->
</article>`, explain: [
      'prose — good sizes, spacing and list styles for everything inside, and a comfortable line length',
      'lg:prose-lg — a larger version on large screens',
      'dark:prose-invert — light text for dark mode',
      'prose-a: and prose-headings: — change one kind of element',
    ]},
    { t: 'p', text: 'Put not-prose on an element inside, for example a pricing card in the middle of an article, and it keeps its own style. Add max-w-none if you want the text to fill its column.' },
    { t: 'h', text: 'By hand, for something small' },
    { t: 'p', text: 'For a comment or a product description a plugin is too much. Arbitrary variants reach the elements inside: square brackets with a selector, where & is the element itself.' },
    { t: 'code', lang: 'html', code: `<div class="space-y-4 [&_a]:text-sky-700 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6 [&_h2]:text-xl [&_h2]:font-bold">
  …
</div>`, explain: [
      '[&_a]:underline — every link anywhere inside. The underscore is a space',
      '[&_ul]:list-disc [&_ul]:pl-6 — brings the bullets back',
      '[&>p]:mt-4 — not used here: only the paragraphs directly inside',
    ]},
    { t: 'p', text: 'If this list gets longer than one line, move it into your CSS under @layer components with a normal class name. This is one of the cases where a class is the better tool.' },
    { t: 'h', text: 'Two safety notes' },
    { t: 'list', items: [
      'HTML from other people can contain scripts. Clean it on the server or with a library such as DOMPurify before you show it',
      'People paste long links and wide tables. Add wrap-anywhere for the text, and let tables scroll with [&_table]:block [&_table]:overflow-x-auto',
    ]},
    { t: 'tip', text: 'Keep a test article with every element in it: all headings, nested lists, a table, a quote, code and a very long word. Look at it after every change.' },
  ],
  exercise: {
    task: 'Style this article without touching the elements inside it. Add classes to the article tag only: links are underlined and coloured, the list has bullets with room for them, h2 is bold and at least 20px, there is space between all parts, and the long address does not stick out.',
    hint: 'space-y-4 [&_a]:underline [&_a]:text-sky-700 [&_ul]:list-disc [&_ul]:pl-6 [&_h2]:text-xl [&_h2]:font-bold wrap-anywhere',
    file, mode,
    starter: `<article class="w-72"><h2>How to plant garlic</h2><p>Read <a href="#">the full guide</a> first.</p><ul><li>Choose a sunny spot</li><li>Plant in October</li></ul><p>https://example.com/a-very-long-address-that-does-not-fit-in-a-narrow-column</p></article>`,
    tests: checks('long-text', [
      ['only the article has classes', `$$('article *').every(e => !e.className && !e.getAttribute('style')) && $$('article h2, article p, article ul, article a').length === 5`],
      ['links are underlined and coloured', `css('a', 'textDecorationLine').includes('underline') && css('a', 'color') !== css('p', 'color')`],
      ['the list has bullets, and room for them', `css('ul', 'listStyleType') === 'disc' && px('ul', 'paddingLeft') + px('li', 'marginLeft') + px('ul', 'marginLeft') >= 16`],
      ['the h2 is bold and at least 20px', `px('h2', 'fontSize') >= 20 && px('h2', 'fontWeight') >= 600`],
      ['there is space between all parts', `(() => { const c = [...$('article').children].map(box); return c.slice(1).every((b, i) => b.top - c[i].bottom >= 8) })()`],
      ['the long address stays inside', `$('article').scrollWidth <= $('article').clientWidth`],
    ]),
    solution: `<article class="w-72 space-y-4 wrap-anywhere [&_a]:text-sky-700 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6 [&_h2]:text-xl [&_h2]:font-bold"><h2>How to plant garlic</h2><p>Read <a href="#">the full guide</a> first.</p><ul><li>Choose a sunny spot</li><li>Plant in October</li></ul><p>https://example.com/a-very-long-address-that-does-not-fit-in-a-narrow-column</p></article>`,
  },
}
