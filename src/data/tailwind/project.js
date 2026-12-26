// Final project. Code blocks marked with a file come from examples/ui-kit, which has the
// full tested kit. `npm test` fails if the two drift apart, so change both together.
export const projectPlan = {
  id: 'project-plan',
  title: 'Plan & set up the kit',
  minutes: 45,
  blocks: [
    { t: 'p', text: 'You are going to build a small component library: eight React components that look right in a light and a dark theme, work from the keyboard, and are tested. Companies call this a design system. Being able to say "I built one, and here is why it works this way" is a strong answer in a frontend interview.' },
    { t: 'p', text: 'You need React components, props, state and effects for this. If those are new, do the React track first and come back. Plan for one or two weeks of evenings.' },
    { t: 'h', text: 'What it must have' },
    { t: 'list', items: [
      'Button, Badge, Card, Alert, Field, Switch, Tabs and Dialog',
      'A light and a dark theme, from one set of tokens. No component contains dark:',
      'A theme switch that remembers the choice and does not flash white on load',
      'A className prop on every component, and it wins over the built-in classes',
      'Full keyboard use, and a contrast of at least 4.5 to 1 for text',
      'A showcase page that shows every component in every state, also at 360 pixels wide',
      'Unit tests, browser tests and a live link',
    ]},
    { t: 'h', text: 'Set it up' },
    { t: 'code', lang: 'bash', code: `npm create vite@latest ui-kit -- --template react
cd ui-kit
npm install
npm install class-variance-authority clsx tailwind-merge
npm install -D tailwindcss @tailwindcss/vite prettier prettier-plugin-tailwindcss
npm install -D vitest oxlint @playwright/test @axe-core/playwright
npx playwright install chromium
git init -b main && git add . && git commit -m "Start from the Vite template"` },
    { t: 'code', file: 'vite.config.js', code: `export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    include: ['src/**/*.test.jsx'], // leave e2e/ to Playwright
  },
})`, explain: [
      'plugins — React first, then Tailwind. The order does not matter, but both have to be there',
      "include: ['src/**/*.test.jsx'] — Vitest runs the unit tests and leaves the browser tests alone",
    ]},
    { t: 'h', text: 'Folders' },
    { t: 'code', lang: 'text', code: `src/
  components/   one file for each component
  lib/          cn.js and theme.js
  index.css     tokens and base styles
  App.jsx       the showcase page
e2e/            browser tests` },
    { t: 'h', text: 'Work in small pull requests' },
    { t: 'p', text: 'Open four issues on GitHub: tokens and themes, simple components, interactive components, and tests and publishing. Make one branch for each, and close the issue from its pull request with "Closes #1". This is how you would work in a team, and it shows in your history.' },
    { t: 'h', text: 'The finished example' },
    { t: 'code', lang: 'text', code: `https://github.com/abhyudaysaksena06/emmersive_learning_mrdeveloper4u/tree/main/examples/ui-kit` },
    { t: 'tip', text: 'Build each part yourself before you look. Then compare, and write down one thing you did better and one thing you want to take over.' },
  ],
  exercise: {
    task: 'Set up the project, push it to a public GitHub repo and open the four issues. Then, on a branch, remove the demo code of the template, add the settings files, show one Tailwind-styled heading, and merge it with your first pull request.',
    hint: 'If the heading has no style, check that main.jsx imports index.css and that index.css starts with @import "tailwindcss".',
    solution: `// ──── package.json ────
{
  "name": "ui-kit",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "oxlint",
    "format": "prettier --write .",
    "test": "vitest run",
    "test:e2e": "playwright test"
  },
  "dependencies": {
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "tailwind-merge": "^3.7.3"
  },
  "devDependencies": {
    "@axe-core/playwright": "^4.14.1",
    "@playwright/test": "^1.66.1",
    "@tailwindcss/vite": "^4.3.5",
    "@vitejs/plugin-react": "^6.4.0",
    "oxlint": "^1.99.0",
    "prettier": "^3.10.3",
    "prettier-plugin-tailwindcss": "^0.8.1",
    "tailwindcss": "^4.3.5",
    "vite": "^8.4.6",
    "vitest": "^5.1.2"
  }
}

// ──── vite.config.js ────
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    include: ['src/**/*.test.jsx'], // leave e2e/ to Playwright
  },
})

// ──── .prettierrc.json ────
{
  "semi": false,
  "singleQuote": true,
  "printWidth": 100,
  "plugins": ["prettier-plugin-tailwindcss"],
  "tailwindStylesheet": "./src/index.css",
  "tailwindFunctions": ["cn", "cva"]
}

// ──── src/main.jsx ────
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)`,
  },
}

export const projectTokens = {
  id: 'project-tokens',
  title: 'Milestone 1: tokens & two themes',
  minutes: 60,
  blocks: [
    { t: 'p', text: 'Everything else depends on this file. If the tokens are right, dark mode costs you nothing later. If they are wrong, you will be adding dark: to every component.' },
    { t: 'h', text: 'List the jobs, not the colours' },
    { t: 'p', text: 'Go through your eight components on paper and ask what each colour is for. You will find about a dozen jobs: the page, a raised surface, main text, quiet text, a line, an input border, the accent and the text on it, danger and the text on it, and success.' },
    { t: 'code', file: 'src/index.css', code: `:root {
  color-scheme: light;
  --canvas: var(--color-slate-50);
  --surface: var(--color-white);
  --ink: var(--color-slate-900);
  --muted: var(--color-slate-600);
  --line: var(--color-slate-200);
  --field-line: var(--color-slate-500);
  --accent: var(--color-indigo-600);
  --accent-hover: var(--color-indigo-700);
  --on-accent: var(--color-white);
  --danger: var(--color-red-700);
  --danger-hover: var(--color-red-800);
  --on-danger: var(--color-white);
  --success: var(--color-emerald-700);
}`, explain: [
      '--canvas — the page. --surface is one step raised: cards, inputs and dialogs',
      '--line — a quiet divider. --field-line is darker, because an input border needs 3 to 1',
      '--accent and --on-accent — a pair. Whatever sits on the accent colour uses the second one',
      'color-scheme — scrollbars and form controls of the browser follow along',
    ]},
    { t: 'p', text: 'The dark block has the same names with other values. Notice that the accent gets lighter there, and the text on it gets dark. White text on a light indigo would not be readable.' },
    { t: 'h', text: 'Turn them into classes' },
    { t: 'code', file: 'src/index.css', code: `/* 3. Shape, shared by both themes */
@theme {
  --radius-control: 0.5rem;
  --radius-card: 0.875rem;
}

/* 4. One focus style for everything */
@utility focus-ring {
  @apply outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent;
}` },
    { t: 'p', text: 'Above that, @theme inline connects each variable to a class name: --color-surface: var(--surface) gives you bg-surface. focus-ring is a utility of your own, so that every component shows focus in the same way, and you can change it in one place.' },
    { t: 'h', text: 'Set the theme before the first paint' },
    { t: 'code', file: 'index.html', code: `      let theme
      try {
        theme = localStorage.getItem('theme')
      } catch {
        // storage is blocked: fall through to the system setting
      }
      const systemDark = matchMedia('(prefers-color-scheme: dark)').matches
      document.documentElement.dataset.theme = theme ?? (systemDark ? 'dark' : 'light')`, explain: [
      'try and catch — reading localStorage throws an error when someone blocks site data',
      'theme ?? … — the saved choice first, then the setting of the computer',
    ]},
    { t: 'h', text: 'Joining classes' },
    { t: 'code', file: 'src/lib/cn.js', code: `// tailwind-merge knows Tailwind's own names. Ours have to be listed.
const twMerge = extendTailwindMerge({
  extend: { theme: { radius: ['control', 'card'] } },
})

export const cn = (...inputs) => twMerge(clsx(inputs))` },
    { t: 'p', text: 'Without that list, cn("rounded-control", "rounded-full") keeps both classes, and which one wins is luck. Your own colour names work without help, because tailwind-merge accepts any name there.' },
    { t: 'tip', text: 'Before you go on, make a page with one square per token, in both themes. Check each pair of text and background with the contrast tool in DevTools.' },
  ],
  exercise: {
    task: 'Write the tokens for both themes, the cn helper and theme.js. Show all tokens on the page with a plain button that switches the theme. Reload in dark mode and watch for a white flash.',
    hint: 'To see a flash more easily, set the Network tab to slow. If it flashes, your theme script is not in the head, or it has type="module", which makes it wait.',
    solution: `// ──── src/index.css ────
@import 'tailwindcss';

@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));

/* 1. What each role looks like in each theme */
:root {
  color-scheme: light;
  --canvas: var(--color-slate-50);
  --surface: var(--color-white);
  --ink: var(--color-slate-900);
  --muted: var(--color-slate-600);
  --line: var(--color-slate-200);
  --field-line: var(--color-slate-500);
  --accent: var(--color-indigo-600);
  --accent-hover: var(--color-indigo-700);
  --on-accent: var(--color-white);
  --danger: var(--color-red-700);
  --danger-hover: var(--color-red-800);
  --on-danger: var(--color-white);
  --success: var(--color-emerald-700);
}

[data-theme='dark'] {
  color-scheme: dark;
  --canvas: var(--color-slate-950);
  --surface: var(--color-slate-900);
  --ink: var(--color-slate-100);
  --muted: var(--color-slate-400);
  --line: var(--color-slate-800);
  --field-line: var(--color-slate-500);
  --accent: var(--color-indigo-400);
  --accent-hover: var(--color-indigo-300);
  --on-accent: var(--color-slate-950);
  --danger: var(--color-red-400);
  --danger-hover: var(--color-red-300);
  --on-danger: var(--color-slate-950);
  --success: var(--color-emerald-400);
}

/* 2. Utilities for those roles: bg-surface, text-muted, border-line … */
@theme inline {
  --color-canvas: var(--canvas);
  --color-surface: var(--surface);
  --color-ink: var(--ink);
  --color-muted: var(--muted);
  --color-line: var(--line);
  --color-field-line: var(--field-line);
  --color-accent: var(--accent);
  --color-accent-hover: var(--accent-hover);
  --color-on-accent: var(--on-accent);
  --color-danger: var(--danger);
  --color-danger-hover: var(--danger-hover);
  --color-on-danger: var(--on-danger);
  --color-success: var(--success);
}

/* 3. Shape, shared by both themes */
@theme {
  --radius-control: 0.5rem;
  --radius-card: 0.875rem;
}

/* 4. One focus style for everything */
@utility focus-ring {
  @apply outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent;
}

@layer base {
  body {
    @apply bg-canvas text-ink;
  }
}

// ──── index.html ────
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta
      name="description"
      content="A small set of accessible React components in light and dark."
    />
    <title>UI kit</title>
    <script>
      // Runs before the first paint, so a dark-mode visitor never sees a white flash.
      let theme
      try {
        theme = localStorage.getItem('theme')
      } catch {
        // storage is blocked: fall through to the system setting
      }
      const systemDark = matchMedia('(prefers-color-scheme: dark)').matches
      document.documentElement.dataset.theme = theme ?? (systemDark ? 'dark' : 'light')
    </script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

// ──── src/lib/cn.js ────
import { clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// tailwind-merge knows Tailwind's own names. Ours have to be listed.
const twMerge = extendTailwindMerge({
  extend: { theme: { radius: ['control', 'card'] } },
})

export const cn = (...inputs) => twMerge(clsx(inputs))

// ──── src/lib/theme.js ────
export const getTheme = () => document.documentElement.dataset.theme

export function setTheme(theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // storage is blocked: the choice lasts until the page closes
  }
}`,
  },
}

export const projectComponents = {
  id: 'project-components',
  title: 'Milestone 2: buttons, cards & fields',
  minutes: 75,
  blocks: [
    { t: 'p', text: 'Now the pieces people see. These five components have no behaviour of their own, so you can put all your attention into how they look and how nice they are to use.' },
    { t: 'h', text: 'Start with the button' },
    { t: 'code', file: 'src/components/Button.jsx', code: `    variants: {
      variant: {
        primary: 'bg-accent text-on-accent hover:bg-accent-hover',
        secondary: 'border border-field-line bg-surface text-ink hover:bg-canvas',
        ghost: 'text-ink hover:bg-ink/10',
        danger: 'bg-danger text-on-danger hover:bg-danger-hover',
      },
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },`, explain: [
      'bg-accent text-on-accent — a pair from your tokens. There is no dark: anywhere',
      'secondary — uses border-field-line, because the border is what makes it look like a button',
      'hover:bg-ink/10 — ten percent of the text colour works on any background, in both themes',
    ]},
    { t: 'code', file: 'src/components/Button.jsx', code: `export function Button({ variant, size, className, type = 'button', ...props }) {
  return <button type={type} className={cn(button({ variant, size }), className)} {...props} />
}` },
    { t: 'h', text: 'A field is more than an input' },
    { t: 'p', text: 'Label, input, help text and error belong together. If the component connects them, nobody who uses it can forget to.' },
    { t: 'code', file: 'src/components/Field.jsx', code: `      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className="h-10 rounded-control border border-field-line bg-surface px-3 text-base focus-ring placeholder:text-muted disabled:opacity-50 aria-invalid:border-danger"
        {...props}
      />`, explain: [
      'useId — makes an id that is unique on the page, so the label always finds its input',
      'aria-invalid — tells a screen reader that something is wrong, and also triggers the red border',
      'aria-describedby — the error is read out together with the name of the field',
      'text-base — 16px, so that iPhones do not zoom in',
    ]},
    { t: 'h', text: 'A card that measures itself' },
    { t: 'code', file: 'src/components/Card.jsx', code: `// Side by side when the card is wide enough, whatever the screen size
export function CardRow({ className, ...props }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 @sm:flex-row @sm:items-center @sm:justify-between',
        className,
      )}
      {...props}
    />
  )
}` },
    { t: 'p', text: 'Card has @container, and CardRow asks how wide the card is. Put the same card in a wide and in a narrow column of your showcase, and you can see both versions on one screen.' },
    { t: 'h', text: 'Check yourself' },
    { t: 'list', items: [
      'Does <Button className="w-full rounded-full"> do what it says?',
      'Is there any margin on the outside of a component? Take it out, and use gap in the parent',
      'Search the folder for dark: and for colour names such as slate or indigo. You should find none',
      'Switch the theme. Does every variant still look right?',
    ]},
    { t: 'tip', text: 'Use your components while you build the showcase page. If you keep wishing for a prop, add it. If you never use one, delete it.' },
  ],
  exercise: {
    task: 'Build Button, Badge, Card, Alert and Field, and show every variant and size of each on the showcase page. Then open the pull request with a screenshot of both themes.',
    hint: 'Alert and Badge are the button again with fewer parts: a cva call with a tone variant, and one element. Start by copying Button and deleting.',
    solution: `// ──── src/components/Button.jsx ────
import { cva } from 'class-variance-authority'
import { cn } from '../lib/cn'

const button = cva(
  'inline-flex items-center justify-center gap-2 rounded-control font-semibold focus-ring transition-colors disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-on-accent hover:bg-accent-hover',
        secondary: 'border border-field-line bg-surface text-ink hover:bg-canvas',
        ghost: 'text-ink hover:bg-ink/10',
        danger: 'bg-danger text-on-danger hover:bg-danger-hover',
      },
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export function Button({ variant, size, className, type = 'button', ...props }) {
  return <button type={type} className={cn(button({ variant, size }), className)} {...props} />
}

// ──── src/components/Badge.jsx ────
import { cva } from 'class-variance-authority'
import { cn } from '../lib/cn'

const badge = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
  {
    variants: {
      tone: {
        neutral: 'border-line text-muted',
        accent: 'border-accent text-accent',
        success: 'border-success text-success',
        danger: 'border-danger text-danger',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
)

export function Badge({ tone, className, ...props }) {
  return <span className={cn(badge({ tone }), className)} {...props} />
}

// ──── src/components/Card.jsx ────
import { cn } from '../lib/cn'

export function Card({ className, ...props }) {
  return (
    <div
      className={cn('@container rounded-card border border-line bg-surface p-6', className)}
      {...props}
    />
  )
}

export function CardTitle({ as: Heading = 'h3', className, ...props }) {
  return <Heading className={cn('text-lg font-semibold text-balance', className)} {...props} />
}

// Side by side when the card is wide enough, whatever the screen size
export function CardRow({ className, ...props }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 @sm:flex-row @sm:items-center @sm:justify-between',
        className,
      )}
      {...props}
    />
  )
}

// ──── src/components/Alert.jsx ────
import { cva } from 'class-variance-authority'
import { cn } from '../lib/cn'

const alert = cva('rounded-control border border-l-4 border-line bg-surface p-4 text-sm', {
  variants: {
    tone: {
      info: 'border-l-accent',
      success: 'border-l-success',
      danger: 'border-l-danger',
    },
  },
  defaultVariants: { tone: 'info' },
})

export function Alert({ tone, title, className, children, ...props }) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn(alert({ tone }), className)}
      {...props}
    >
      <p className="font-semibold">{title}</p>
      <div className="mt-1 text-muted">{children}</div>
    </div>
  )
}

// ──── src/components/Field.jsx ────
import { useId } from 'react'
import { cn } from '../lib/cn'

export function Field({ label, hint, error, className, ...props }) {
  const id = useId()
  const messageId = \`\${id}-message\`
  const message = error ?? hint

  return (
    <div className={cn('grid gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className="h-10 rounded-control border border-field-line bg-surface px-3 text-base focus-ring placeholder:text-muted disabled:opacity-50 aria-invalid:border-danger"
        {...props}
      />
      {message && (
        <p id={messageId} className={cn('text-sm text-muted', error && 'text-danger')}>
          {message}
        </p>
      )}
    </div>
  )
}`,
  },
}

export const projectInteractive = {
  id: 'project-interactive',
  title: 'Milestone 3: switch, tabs & dialog',
  minutes: 90,
  blocks: [
    { t: 'p', text: 'These three have to behave as well as look good. For each one there is a known pattern for the keyboard, written down in the ARIA Authoring Practices Guide by the W3C. Look up the pattern before you write the component.' },
    { t: 'h', text: 'Switch: one attribute runs everything' },
    { t: 'code', file: 'src/components/Switch.jsx', code: `      <span className="flex h-6 w-11 items-center rounded-full border border-field-line bg-canvas p-0.5 transition-colors group-aria-checked:border-accent group-aria-checked:bg-accent">
        <span className="size-4 rounded-full bg-field-line transition-transform group-aria-checked:translate-x-5 group-aria-checked:bg-on-accent motion-reduce:transition-none" />
      </span>`, explain: [
      'group-aria-checked: — the button has role="switch" and aria-checked, and its parts react to that',
      'translate-x-5 — moves the knob without changing the layout',
      'motion-reduce:transition-none — the knob jumps for people who asked for less movement',
    ]},
    { t: 'p', text: 'It is a real button, so Space and Enter work without any code. The label is inside it, so clicking the text works too, and it is the name that a screen reader says.' },
    { t: 'h', text: 'Tabs: one stop, then arrows' },
    { t: 'p', text: 'Tab takes you to the selected tab, and Tab again takes you into its content. The arrow keys move between the tabs. If every tab were a stop of its own, a page with ten tabs would be tiring to cross.' },
    { t: 'code', file: 'src/components/Tabs.jsx', code: `  const onKeyDown = (event) => {
    const index = items.findIndex((item) => item.id === active)
    const next = {
      ArrowRight: (index + 1) % items.length,
      ArrowLeft: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setActive(items[next].id)
    tabs.current[items[next].id].focus()`, explain: [
      '% items.length — after the last tab comes the first one again',
      '}[event.key] — looks up the pressed key in the object. Any other key gives undefined',
      'event.preventDefault() — stops Home and End from scrolling the page',
      '.focus() — moves the focus along with the selection',
    ]},
    { t: 'p', text: 'The other half is one line on the buttons: tabIndex={item.id === active ? 0 : -1}. Minus one means "can have focus, but Tab skips it".' },
    { t: 'h', text: 'Dialog: let the browser do it' },
    { t: 'code', file: 'src/components/Dialog.jsx', code: `  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])` },
    { t: 'p', text: 'React wants to say "open is true". The dialog element wants a method call. This small effect translates between them. The onClose event tells the parent when someone pressed Escape, so both sides always agree.' },
    { t: 'p', text: 'The class list fades the dialog in with starting: and fades it out with transition-discrete. The movement is behind motion-safe:, but the fade stays for everyone.' },
    { t: 'tip', text: 'Put your mouse in a drawer and use the showcase page for five minutes. You will find more problems than with any checklist.' },
  ],
  exercise: {
    task: 'Build Switch, Tabs and Dialog, and use Switch for the theme. Then go through the page with the keyboard only: switch the theme, move through the tabs with the arrow keys, open the dialog, and close it with Escape. The focus must be back on the button that opened it.',
    hint: 'If Escape works only once, your onClose does not set open to false, so React still thinks that the dialog is open.',
    solution: `// ──── src/components/Switch.jsx ────
import { cn } from '../lib/cn'

export function Switch({ checked, onChange, label, className }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'group inline-flex items-center gap-3 rounded-control text-sm focus-ring',
        className,
      )}
    >
      <span className="flex h-6 w-11 items-center rounded-full border border-field-line bg-canvas p-0.5 transition-colors group-aria-checked:border-accent group-aria-checked:bg-accent">
        <span className="size-4 rounded-full bg-field-line transition-transform group-aria-checked:translate-x-5 group-aria-checked:bg-on-accent motion-reduce:transition-none" />
      </span>
      {label}
    </button>
  )
}

// ──── src/components/ThemeToggle.jsx ────
import { useState } from 'react'
import { getTheme, setTheme } from '../lib/theme'
import { Switch } from './Switch'

export function ThemeToggle() {
  const [theme, setCurrent] = useState(getTheme)

  const change = (dark) => {
    const next = dark ? 'dark' : 'light'
    setTheme(next)
    setCurrent(next)
  }

  return <Switch label="Dark theme" checked={theme === 'dark'} onChange={change} />
}

// ──── src/components/Tabs.jsx ────
import { useId, useRef, useState } from 'react'

// items: [{ id, label, content }]
export function Tabs({ label, items, className }) {
  const [active, setActive] = useState(items[0].id)
  const baseId = useId()
  const tabs = useRef({})

  const onKeyDown = (event) => {
    const index = items.findIndex((item) => item.id === active)
    const next = {
      ArrowRight: (index + 1) % items.length,
      ArrowLeft: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setActive(items[next].id)
    tabs.current[items[next].id].focus()
  }

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex gap-1 overflow-x-auto border-b border-line p-1"
      >
        {items.map((item) => (
          <button
            key={item.id}
            ref={(element) => {
              tabs.current[item.id] = element
            }}
            type="button"
            role="tab"
            id={\`\${baseId}-\${item.id}-tab\`}
            aria-controls={\`\${baseId}-\${item.id}-panel\`}
            aria-selected={item.id === active}
            tabIndex={item.id === active ? 0 : -1}
            onClick={() => setActive(item.id)}
            className="shrink-0 rounded-control px-3 py-2 text-sm font-medium text-muted focus-ring hover:text-ink aria-selected:bg-ink/10 aria-selected:text-ink"
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={\`\${baseId}-\${item.id}-panel\`}
          aria-labelledby={\`\${baseId}-\${item.id}-tab\`}
          hidden={item.id !== active}
          tabIndex={0}
          className="rounded-control p-4 text-sm focus-ring"
        >
          {item.content}
        </div>
      ))}
    </div>
  )
}

// ──── src/components/Dialog.jsx ────
import { useEffect, useId, useRef } from 'react'
import { cn } from '../lib/cn'

export function Dialog({ open, onClose, title, className, children }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      className={cn(
        'm-auto w-[calc(100%-2rem)] max-w-md rounded-card border border-line bg-surface p-6 text-ink opacity-0 shadow-xl transition-all transition-discrete duration-200 backdrop:bg-black/50 open:opacity-100 motion-safe:translate-y-2 motion-safe:open:translate-y-0 starting:open:opacity-0 motion-safe:starting:open:translate-y-2',
        className,
      )}
    >
      <h2 id={titleId} className="text-lg font-semibold">
        {title}
      </h2>
      {children}
    </dialog>
  )
}

// ──── src/App.jsx ────
import { useState } from 'react'
import { Alert } from './components/Alert'
import { Badge } from './components/Badge'
import { Button } from './components/Button'
import { Card, CardRow, CardTitle } from './components/Card'
import { Dialog } from './components/Dialog'
import { Field } from './components/Field'
import { Switch } from './components/Switch'
import { Tabs } from './components/Tabs'
import { ThemeToggle } from './components/ThemeToggle'

const VARIANTS = ['primary', 'secondary', 'ghost', 'danger']
const SIZES = ['sm', 'md', 'lg']

function Section({ title, children }) {
  return (
    <section className="grid gap-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function App() {
  const [confirming, setConfirming] = useState(false)
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState()
  const [updates, setUpdates] = useState(true)

  const submit = (event) => {
    event.preventDefault()
    setEmailError(email.includes('@') ? undefined : 'Enter an email address, like ada@example.com.')
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-12 px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">UI kit</h1>
          <p className="mt-1 text-muted">Eight components, two themes, one set of tokens.</p>
        </div>
        <ThemeToggle />
      </header>

      <main className="grid gap-12">
        <Section title="Buttons">
          <Card className="grid gap-4">
            {SIZES.map((size) => (
              <div key={size} className="flex flex-wrap items-center gap-3">
                {VARIANTS.map((variant) => (
                  <Button key={variant} variant={variant} size={size}>
                    {variant} {size}
                  </Button>
                ))}
              </div>
            ))}
            <div>
              <Button disabled>Disabled</Button>
            </div>
          </Card>
        </Section>

        <Section title="Badges and alerts">
          <div className="flex flex-wrap gap-2">
            <Badge>Draft</Badge>
            <Badge tone="accent">New</Badge>
            <Badge tone="success">Paid</Badge>
            <Badge tone="danger">Overdue</Badge>
          </div>
          <Alert title="Your trial ends on Friday">Add a card to keep your projects.</Alert>
          <Alert tone="success" title="Saved">
            Your changes are live.
          </Alert>
        </Section>

        <Section title="Cards that fit their space">
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-2">
              <CardRow>
                <CardTitle>Wide card</CardTitle>
                <Button size="sm">Open</Button>
              </CardRow>
            </Card>
            <Card>
              <CardRow>
                <CardTitle>Narrow card</CardTitle>
                <Button size="sm">Open</Button>
              </CardRow>
            </Card>
          </div>
        </Section>

        <Section title="Form">
          <Card>
            <form noValidate onSubmit={submit} className="grid gap-5">
              <Field
                label="Email"
                type="email"
                autoComplete="email"
                hint="We only use this to sign you in."
                error={emailError}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <Switch label="Send me product updates" checked={updates} onChange={setUpdates} />
              <Button type="submit" className="w-full sm:w-auto sm:justify-self-start">
                Continue
              </Button>
            </form>
          </Card>
        </Section>

        <Section title="Tabs">
          <Card>
            <Tabs
              label="Account"
              items={[
                { id: 'profile', label: 'Profile', content: 'Your name and photo.' },
                { id: 'billing', label: 'Billing', content: 'Your plan and receipts.' },
                { id: 'team', label: 'Team', content: 'People who can edit.' },
              ]}
            />
          </Card>
        </Section>

        <Section title="Dialog">
          <div>
            <Button variant="danger" onClick={() => setConfirming(true)}>
              Delete project
            </Button>
          </div>
          <Dialog
            open={confirming}
            onClose={() => setConfirming(false)}
            title="Delete this project?"
          >
            <p className="mt-2 text-sm text-muted">This removes every file. You cannot undo it.</p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                Keep it
              </Button>
              <Button variant="danger" onClick={() => setConfirming(false)}>
                Delete
              </Button>
            </div>
          </Dialog>
        </Section>
      </main>
    </div>
  )
}`,
  },
}

export const projectShip = {
  id: 'project-ship',
  title: 'Milestone 4: test, publish & present',
  minutes: 60,
  blocks: [
    { t: 'p', text: 'Other people will only use your kit if they trust it. Tests give them a reason to, and a live page lets them see it within ten seconds.' },
    { t: 'h', text: 'Unit tests for the promises' },
    { t: 'code', file: 'src/components/components.test.jsx', code: `test('className on a button overrides its own classes', () => {
  const classes = classesOf(<Button className="rounded-full px-8">Save</Button>)
  expect(classes).toContain('px-8')
  expect(classes).not.toContain('px-4')
  expect(classes).not.toContain('rounded-control')
})` },
    { t: 'p', text: 'Do not test that a button has the class bg-accent in twelve combinations. That only repeats your code. Test what you promise to others: className wins, there is a default, a button does not submit a form by accident, an error is connected to its field.' },
    { t: 'h', text: 'Both themes, checked by a machine' },
    { t: 'code', file: 'e2e/kit.spec.js', code: `for (const theme of ['light', 'dark']) {
  test(\`no accessibility problems in the \${theme} theme\`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])`, explain: [
      'for (const theme of …) — the same test for light and for dark',
      'emulateMedia — pretends that the computer is set to that theme',
      'new AxeBuilder({ page }).analyze() — looks for contrast problems, missing names and wrong roles',
    ]},
    { t: 'p', text: 'Try it out: make --muted two shades lighter and run the test. It fails and names the exact element. This one test protects every colour you will ever change.' },
    { t: 'h', text: 'No surprises on a phone' },
    { t: 'code', file: 'e2e/kit.spec.js', code: `test('nothing sticks out on a phone 360 pixels wide', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'UI kit' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})` },
    { t: 'h', text: 'Publish it' },
    { t: 'p', text: 'Put the checks in .github/workflows/ci.yml so that they run on every pull request. Then connect the repo to Vercel, Netlify or Cloudflare Pages: the build command is npm run build and the output folder is dist.' },
    { t: 'h', text: 'A README for people who build things' },
    { t: 'list', items: [
      'One sentence, the live link, and a picture of both themes next to each other',
      'How to run it, and one short example of using a component',
      'Three decisions and why you made them, such as naming colours after their job',
      'What is missing. Honest limits look better than big claims',
    ]},
    { t: 'h', text: 'Make it yours' },
    { t: 'p', text: 'Change the accent, the font and the corner radius until it does not look like the example any more. It takes ten lines in one file, and that is a good thing to show in an interview. Then add at least one of these:' },
    { t: 'list', items: [
      'A Select or a Menu built on popover',
      'A Toast that is announced to screen readers',
      'A third theme with extra high contrast',
      'Rebuild a page from an earlier lesson with your own components',
    ]},
    { t: 'h', text: 'Talk about it' },
    { t: 'p', text: 'Practise three answers out loud. Why do the components contain no dark:? What happens when two classes conflict? How do you know that it is accessible, and what can the automatic check not tell you?' },
    { t: 'tip', text: 'Use your kit in your next project. "I built it and I use it" is worth more than a kit with thirty components that nobody touches.' },
  ],
  exercise: {
    task: 'Write the unit tests and the browser tests, get all checks green, publish the showcase page and write the README. Then give the link to someone, ask them to switch the theme and delete the project with the keyboard, and fix the first thing that confuses them.',
    hint: 'If axe reports a contrast problem only sometimes, it is looking in the middle of a fade. Wait until the opacity is 1, or turn on reduced motion as the example does.',
    solution: `// ──── src/components/components.test.jsx ────
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { cn } from '../lib/cn'
import { Button } from './Button'
import { Field } from './Field'

const classesOf = (element) =>
  renderToStaticMarkup(element)
    .match(/class="([^"]*)"/)[1]
    .split(' ')

test('cn drops falsy values and lets the last conflicting class win', () => {
  expect(cn('p-2', false, 'p-4')).toBe('p-4')
  expect(cn('text-muted', undefined, 'text-danger')).toBe('text-danger')
})

test('cn knows our own radius names', () => {
  expect(cn('rounded-control', 'rounded-full')).toBe('rounded-full')
})

test('a button is primary and medium unless told otherwise', () => {
  const classes = classesOf(<Button>Save</Button>)
  expect(classes).toContain('bg-accent')
  expect(classes).toContain('h-10')
})

test('className on a button overrides its own classes', () => {
  const classes = classesOf(<Button className="rounded-full px-8">Save</Button>)
  expect(classes).toContain('px-8')
  expect(classes).not.toContain('px-4')
  expect(classes).not.toContain('rounded-control')
})

test('a button does not submit forms by accident', () => {
  expect(renderToStaticMarkup(<Button>Save</Button>)).toContain('type="button"')
})

test('a field links its error to the input', () => {
  const html = renderToStaticMarkup(<Field label="Email" error="Enter an email address." />)
  const id = html.match(/aria-describedby="([^"]+)"/)[1]
  expect(html).toContain(\`<p id="\${id}"\`)
  expect(html).toContain('aria-invalid="true"')
})

// ──── e2e/kit.spec.js ────
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const theme of ['light', 'dark']) {
  test(\`no accessibility problems in the \${theme} theme\`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page.getByLabel('Email')).toHaveAccessibleDescription(/Enter an email address/)
    await page.getByRole('button', { name: 'Delete project' }).click()
    await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1')
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  })
}

test('the theme choice survives a reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await page.getByRole('switch', { name: 'Dark theme' }).press('Space')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('switch', { name: 'Dark theme' })).toBeChecked()
})

test('tabs work with the arrow keys', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Profile' }).press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Billing' })).toBeFocused()
  await expect(page.getByRole('tabpanel')).toHaveText('Your plan and receipts.')
  await page.getByRole('tab', { name: 'Billing' }).press('End')
  await expect(page.getByRole('tab', { name: 'Team' })).toBeFocused()
})

test('the dialog closes with Escape and gives the focus back', async ({ page }) => {
  await page.goto('/')
  const opener = page.getByRole('button', { name: 'Delete project' })
  await opener.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Delete this project?' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(opener).toBeFocused()
})

test('nothing sticks out on a phone 360 pixels wide', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'UI kit' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})

// ──── playwright.config.js ────
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4173' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
})

// ──── .github/workflows/ci.yml ────
name: CI
on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e`,
  },
}
