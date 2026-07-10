export default {
  id: 'tailwind',
  name: 'Tailwind CSS',
  color: 'tailwind',
  emoji: '🌊',
  tagline: 'Design at the speed of thought with utility classes.',
  level: 'Beginner (after CSS) → Intermediate',
  modules: [
    {
      title: 'The utility-first mindset',
      lessons: [
        {
          id: 'setup-philosophy',
          title: 'Setup & philosophy',
          minutes: 10,
          blocks: [
            { t: 'p', text: 'Tailwind flips CSS around: instead of inventing class names and writing rules elsewhere, you compose small single-purpose utilities right in your markup. You already know CSS — Tailwind is just a faster keyboard for it.' },
            { t: 'code', lang: 'bash', code: `# in a Vite project (Tailwind v4)\nnpm install tailwindcss @tailwindcss/vite` },
            { t: 'code', file: 'vite.config.js', code: `import tailwindcss from '@tailwindcss/vite'\nexport default defineConfig({\n  plugins: [react(), tailwindcss()],\n})` },
            { t: 'code', file: 'src/index.css', code: `@import "tailwindcss";` },
            { t: 'code', lang: 'jsx', code: `// same card, two worlds\n// CSS:      .card { padding: 24px; border-radius: 12px; background: white; }\n// Tailwind:\n<div className="p-6 rounded-xl bg-white shadow-md">Hello</div>` },
            { t: 'tip', text: 'Install the "Tailwind CSS IntelliSense" VS Code extension — autocomplete makes the class names learnable in days.' },
          ],
          exercise: {
            task: 'Add Tailwind to a Vite React app and rebuild your ProfileCard using only utility classes.',
            hint: 'p-6, rounded-xl, shadow, bg-*, text-* cover most of it.',
            solution: `<div className="max-w-sm p-6 rounded-xl bg-white shadow-md border border-gray-100">\n  <h2 className="text-xl font-bold text-gray-900">Ada</h2>\n  <p className="text-gray-500">Frontend learner</p>\n</div>`,
          },
        },
        {
          id: 'core-utilities',
          title: 'The core utility vocabulary',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'Most Tailwind you will ever write comes from a small vocabulary. The spacing scale is consistent: 1 unit = 0.25rem = 4px, so p-4 = 16px.' },
            { t: 'list', items: [
              'Spacing: p-4 (padding), px-6 (horizontal), mt-8 (margin-top), gap-4, space-y-2',
              'Type: text-sm/base/lg/xl…, font-bold, text-center, leading-relaxed, tracking-tight',
              'Color: bg-slate-900, text-white, border-gray-200 — shades run 50 (light) → 950 (dark)',
              'Borders: border, border-2, rounded-lg, rounded-full',
              'Effects: shadow-md, opacity-75, blur-sm',
              'Size: w-full, max-w-md, h-screen, min-h-screen, size-10',
            ]},
            { t: 'code', lang: 'jsx', code: `<button className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-semibold shadow hover:bg-indigo-500">\n  Get started\n</button>`, explain: [
              'px-5 — padding on the x-axis (left+right): 5 × 4px = 20px',
              'py-2.5 — padding on the y-axis (top+bottom): 10px',
              'rounded-lg — large border radius on the corners',
              'bg-indigo-600 — background color: indigo family, shade 600 (50 light → 950 dark)',
              'text-white / font-semibold — text color and weight',
              'shadow — a subtle default box-shadow',
              'hover:bg-indigo-500 — a VARIANT: this background only applies while hovered',
            ]},
          ],
          exercise: {
            task: 'Recreate three button variants: primary (solid indigo), secondary (white with border), danger (red) — same padding and radius.',
            hint: 'Keep shared classes identical, vary only bg/text/border.',
            solution: `const base = "px-5 py-2.5 rounded-lg font-semibold"\n<button className={\`\${base} bg-indigo-600 text-white hover:bg-indigo-500\`}>Primary</button>\n<button className={\`\${base} bg-white text-gray-800 border border-gray-300 hover:bg-gray-50\`}>Secondary</button>\n<button className={\`\${base} bg-red-600 text-white hover:bg-red-500\`}>Delete</button>`,
          },
        },
        {
          id: 'flex-grid-tw',
          title: 'Layout utilities: flex & grid',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'Everything you learned in the CSS course maps 1:1 to short class names.' },
            { t: 'code', lang: 'jsx', code: `// navbar: space-between + centered\n<nav className="flex items-center justify-between px-6 py-3">\n\n// perfect centering\n<div className="flex items-center justify-center min-h-screen">\n\n// responsive card grid\n<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">\n\n// sidebar layout\n<div className="flex">\n  <aside className="w-64 shrink-0">…</aside>\n  <main className="flex-1">…</main>\n</div>` },
            { t: 'tip', text: 'flex/grid utilities go on the PARENT, exactly like raw CSS. If a layout misbehaves, check you put them on the right element.' },
          ],
          exercise: {
            task: 'Build a pricing section: three cards in a responsive grid (1 col mobile → 3 cols desktop), middle card visually highlighted.',
            hint: 'Give the middle card a ring: ring-2 ring-indigo-500 scale-105.',
            solution: `<div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-8">\n  <div className="p-6 rounded-xl border">Basic</div>\n  <div className="p-6 rounded-xl border ring-2 ring-indigo-500 md:scale-105 shadow-lg">Pro</div>\n  <div className="p-6 rounded-xl border">Team</div>\n</div>`,
          },
        },
      ],
    },
    {
      title: 'States, responsive & dark mode',
      lessons: [
        {
          id: 'variants',
          title: 'Variants: hover, focus & friends',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'Prefix any utility with a variant to scope it to a state. This is Tailwind\'s superpower: interactive styles without leaving the markup.' },
            { t: 'code', lang: 'jsx', code: `<button className="bg-slate-800 hover:bg-slate-700 active:scale-95\n  focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400\n  transition">\n  Save\n</button>\n\n// style children when the parent is hovered\n<div className="group rounded-xl border p-6 hover:border-sky-400">\n  <h3 className="group-hover:text-sky-400 transition-colors">Card title</h3>\n</div>\n\n// form states\n<input className="border invalid:border-red-500 disabled:opacity-50" />`, explain: [
              'hover: / active: — apply while hovered / while being clicked',
              'active:scale-95 — the button shrinks slightly on press: instant tactile feel',
              'focus-visible:outline-* — keyboard users get a visible ring when they Tab to it (accessibility!)',
              'transition — animates the property changes instead of snapping',
              'group — mark the parent; children can then react with group-hover:*',
              'group-hover:text-sky-400 — the TITLE changes when the CARD is hovered',
              'invalid: / disabled: — style form fields by their real state, zero JS',
            ]},
          ],
          exercise: {
            task: 'Make a card where hovering anywhere lifts the card (shadow + translate) AND slides its arrow icon to the right.',
            hint: 'group on the card, group-hover:translate-x-1 on the arrow.',
            solution: `<a className="group block p-6 rounded-xl border transition hover:-translate-y-1 hover:shadow-lg">\n  <h3 className="font-bold">Read the guide</h3>\n  <span className="inline-block transition-transform group-hover:translate-x-1">→</span>\n</a>`,
          },
        },
        {
          id: 'responsive-dark',
          title: 'Responsive prefixes & dark mode',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'Tailwind is mobile-first: unprefixed classes apply everywhere; sm:/md:/lg:/xl: apply from that width UP. dark: applies when the user prefers dark mode.' },
            { t: 'code', lang: 'jsx', code: `// stack on phones, row on tablets+\n<div className="flex flex-col md:flex-row gap-8">\n\n// scale typography with the viewport\n<h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold">\n\n// hide/show per breakpoint\n<nav className="hidden md:flex">desktop links</nav>\n<button className="md:hidden">☰</button>\n\n// dark mode, per element\n<body className="bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">` },
            { t: 'tip', text: 'Read "md:flex" as "at medium and up, flex". Breakpoints: sm 640, md 768, lg 1024, xl 1280.' },
          ],
          exercise: {
            task: 'Build a hero that is centered text on mobile and a two-column (text + image) layout on md+, with dark-mode colors.',
            hint: 'flex-col md:flex-row, text-center md:text-left.',
            solution: `<section className="flex flex-col md:flex-row items-center gap-10 p-8\n  bg-white dark:bg-slate-950 text-slate-900 dark:text-white">\n  <div className="text-center md:text-left md:flex-1">\n    <h1 className="text-4xl md:text-6xl font-extrabold">Learn faster.</h1>\n    <p className="mt-4 text-slate-500 dark:text-slate-400">One utility at a time.</p>\n  </div>\n  <img className="w-64 md:w-80 rounded-2xl" src="hero.png" alt="App preview" />\n</section>`,
          },
        },
        {
          id: 'design-system',
          title: 'Custom themes & reusable patterns',
          minutes: 14,
          blocks: [
            { t: 'p', text: 'In Tailwind v4 you define design tokens in CSS with @theme — brand colors, fonts, spacing — and utilities are generated from them.' },
            { t: 'code', file: 'index.css', code: `@import "tailwindcss";\n\n@theme {\n  --color-brand: #6d28d9;\n  --color-surface: #0f1117;\n  --font-display: "Space Grotesk", sans-serif;\n}\n\n/* now these exist: bg-brand, text-brand, font-display, etc. */` },
            { t: 'h', text: 'Avoiding class soup' },
            { t: 'list', items: [
              'Repetition in JSX? Extract a React component (<Button variant="primary">), not a CSS class',
              'Compose class strings from variables for variants',
              'Only reach for @apply for tiny, truly global patterns',
            ]},
          ],
          exercise: {
            task: 'Add a custom brand color + display font to @theme, then build a <Button> component with primary/ghost variants using them.',
            hint: 'An object mapping variant → classes keeps it clean.',
            solution: `const variants = {\n  primary: "bg-brand text-white hover:opacity-90",\n  ghost: "bg-transparent border border-brand text-brand hover:bg-brand/10",\n}\nfunction Button({ variant = "primary", children }) {\n  return (\n    <button className={\`px-5 py-2.5 rounded-lg font-semibold transition \${variants[variant]}\`}>\n      {children}\n    </button>\n  )\n}`,
          },
        },
      ],
    },
  ],
}
