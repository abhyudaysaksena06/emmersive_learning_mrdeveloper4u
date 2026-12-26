// Tailwind lessons: themes, dark switch, custom utilities, variants, React components, shadcn/ui.
import { checks } from './check.js'

const mode = 'tailwind'

export const designSystem = {
  id: 'design-system',
  title: 'Your own theme with @theme',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Every Tailwind site looks a bit alike until you add your own colours, fonts and shapes. In Tailwind v4 you do that in your CSS file, inside @theme. Each value you add there is called a token, and Tailwind makes the matching classes for you.' },
    { t: 'code', file: 'src/style.css', code: `@import "tailwindcss";

@theme {
  --color-brand: #6d28d9;
  --color-brand-soft: #ede9fe;
  --font-display: "Space Grotesk", sans-serif;
  --radius-card: 1.25rem;
  --shadow-card: 0 8px 30px rgb(0 0 0 / 0.08);
  --breakpoint-3xl: 120rem;
}`, explain: [
      '--color-brand — makes bg-brand, text-brand, border-brand, ring-brand, bg-brand/20 and so on',
      '--font-display — makes font-display',
      '--radius-card — makes rounded-card',
      '--shadow-card — makes shadow-card',
      '--breakpoint-3xl — makes the prefix 3xl:',
    ]},
    { t: 'p', text: 'The first word decides what you get. --color-brand makes colour classes, but --brand-color is just an ordinary variable and makes nothing. When a new class does not work, check that name first.' },
    { t: 'h', text: 'Names that last' },
    { t: 'p', text: 'Name tokens after their job, not their look. If you call it --color-purple and the company turns green next year, every file is lying. --color-brand survives.' },
    { t: 'h', text: 'Change or remove the defaults' },
    { t: 'code', file: 'src/style.css', code: `@theme {
  --font-sans: "Inter", system-ui, sans-serif; /* replaces the default font */
  --color-*: initial;                           /* removes every default colour */
  --color-white: #fff;
  --color-ink: #1c1917;
  --color-brand: #6d28d9;
}` },
    { t: 'p', text: 'Removing the default colours sounds strict, but teams do it on purpose. If only your own colours exist, nobody can add a slightly different blue by accident.' },
    { t: 'h', text: 'Use a token anywhere' },
    { t: 'p', text: 'Every token is also a CSS variable. In your own CSS you write var(--color-brand), and in JavaScript you can read it from the page. Spacing is a token too: change --spacing and every p-4 and gap-6 on the site changes with it.' },
    { t: 'h', text: 'Fonts' },
    { t: 'p', text: '--font-display only names the font. You still have to load it, for example with npm install @fontsource-variable/space-grotesk and one import. Two font families are enough for almost any site.' },
    { t: 'tip', text: 'Start with one brand colour, one font and one corner radius. Add a token when you have used the same special value three times, not before.' },
  ],
  exercise: {
    task: 'Add three tokens to the theme so that the classes in the page start to work: a brand colour that white text is readable on, a card radius of 20px, and a display font. Do not change the HTML classes.',
    hint: 'Inside @theme: --color-brand: #6d28d9; --radius-card: 1.25rem; --font-display: Georgia, serif;',
    file: 'index.html', mode,
    starter: `<style type="text/tailwindcss">
  @theme {
    /* your tokens go here */
  }
</style>

<article class="rounded-card bg-brand p-8 text-white">
  <h2 class="font-display text-3xl">Autumn sale</h2>
  <button class="mt-4 rounded-full bg-white px-5 py-2 text-brand">Shop now</button>
</article>`,
    tests: checks('design-system', [
      ['bg-brand and text-brand work', `rgba(css('article', 'backgroundColor'))[3] === 1 && css('button', 'color') === css('article', 'backgroundColor')`],
      ['white text is readable on the brand colour', `contrast('h2') >= 4.5`],
      ['rounded-card is 20px', `px('article', 'borderTopLeftRadius') === 20`],
      ['font-display changes the heading font', `css('h2', 'fontFamily') !== css('button', 'fontFamily')`],
    ]),
    solution: `<style type="text/tailwindcss">
  @theme {
    --color-brand: #6d28d9;
    --radius-card: 1.25rem;
    --font-display: Georgia, serif;
  }
</style>

<article class="rounded-card bg-brand p-8 text-white">
  <h2 class="font-display text-3xl">Autumn sale</h2>
  <button class="mt-4 rounded-full bg-white px-5 py-2 text-brand">Shop now</button>
</article>`,
  },
}

export const themeSwitch = {
  id: 'theme-switch',
  title: 'A dark mode switch & semantic colours',
  minutes: 22,
  blocks: [
    { t: 'p', text: 'So far dark: follows the computer. Many people want to choose for themselves. In this lesson you add a switch, and you also get rid of writing every colour twice.' },
    { t: 'h', text: 'Step 1: let the page decide' },
    { t: 'code', file: 'src/style.css', code: `@import "tailwindcss";
@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));` },
    { t: 'p', text: 'Now dark: applies when the element, or anything around it, has data-theme="dark". Your script sets that on the html element.' },
    { t: 'h', text: 'Step 2: colours named after their job' },
    { t: 'p', text: 'bg-white dark:bg-slate-900 on every card gets tiring, and sooner or later you miss one. Define what "surface" means in each theme once, and use bg-surface everywhere.' },
    { t: 'code', file: 'src/style.css', code: `:root {
  color-scheme: light;
  --surface: var(--color-white);
  --ink: var(--color-slate-900);
  --muted: var(--color-slate-600);
}

[data-theme=dark] {
  color-scheme: dark;
  --surface: var(--color-slate-900);
  --ink: var(--color-slate-100);
  --muted: var(--color-slate-400);
}

@theme inline {
  --color-surface: var(--surface);
  --color-ink: var(--ink);
  --color-muted: var(--muted);
}`, explain: [
      ':root — the light values, used unless something else is set',
      '[data-theme=dark] — the same names with dark values',
      'color-scheme — tells the browser to darken its own parts too, such as scrollbars and date pickers',
      '@theme inline — makes bg-surface use var(--surface) directly, so it changes wherever the theme changes. Without inline, a dark section inside a light page would keep the light colours',
    ]},
    { t: 'code', lang: 'html', code: `<article class="bg-surface text-ink">
  <p class="text-muted">No dark: anywhere, and it works in both themes.</p>
</article>` },
    { t: 'h', text: 'Step 3: the switch' },
    { t: 'code', lang: 'js', code: `button.addEventListener('click', () => {
  const root = document.documentElement;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  localStorage.setItem('theme', next);
  button.setAttribute('aria-pressed', String(next === 'dark'));
});` },
    { t: 'h', text: 'Step 4: no white flash' },
    { t: 'p', text: 'If your main script sets the theme, the page is painted white first and then turns dark. Put a tiny script in the head, before the CSS, so that it runs before anything is drawn.' },
    { t: 'code', file: 'index.html', code: `<script>
  const saved = localStorage.getItem('theme');
  const systemDark = matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = saved ?? (systemDark ? 'dark' : 'light');
</script>` },
    { t: 'p', text: 'It uses the saved choice first, and the computer setting when there is none. localStorage does not work in the exercise below, so leave the saving out there.' },
    { t: 'tip', text: 'Check both themes every time you add a colour. A theme that nobody looks at breaks within a month.' },
  ],
  exercise: {
    task: 'Make the switch work. Define dark values for --surface, --ink and --muted under [data-theme=dark]. Then write the click handler, so that the button changes data-theme on the html element between light and dark and keeps aria-pressed correct.',
    hint: 'In the dark block: --surface: var(--color-slate-900), --ink: var(--color-slate-100), --muted: var(--color-slate-400). In the script: root.dataset.theme = next.',
    file: 'index.html', mode,
    starter: `<style type="text/tailwindcss">
  :root {
    --surface: var(--color-white);
    --ink: var(--color-slate-900);
    --muted: var(--color-slate-600);
  }
  [data-theme=dark] {
    /* the dark values */
  }
  @theme inline {
    --color-surface: var(--surface);
    --color-ink: var(--ink);
    --color-muted: var(--muted);
  }
</style>

<article class="rounded-xl bg-surface p-6 text-ink">
  <h2 class="text-xl font-bold">Settings</h2>
  <p class="text-muted">Choose how the page looks.</p>
  <button id="toggle" type="button" aria-pressed="false" class="mt-4 rounded-lg border px-4 py-2">Dark mode</button>
</article>

<script>
  const root = document.documentElement;
  root.dataset.theme = 'light';
  const button = document.querySelector('#toggle');
  // switch the theme when the button is clicked
</script>`,
    tests: checks('theme-switch', [
      ['one click turns the page dark', `sim({}, () => { const r = document.documentElement; r.dataset.theme = 'light'; $('#toggle').setAttribute('aria-pressed', 'false'); $('#toggle').click(); return r.dataset.theme === 'dark' && lum(backdrop($('article'))) < .1 })`],
      ['both texts are readable in the dark', `sim({}, () => { document.documentElement.dataset.theme = 'dark'; return lum(backdrop($('article'))) < .1 && contrast('h2') >= 4.5 && contrast('p') >= 4.5 })`],
      ['aria-pressed says whether dark mode is on', `(() => { const r = document.documentElement, b = $('#toggle'); return [1, 2].every(() => { b.click(); return b.getAttribute('aria-pressed') === String(r.dataset.theme === 'dark') }) })()`],
      ['a second click goes back to light', `sim({}, () => { const r = document.documentElement; if (r.dataset.theme !== 'light') $('#toggle').click(); $('#toggle').click(); const dark = r.dataset.theme; $('#toggle').click(); return dark === 'dark' && r.dataset.theme === 'light' && lum(backdrop($('article'))) > .8 })`],
      ['the HTML does not repeat colours with dark:', `!classes().some(c => c.startsWith('dark:'))`],
    ]),
    solution: `<style type="text/tailwindcss">
  :root {
    --surface: var(--color-white);
    --ink: var(--color-slate-900);
    --muted: var(--color-slate-600);
  }
  [data-theme=dark] {
    color-scheme: dark;
    --surface: var(--color-slate-900);
    --ink: var(--color-slate-100);
    --muted: var(--color-slate-400);
  }
  @theme inline {
    --color-surface: var(--surface);
    --color-ink: var(--ink);
    --color-muted: var(--muted);
  }
</style>

<article class="rounded-xl bg-surface p-6 text-ink">
  <h2 class="text-xl font-bold">Settings</h2>
  <p class="text-muted">Choose how the page looks.</p>
  <button id="toggle" type="button" aria-pressed="false" class="mt-4 rounded-lg border px-4 py-2">Dark mode</button>
</article>

<script>
  const root = document.documentElement;
  root.dataset.theme = 'light';
  const button = document.querySelector('#toggle');
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    button.setAttribute('aria-pressed', String(next === 'dark'));
  });
</script>`,
  },
}

export const customUtilities = {
  id: 'custom-utilities',
  title: 'Your own utilities, layers & @apply',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Tailwind is still CSS, and sometimes the right answer is a line of CSS. The question is where to put it, so that it works with variants and can be overridden.' },
    { t: 'h', text: '@utility: a new class that behaves like the others' },
    { t: 'code', file: 'src/style.css', code: `@utility focus-ring {
  outline-offset: 2px;
  &:focus-visible {
    outline: 2px solid var(--color-sky-700);
  }
}

@utility tab-* {
  tab-size: --value(integer);
}`, explain: [
      '@utility focus-ring — now focus-ring is a class, and md:focus-ring works too',
      '&:focus-visible — normal CSS nesting: this element, while focused from the keyboard',
      '@utility tab-* — a class that takes a value. tab-4 gives tab-size: 4. Tailwind has this one built in since 4.3',
    ]},
    { t: 'p', text: 'A class written as plain CSS outside any layer would also work, but hover: and md: would not, and it would beat every utility. @utility avoids both problems.' },
    { t: 'h', text: 'The three layers' },
    { t: 'code', file: 'src/style.css', code: `@layer base {
  a { text-underline-offset: 4px; }          /* plain elements */
}

@layer components {
  .prose-note { padding: 1rem; border-left: 4px solid var(--color-sky-700); }
}` },
    { t: 'p', text: 'Later layers win: base first, then components, then utilities. That is why a p-8 on an element beats the padding of .prose-note, whatever order you write them in.' },
    { t: 'p', text: 'CSS that is in no layer at all beats every layer. If an old stylesheet keeps overriding your Tailwind classes, this is the reason. Import it into a layer: @import "./old.css" layer(components).' },
    { t: 'h', text: '@custom-variant: a new prefix' },
    { t: 'code', file: 'src/style.css', code: `@custom-variant hocus (&:hover, &:focus-visible);
@custom-variant admin (&:where([data-role=admin] *));` },
    { t: 'p', text: 'Now hocus:underline works for mouse and keyboard, and admin:block shows something only inside data-role="admin". It only hides things on screen, so never use it to protect secrets.' },
    { t: 'h', text: '@apply, and when not to use it' },
    { t: 'code', file: 'src/style.css', code: `@layer components {
  .third-party-datepicker button {
    @apply rounded-md px-3 py-1 hover:bg-slate-100;
  }
}` },
    { t: 'p', text: '@apply copies utilities into a CSS rule. It is right for HTML you cannot touch, such as a plugin or text from a CMS. It is tempting to make .btn and .card with it, but then you are back to inventing names and jumping between files. In a project with components, make a Button component instead.' },
    { t: 'tip', text: 'Before you write a custom utility, search the docs. Text shadows, masks, 3D rotation and scrollbar colours used to need plugins, and are now built in.' },
  ],
  exercise: {
    task: 'Create two things. A utility called focus-ring that shows an outline of at least 2px on keyboard focus. And a variant called hocus that applies on hover and on keyboard focus. The HTML already uses both.',
    hint: '@utility focus-ring { &:focus-visible { outline: 2px solid var(--color-sky-700); } } and @custom-variant hocus (&:hover, &:focus-visible);',
    file: 'index.html', mode,
    starter: `<style type="text/tailwindcss">
  /* make focus-ring and hocus: here */
</style>

<button id="a" class="focus-ring rounded-lg bg-slate-200 px-4 py-2">Focus me</button>
<a id="b" href="#" class="hocus:underline">Hover or focus me</a>`,
    tests: checks('custom-utilities', [
      ['focus-ring shows an outline of 2px or more on focus', `sim({ focus: '#a' }, () => px('#a', 'outlineWidth') >= 2 && css('#a', 'outlineStyle') !== 'none')`],
      ['there is no such outline without focus', `css('#a', 'outlineStyle') === 'none' || px('#a', 'outlineWidth') < 2`],
      ['hocus: works on hover', `sim({ hover: '#b' }, () => css('#b', 'textDecorationLine') === 'underline')`],
      ['hocus: works on keyboard focus', `sim({ focus: '#b' }, () => css('#b', 'textDecorationLine') === 'underline')`],
      ['the link has no underline otherwise', `css('#b', 'textDecorationLine') === 'none'`],
    ]),
    solution: `<style type="text/tailwindcss">
  @utility focus-ring {
    outline-offset: 2px;
    &:focus-visible {
      outline: 2px solid var(--color-sky-700);
    }
  }
  @custom-variant hocus (&:hover, &:focus-visible);
</style>

<button id="a" class="focus-ring rounded-lg bg-slate-200 px-4 py-2">Focus me</button>
<a id="b" href="#" class="hocus:underline">Hover or focus me</a>`,
  },
}

export const componentVariants = {
  id: 'component-variants',
  title: 'Component variants: clsx, tailwind-merge & cva',
  minutes: 22,
  blocks: [
    { t: 'p', text: 'A design system has one button with several looks: primary, secondary, danger, small, large. You need a tidy way to turn "danger, small" into the right class list. This is the pattern behind most modern component libraries, and interviewers like to ask about it.' },
    { t: 'h', text: 'By hand first' },
    { t: 'code', file: 'button.js', code: `const base = 'inline-flex items-center rounded-lg font-semibold';

const variants = {
  primary: 'bg-sky-700 text-white hover:bg-sky-800',
  secondary: 'border border-slate-400 text-slate-900 hover:bg-slate-100',
};

const sizes = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-base',
};

export function button({ variant = 'primary', size = 'md' } = {}) {
  return [base, variants[variant], sizes[size]].join(' ');
}`, explain: [
      'base — what every button shares',
      'variants and sizes — one object for each choice, always with complete class names',
      "variant = 'primary' — a default, so button() alone works",
      '= {} — lets you call button() with no argument at all',
    ]},
    { t: 'p', text: 'This is all you need for a small project. Three tiny libraries solve what comes next.' },
    { t: 'h', text: 'clsx: classes with conditions' },
    { t: 'code', lang: 'js', code: `import { clsx } from 'clsx';

clsx('p-4', isActive && 'bg-sky-100', { 'opacity-50': isDisabled });
// → "p-4 bg-sky-100" when active and not disabled` },
    { t: 'p', text: 'It joins what is truthy and skips false, null and undefined. No more "false" ending up in your class attribute.' },
    { t: 'h', text: 'tailwind-merge: the last one wins' },
    { t: 'p', text: 'Say your button has px-4, and one page needs a wider one. If you just add px-8, both classes are on the element, and the one that comes later in the CSS file wins. You cannot see which. tailwind-merge knows which classes conflict and removes the earlier one.' },
    { t: 'code', file: 'cn.js', code: `import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs) => twMerge(clsx(inputs));

cn('px-4 py-2', 'px-8');              // "py-2 px-8"
cn('text-sm', isBig && 'text-lg');    // "text-lg" when isBig is true` },
    { t: 'p', text: 'You will find this little cn function in thousands of projects. One catch: it only knows the standard names. If your theme has rounded-card, tell it with extendTailwindMerge, as the final project does.' },
    { t: 'h', text: 'cva: variants without the plumbing' },
    { t: 'code', file: 'button.js', code: `import { cva } from 'class-variance-authority';

export const button = cva('inline-flex items-center rounded-lg font-semibold', {
  variants: {
    variant: {
      primary: 'bg-sky-700 text-white hover:bg-sky-800',
      secondary: 'border border-slate-400 text-slate-900 hover:bg-slate-100',
    },
    size: { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4 text-base' },
  },
  compoundVariants: [{ variant: 'secondary', size: 'sm', class: 'border-slate-300' }],
  defaultVariants: { variant: 'primary', size: 'md' },
});

button({ size: 'sm' });`, explain: [
      'cva(base, options) — gives back a function, just like the one you wrote by hand',
      'compoundVariants — extra classes for one certain combination',
      'defaultVariants — used for everything you leave out',
    ]},
    { t: 'tip', text: 'Two or three variants with clear names beat ten. If nobody can say when to use "tertiary-outline", delete it.' },
  ],
  exercise: {
    task: 'Write two functions without a library. cn(...classes) joins the truthy values with one space. button({ variant, size, className }) returns the full class list: variants primary and danger, sizes sm and md, defaults primary and md, and className added at the end when it is given.',
    hint: 'cn is classes.filter(Boolean).join(" "). In button, look up variants[variant] and sizes[size], then pass everything to cn.',
    file: 'main.js', mode,
    html: '<div id="demo" class="flex gap-3 p-4"></div>',
    starter: `function cn(...classes) {
  return classes.join(' ');
}

function button({ variant, size, className } = {}) {
  return 'rounded-lg font-semibold';
}

// shows your buttons in the preview
document.querySelector('#demo').innerHTML = ['primary', 'danger'].flatMap((variant) =>
  ['sm', 'md'].map((size) => \`<button class="\${button({ variant, size })}">\${variant} \${size}</button>\`)
).join('');`,
    tests: checks('component-variants', [
      ['cn skips false, null and undefined', `cn('a', false, null, undefined, '', 'b') === 'a b'`],
      ['button() is the same as primary and md', `button() === button({ variant: 'primary', size: 'md' }) && button().split(' ').length > 3`],
      ['danger and primary have different backgrounds', `(() => { const [a, , c] = $$('#demo button'); return css(a, 'backgroundColor') !== css(c, 'backgroundColor') && [a, c].every(b => contrast(b) >= 4.5 && rgba(css(b, 'backgroundColor'))[3] === 1) })()`],
      ['md is bigger than sm', `(() => { const [a, b] = $$('#demo button'); return b.offsetHeight > a.offsetHeight })()`],
      ['className is added at the end', `button({ className: 'w-full' }).endsWith(' w-full')`],
      ['nothing undefined gets into the result', `!/undefined|null|false/.test(button() + button({ size: 'sm' }))`],
    ]),
    solution: `function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

const variants = {
  primary: 'bg-sky-700 text-white hover:bg-sky-800',
  danger: 'bg-red-700 text-white hover:bg-red-800',
};

const sizes = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-base',
};

function button({ variant = 'primary', size = 'md', className } = {}) {
  return cn('rounded-lg font-semibold', variants[variant], sizes[size], className);
}

// shows your buttons in the preview
document.querySelector('#demo').innerHTML = ['primary', 'danger'].flatMap((variant) =>
  ['sm', 'md'].map((size) => \`<button class="\${button({ variant, size })}">\${variant} \${size}</button>\`)
).join('');`,
  },
}

export const reactComponents = {
  id: 'react-components-tw',
  title: 'Reusable components in React',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Long class lists are only a problem when you copy them. In React you write them once, inside a component, and everyone else writes <Button>. This lesson needs components and props, so take the first half of the React track before it.' },
    { t: 'h', text: 'A button others will enjoy using' },
    { t: 'code', file: 'src/components/Button.jsx', code: `import { cva } from 'class-variance-authority'
import { cn } from '../lib/cn'

const button = cva('inline-flex items-center justify-center rounded-lg font-semibold', {
  variants: {
    variant: {
      primary: 'bg-sky-700 text-white hover:bg-sky-800',
      secondary: 'border border-slate-400 hover:bg-slate-100',
    },
    size: { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4' },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
})

export function Button({ variant, size, className, type = 'button', ...props }) {
  return <button type={type} className={cn(button({ variant, size }), className)} {...props} />
}`, explain: [
      'cn(button(…), className) — the caller\'s classes come last, so they win',
      '{...props} — onClick, disabled, aria-label and everything else simply work',
      "type = 'button' — without it, a button inside a form submits the form",
    ]},
    { t: 'code', lang: 'jsx', code: `<Button onClick={save}>Save</Button>
<Button variant="secondary" size="sm">Cancel</Button>
<Button className="w-full sm:w-auto">Continue</Button>` },
    { t: 'h', text: 'What belongs inside, and what does not' },
    { t: 'p', text: 'A component decides how it looks: colours, padding, corners. The page decides where it goes: margins, width, position. If Card has mb-6 inside, the first place that needs no margin has to fight it. Leave spacing to the parent, with gap.' },
    { t: 'h', text: 'Small parts instead of many props' },
    { t: 'code', lang: 'jsx', code: `// ✗ Every new wish needs a new prop
<Card title="Pro" subtitle="For teams" icon={star} footerButton="Buy" footerAlign="right" />

// ✓ Parts that you can arrange yourself
<Card>
  <CardTitle>Pro</CardTitle>
  <p className="text-slate-600">For teams</p>
  <Button className="mt-4">Buy</Button>
</Card>` },
    { t: 'h', text: 'Three rules that save trouble' },
    { t: 'list', items: [
      'Never build class names from props: bg-${color}-700 will not exist in the CSS. Map the prop to a full name',
      'Say what it means, not how it looks: variant="danger" is better than color="red"',
      'Extract a component when you copy it the second or third time. Before that, repeating is fine',
    ]},
    { t: 'p', text: 'You do not always need a component. A list that is drawn with map has its classes in one place already, however many rows it has.' },
    { t: 'tip', text: 'Working in VS Code? Tell IntelliSense about your helpers by adding "cva" and "cn" to the setting tailwindCSS.classFunctions. Then you get suggestions inside them too.' },
  ],
  exercise: {
    task: 'Practise the idea without React. Write card({ title, body, tone, className }) that returns the HTML of a card as text. It has a tone of "info" or "danger" with different border colours, puts className last, leaves out the h3 when there is no title, and sets no margin on the card itself.',
    hint: 'const tones = { info: "border-sky-700", danger: "border-red-700" }. For the optional title: title ? `<h3 …>${title}</h3>` : "".',
    file: 'main.js', mode,
    html: '<div id="demo" class="grid gap-4 p-4"></div>',
    starter: `function card({ title, body, tone, className }) {
  return \`<article class="mb-4">\${title}\${body}</article>\`;
}

document.querySelector('#demo').innerHTML =
  card({ title: 'Saved', body: 'Your changes are live.' }) +
  card({ title: 'Payment failed', body: 'Check your card number.', tone: 'danger' }) +
  card({ body: 'A card without a title.', className: 'max-w-xs' });`,
    tests: checks('react-components-tw', [
      ['three cards, and only the first two have an h3', `$$('#demo > article').map(a => a.querySelectorAll('h3').length).join() === '1,1,0'`],
      ['each card has padding and a visible border', `$$('#demo > article').every(a => px(a, 'paddingTop') >= 8 && px(a, 'borderTopWidth') + px(a, 'borderLeftWidth') > 0)`],
      ['info is the default and danger has another border colour', `(() => { const [a, b, c] = $$('#demo > article').map(e => css(e, 'borderLeftColor')); return a === c && a !== b })()`],
      ['className comes last', `/class="[^"]* max-w-xs"/.test(card({ body: 'x', className: 'max-w-xs' }))`],
      ['the card sets no margin on itself', `$$('#demo > article').every(a => px(a, 'marginBottom') === 0 && px(a, 'marginTop') === 0)`],
      ['nothing prints "undefined"', `!card({ body: 'x' }).includes('undefined')`],
    ]),
    solution: `const tones = {
  info: 'border-sky-700',
  danger: 'border-red-700',
};

function card({ title, body, tone = 'info', className }) {
  const classes = ['rounded-lg border-l-4 bg-slate-50 p-4', tones[tone], className].filter(Boolean).join(' ');
  const heading = title ? \`<h3 class="font-semibold">\${title}</h3>\` : '';
  return \`<article class="\${classes}">\${heading}<p class="text-slate-700">\${body}</p></article>\`;
}

document.querySelector('#demo').innerHTML =
  card({ title: 'Saved', body: 'Your changes are live.' }) +
  card({ title: 'Payment failed', body: 'Check your card number.', tone: 'danger' }) +
  card({ body: 'A card without a title.', className: 'max-w-xs' });`,
  },
}

export const shadcnUi = {
  id: 'shadcn-ui',
  title: 'Working with shadcn/ui',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Dialogs, menus and date pickers are hard to build well: focus, Escape, arrow keys, screen readers. Many React teams start from shadcn/ui. You now know everything that is inside it, so this lesson is about reading and changing it with confidence.' },
    { t: 'h', text: 'It gives you code, not a package' },
    { t: 'p', text: 'You do not import a Button from shadcn. A command copies Button.tsx into your project, and from then on the file is yours. You can change anything. The other side of that: fixes do not arrive by themselves, so you compare and update when you want them.' },
    { t: 'p', text: 'The hard behaviour, such as moving the focus and closing on Escape, comes from a library underneath. New projects use Base UI. Before July 2026 the default was Radix, so you will meet both in real projects. The classes on top work the same way.' },
    { t: 'code', lang: 'bash', code: `# a new project with Vite, React, TypeScript and Tailwind
npx shadcn@latest init -t vite

# or inside a project that already has Tailwind
npx shadcn@latest init

# copy the parts you need
npx shadcn@latest add button dialog

# later: see what changed since you copied it
npx shadcn@latest add button --diff` },
    { t: 'p', text: 'In an existing Vite project it needs the import shortcut @/ to point at src. You set that in tsconfig.json, tsconfig.app.json and vite.config.ts, and the installation page shows the exact lines.' },
    { t: 'h', text: 'What you get' },
    { t: 'list', items: [
      'components.json: your choices, such as where files go',
      'src/lib/utils.ts: the cn function you already know',
      'src/components/ui/: the components. Edit them like your own code',
      'Colours in your CSS file: variables such as --background and --primary, with a dark version',
    ]},
    { t: 'h', text: 'The colours come in pairs' },
    { t: 'code', file: 'src/index.css', code: `:root {
  --primary: oklch(0.5 0.13 243);
  --primary-foreground: oklch(1 0 0);
}
.dark {
  --primary: oklch(0.75 0.13 233);
  --primary-foreground: oklch(0.2 0.03 243);
}
@theme inline {
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
}`, explain: [
      '--primary — the background, used as bg-primary',
      '--primary-foreground — the text on top of it. If you change one, check the contrast with the other',
      '.dark — shadcn switches themes with a class on the html element instead of data-theme',
      'oklch(0.5 0.13 243) — lightness from 0 to 1, colour strength, and hue in degrees',
    ]},
    { t: 'p', text: 'To give the whole kit your brand, change these pairs. Do not go through the components replacing bg-primary with bg-sky-700, because then dark mode stops working.' },
    { t: 'h', text: 'Add your own variant' },
    { t: 'code', file: 'src/components/ui/button.tsx', code: `const buttonVariants = cva("inline-flex items-center …", {
  variants: {
    variant: {
      default: "bg-primary text-primary-foreground hover:bg-primary/90",
      success: "bg-emerald-700 text-white hover:bg-emerald-800", // yours
    },
  },
})` },
    { t: 'h', text: 'Should you use it?' },
    { t: 'p', text: 'For an admin panel or a prototype it saves weeks. For learning, build a few parts yourself first, as you will in the final project. And do not ship it unchanged: visitors have seen that look a hundred times. Change the colours, the radius and the font at the very least.' },
    { t: 'tip', text: 'If you copy a component from any website, read it before you use it. You are the one who will maintain it.' },
  ],
  exercise: {
    task: 'Give this shadcn-style theme a brand. Change --primary and --primary-foreground in both themes so that the button is no longer grey, and its text has a contrast of at least 4.5 to 1 in light and in dark mode. Then add a success variant to the button map.',
    hint: 'Light: --primary: var(--color-sky-700) with white text. Dark: --primary: var(--color-sky-400) with --color-slate-950 text. success: "bg-emerald-700 text-white".',
    file: 'index.html', mode,
    starter: `<style type="text/tailwindcss">
  @custom-variant dark (&:is(.dark *));
  :root {
    --primary: var(--color-neutral-400);
    --primary-foreground: var(--color-white);
  }
  .dark {
    --primary: var(--color-neutral-400);
    --primary-foreground: var(--color-white);
  }
  @theme inline {
    --color-primary: var(--primary);
    --color-primary-foreground: var(--primary-foreground);
  }
</style>

<div id="light" class="flex gap-3 p-6"></div>
<div id="dark" class="dark flex gap-3 bg-slate-950 p-6"></div>

<script>
  const variants = {
    default: 'bg-primary text-primary-foreground',
  };
  for (const box of document.querySelectorAll('#light, #dark')) {
    for (const name of ['default', 'success']) {
      const button = document.createElement('button');
      button.className = 'rounded-md px-4 py-2 text-sm font-medium ' + variants[name];
      button.textContent = name;
      box.append(button);
    }
  }
</script>`,
    tests: checks('shadcn-ui', [
      ['the light button has a real colour and readable text', `(() => { const b = $('#light button'), [r, g, bl] = rgba(css(b, 'backgroundColor')); return Math.max(r, g, bl) - Math.min(r, g, bl) > 40 && contrast(b) >= 4.5 })()`],
      ['the dark button has a real colour and readable text', `(() => { const b = $('#dark button'), [r, g, bl] = rgba(css(b, 'backgroundColor')); return Math.max(r, g, bl) - Math.min(r, g, bl) > 40 && contrast(b) >= 4.5 })()`],
      ['the dark button stands out from its background (3 to 1)', `(() => { const a = lum(backdrop($('#dark button'))), b = lum(backdrop($('#dark'))); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) >= 3 })()`],
      ['the variant map still uses bg-primary', `variants.default.includes('bg-primary') && variants.default.includes('text-primary-foreground')`],
      ['success exists, is green and readable', `(() => { const b = $$('#light button')[1], [r, g, bl] = rgba(css(b, 'backgroundColor')); return g > r + 20 && contrast(b) >= 4.5 })()`],
    ]),
    solution: `<style type="text/tailwindcss">
  @custom-variant dark (&:is(.dark *));
  :root {
    --primary: var(--color-sky-700);
    --primary-foreground: var(--color-white);
  }
  .dark {
    --primary: var(--color-sky-400);
    --primary-foreground: var(--color-slate-950);
  }
  @theme inline {
    --color-primary: var(--primary);
    --color-primary-foreground: var(--primary-foreground);
  }
</style>

<div id="light" class="flex gap-3 p-6"></div>
<div id="dark" class="dark flex gap-3 bg-slate-950 p-6"></div>

<script>
  const variants = {
    default: 'bg-primary text-primary-foreground',
    success: 'bg-emerald-700 text-white',
  };
  for (const box of document.querySelectorAll('#light, #dark')) {
    for (const name of ['default', 'success']) {
      const button = document.createElement('button');
      button.className = 'rounded-md px-4 py-2 text-sm font-medium ' + variants[name];
      button.textContent = name;
      box.append(button);
    }
  }
</script>`,
  },
}
