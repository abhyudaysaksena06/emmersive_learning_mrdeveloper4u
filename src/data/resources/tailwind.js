import { tailwindDocs } from './sites.js'

export default {
  cheats: [
    {
      title: 'Spacing and size',
      rows: [
        ['p-4', 'Padding of 1rem. One step is 0.25rem.'],
        ['px-6 py-3', 'Left and right / top and bottom'],
        ['mt-8 mx-auto', 'Space above / centred'],
        ['gap-4', 'Space between flex or grid children'],
        ['w-full max-w-md', 'As wide as possible, up to 28rem'],
        ['size-10', 'Width and height together'],
        ['min-h-screen', 'At least as tall as the screen'],
      ],
    },
    {
      title: 'Text',
      rows: [
        ['text-sm text-base text-xl', 'Text size'],
        ['font-medium font-bold', 'Text weight'],
        ['leading-relaxed tracking-tight', 'Space between lines / between letters'],
        ['text-center text-balance', 'Centred / even lines in a heading'],
        ['truncate', 'One line, ending in … when it is too long'],
      ],
    },
    {
      title: 'Colour and shape',
      rows: [
        ['bg-indigo-600 text-white', 'Background and text. Shades run from 50 (light) to 950 (dark).'],
        ['bg-black/50', 'A colour at half strength'],
        ['border border-gray-200', 'A thin grey border'],
        ['rounded-lg rounded-full', 'Rounded corners / a circle or pill'],
        ['shadow-md', 'A medium shadow'],
      ],
    },
    {
      title: 'Layout',
      rows: [
        ['flex items-center justify-between', 'A row, with its ends pushed apart'],
        ['flex-1', 'Takes the space that is left'],
        ['grid grid-cols-3 gap-6', 'Three equal columns'],
        ['col-span-2', 'Stretches across two columns'],
        ['relative absolute inset-0', 'Position a child over its parent'],
        ['hidden md:block', 'Hidden on phones, shown from 48rem up'],
      ],
    },
    {
      title: 'States and screens',
      rows: [
        ['hover:bg-indigo-500', 'While the pointer is over it'],
        ['focus-visible:outline-2', 'When reached with the keyboard'],
        ['disabled:opacity-50', 'When it is disabled'],
        ['group and group-hover:underline', 'Change a child when its parent is hovered'],
        ['peer and peer-invalid:block', 'Change an element from the state of the one before it'],
        ['md: lg: xl:', 'From this screen width up. No prefix means every size.'],
        ['dark:bg-gray-900', 'In dark mode'],
        ['motion-reduce:transition-none', 'For people who prefer less motion'],
      ],
    },
    {
      title: 'Your own design',
      rows: [
        ['@import "tailwindcss";', 'The only line Tailwind v4 needs in your CSS'],
        ['@theme { --color-brand: #6d28d9; }', 'Creates bg-brand, text-brand and the rest'],
        ['w-[37rem]', 'A one-off value. If you use it twice, put it in the theme.'],
        ['@utility card { … }', 'Makes a class of your own that works with hover: and md:'],
      ],
    },
  ],
  fixes: [
    {
      see: 'No Tailwind class does anything.',
      why: 'The plugin or the import is missing, or the CSS file is never loaded.',
      fix: 'Check for `tailwindcss()` in `vite.config.js`, `@import "tailwindcss";` in your CSS, and an import of that CSS file in `main.jsx`. Then restart the server.',
      url: tailwindDocs('installation/using-vite'),
    },
    {
      see: '`bg-${color}-500` does not work.',
      why: 'Tailwind reads your files as plain text and only makes classes it can see in full.',
      fix: 'Write whole class names: `const colors = { red: "bg-red-500", blue: "bg-blue-500" }`.',
      url: tailwindDocs('detecting-classes-in-source-files'),
    },
    {
      see: 'I have p-4 and p-8 on one element, and the wrong one wins.',
      why: 'The order in `className` does not matter. The order in the generated CSS does.',
      fix: 'Use only one of them at a time. For components that accept extra classes, use `tailwind-merge`.',
      url: tailwindDocs('styling-with-utility-classes'),
    },
    {
      see: 'My heading looks like normal text.',
      why: 'Tailwind removes the browser’s own styles for headings and lists.',
      fix: 'Add your own, such as `text-2xl font-bold`. For lists, `list-disc pl-5`.',
      url: tailwindDocs('preflight'),
    },
    {
      see: 'sm: does not work on my phone.',
      why: '`sm:` means 40rem and wider, not small screens.',
      fix: 'Style the phone with no prefix, then add `sm:` and `md:` for wider screens.',
      url: tailwindDocs('responsive-design'),
    },
    {
      see: 'My tailwind.config.js is ignored.',
      why: 'Version 4 is set up in CSS. Older tutorials use the file.',
      fix: 'Move your colours and fonts into `@theme { }` in your CSS.',
      url: tailwindDocs('theme'),
    },
    {
      see: 'My dark mode button does nothing.',
      why: '`dark:` follows the computer’s setting unless you change it.',
      fix: 'Add `@custom-variant dark (&:where(.dark, .dark *));` to your CSS, then put the class `dark` on `<html>` with your button.',
      url: tailwindDocs('dark-mode'),
    },
  ],
  links: [
    { kind: 'Look it up', title: 'Tailwind docs', url: tailwindDocs('styling-with-utility-classes'), note: 'Press Ctrl+K, or Cmd+K on a Mac, and type the CSS property you know to find its class.' },
    { kind: 'Look it up', title: 'Tailwind colours', url: tailwindDocs('colors'), note: 'Every colour and shade on one page.' },
    { kind: 'Practise', title: 'Tailwind Play', url: 'https://play.tailwindcss.com/', note: 'Try classes in the browser with nothing to install, and share a link.' },
    { kind: 'Practise', title: 'Frontend Mentor', url: 'https://www.frontendmentor.io/challenges', note: 'Professional designs to build. Filter by free. Some need a paid plan.' },
    { kind: 'Tools', title: 'Editor setup', url: tailwindDocs('editor-setup'), note: 'Class suggestions as you type, and automatic class order.' },
    { kind: 'Tools', title: 'WebAIM contrast checker', url: 'https://webaim.org/resources/contrastchecker/', note: 'Check the colours you pick. Light grey text often fails.' },
    { kind: 'Go further', title: 'shadcn/ui', url: 'https://ui.shadcn.com/docs', note: 'Accessible React components built with Tailwind. You copy the code and own it.' },
    { kind: 'Go further', title: 'Upgrade guide', url: tailwindDocs('upgrade-guide'), note: 'What changed in version 4. Useful when an old tutorial does not work.' },
  ],
  projects: [
    {
      title: 'A set of buttons', level: 'Starter',
      brief: 'One Button component with a few looks and sizes, shown together on one page.',
      must: ['Three looks and three sizes, chosen with props', 'Hover, focus, active and disabled states', 'No class name built from pieces', 'Readable contrast on every look'],
      stretch: 'Add a loading state that keeps the button the same width.',
    },
    {
      title: 'A pricing page', level: 'Next step',
      brief: 'Three plans, a switch between monthly and yearly, and answers to common questions.',
      must: ['One column on phones and three on wide screens', 'Brand colours and font defined in @theme', 'A dark version that is as readable as the light one', 'The best plan stands out by more than its colour'],
      stretch: 'Make the switch work with only the keyboard.',
    },
    {
      title: 'A small design system', level: 'Portfolio',
      brief: 'Eight reusable components that you would be happy to use in your next project.',
      must: ['Button, field, select, card, badge, alert, dialog and tabs', 'Every colour comes from the theme', 'Light and dark themes, with a switch that remembers', 'A page that shows every component in every state', 'Checked with the keyboard and with less motion'],
      stretch: 'Rebuild one of your older projects with it.',
    },
  ],
  lessons: {
    'setup-philosophy': [['Tailwind: install with Vite', tailwindDocs('installation/using-vite')], ['Tailwind: editor setup', tailwindDocs('editor-setup')]],
    'core-utilities': [['Tailwind: styling with utility classes', tailwindDocs('styling-with-utility-classes')], ['Tailwind: colours', tailwindDocs('colors')]],
    'flex-grid-tw': [['Tailwind: grid columns', tailwindDocs('grid-template-columns')], ['Tailwind: justify content', tailwindDocs('justify-content')]],
    variants: [['Tailwind: hover, focus and other states', tailwindDocs('hover-focus-and-other-states')]],
    'responsive-dark': [['Tailwind: responsive design', tailwindDocs('responsive-design')], ['Tailwind: dark mode', tailwindDocs('dark-mode')]],
    'design-system': [['Tailwind: theme variables', tailwindDocs('theme')], ['Tailwind: adding custom styles', tailwindDocs('adding-custom-styles')]],
  },
}
