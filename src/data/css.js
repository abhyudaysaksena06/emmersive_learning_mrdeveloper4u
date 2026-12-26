import { pseudoClasses, pseudoElements } from './css/selectors.js'
import { flexboxRecipes, gridAreas, overflowStacking } from './css/layout.js'
import { imagesThatFit, fluidSizes, containerQueries, logicalProperties } from './css/screens.js'
import { fontsText, modernColor, backgroundsShadows, formStyling } from './css/polish.js'
import { transforms, loadingMotion, scrollEffects } from './css/motion.js'
import { nestingHas, cascadeLayers, organisingCss, darkTheme, devtoolsCss } from './css/real.js'
import { projectPlan, projectPhone, projectComponents, projectWide, projectPolish } from './css/project.js'

export default {
  id: 'css',
  name: 'CSS',
  color: 'css',
  emoji: '🎨',
  tagline: 'Turn skeletons into beautiful, responsive interfaces.',
  level: 'Beginner → Portfolio project',
  modules: [
    {
      title: 'Selectors & the cascade',
      lessons: [
        {
          id: 'syntax-selectors',
          title: 'Syntax & selectors',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'CSS is a list of rules: a selector (WHO gets styled) and declarations (WHAT changes). Link it from HTML with <link rel="stylesheet" href="styles.css">.' },
            { t: 'code', file: 'styles.css', code: `/* element selector: every <p> */\np { color: #334; line-height: 1.6; }\n\n/* class selector: anything with class="card" — your workhorse */\n.card { padding: 16px; border-radius: 8px; }\n\n/* id selector: one unique element */\n#site-logo { width: 120px; }\n\n/* combinators */\n.card h2 { margin-top: 0; }      /* h2 inside .card */\n.nav > li { display: inline; }   /* direct children only */\na:hover { text-decoration: underline; }  /* state */`, explain: [
              'p { … } — no prefix = element selector: hits every <p> on the page',
              '.card — the dot means class: hits anything with class="card"',
              '#site-logo — the hash means id: hits the single element with that id',
              '.card h2 — the SPACE means "h2 anywhere inside .card" (descendant)',
              '.nav > li — the > means "only li that are DIRECT children of .nav"',
              'a:hover — the colon adds a state: these styles apply only while the mouse is over the link',
            ]},
            { t: 'tip', text: 'Default to classes. Element selectors for global defaults, ids almost never (they fight you on specificity).' },
          ],
          exercise: {
            task: 'Style your HTML page: body font-family sans-serif, h1 a color you like, and a .highlight class that gives any paragraph a yellow background.',
            hint: 'Add class="highlight" to one paragraph in the HTML.',
            solution: `body { font-family: system-ui, sans-serif; }\nh1 { color: #2563eb; }\n.highlight { background: #fef08a; padding: 4px 8px; }`,
          },
        },
        {
          id: 'cascade-specificity',
          title: 'Cascade, specificity & inheritance',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'When two rules target the same element, who wins? Three tie-breakers, in order: importance, specificity, then source order (later wins).' },
            { t: 'list', items: [
              'Specificity ladder (weak → strong): element → class → id → inline style',
              'One class beats any number of element selectors',
              '!important overrides everything — treat it as a code smell',
              'Text properties (color, font) inherit to children; box properties (margin, border) do not',
            ]},
            { t: 'code', lang: 'css', code: `p { color: gray; }          /* specificity: 1 element */\n.note { color: blue; }      /* 1 class — this wins on <p class="note"> */\n\n/* debugging tip: DevTools shows crossed-out losing rules */` },
            { t: 'h', text: 'Count it like a score' },
            { t: 'p', text: 'Write specificity as three numbers: ids, classes, elements. Compare from left to right, and the first difference decides. Attribute selectors and states such as :hover count as classes.' },
            { t: 'code', lang: 'text', code: `p                      0,0,1
.note                  0,1,0
p.note                 0,1,1
nav a:hover            0,1,2
.menu .item.active     0,3,0
#intro                 1,0,0     beats all of the above
style="…"              beats every selector` },
            { t: 'h', text: 'Inheritance, and how to steer it' },
            { t: 'code', lang: 'css', code: `.box { color: #be123c; font-weight: 700; border: 2px solid; padding: 12px; }
.box a { color: inherit; }
.box small { all: unset; font-size: 0.8rem; }`, demo: { html: `<div class="box">The text colour goes down to <em>this child</em>, but the border does not. A <a href="#">link</a> has its own colour until you say inherit. <small>all: unset starts from zero.</small></div>`, height: 130, phone: 160 }, explain: [
              'inherit — take the value of the parent, also for properties that do not do this by themselves',
              'unset — back to nothing: inherited where that is normal, otherwise the default',
              'a direct rule — always beats an inherited value, however strong the parent\'s selector was',
            ]},
            { t: 'tip', text: 'If you are stacking selectors to "win", stop — restructure with a single clear class instead.' },
          ],
          exercise: {
            task: 'Your styles are in the starter, but three of them lose. Without !important, ids or inline styles, make the note blue (#1d4ed8), the active link bold, and the link in the box the same colour as the text around it. Change only selectors, order, or add a line.',
            hint: 'Work out the three numbers for each pair of rules. If the numbers are equal, the later one wins.',
            solution: `/* .note alone is 0,1,0 and .content p is 0,1,1 */
.content p { color: #64748b; }
.content .note { color: #1d4ed8; }

/* equal: 0,1,0 against 0,1,0, so the order decides */
.link { font-weight: 400; }
.active { font-weight: 700; }

/* a link has its own colour from the browser */
.box { color: #be123c; }
.box a { color: inherit; }`,
          },
        },
        {
          id: 'box-model',
          title: 'The box model',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'Every element is a rectangle with four layers: content → padding (inner space) → border → margin (outer space). Half of all CSS confusion is box-model confusion, so master this one diagram.' },
            { t: 'code', lang: 'css', code: `.card {\n  width: 300px;\n  padding: 20px;       /* space INSIDE the border */\n  border: 2px solid #ccc;\n  margin: 16px;        /* space OUTSIDE the border */\n}\n\n/* make width mean "total visible width" — do this in every project */\n* { box-sizing: border-box; }`, explain: [
              'width: 300px — the size of the content area (by default, padding & border are ADDED on top)',
              'padding: 20px — breathing room between the content and the border, on all four sides',
              'border: 2px solid #ccc — thickness, line style, color — in that order',
              'margin: 16px — pushes OTHER elements away; it is outside the visible box',
              '* { box-sizing: border-box } — the * hits every element; border-box makes width include padding+border (sane math)',
            ]},
            { t: 'p', text: 'Without border-box, that card is 300 + 40 + 4 = 344px wide. With it, exactly 300px. This is why every modern reset includes it.' },
          ],
          exercise: {
            task: 'Build a .profile-card: fixed width, visible border, comfortable padding, centered on the page with margin auto.',
            hint: 'margin: 40px auto centers a block element horizontally.',
            solution: `* { box-sizing: border-box; }\n.profile-card {\n  width: 320px;\n  margin: 40px auto;\n  padding: 24px;\n  border: 1px solid #ddd;\n  border-radius: 12px;\n  box-shadow: 0 4px 12px rgba(0,0,0,.08);\n}`,
          },
        },
        {
          id: 'units-display',
          title: 'Units, display & position',
          minutes: 14,
          blocks: [
            { t: 'h', text: 'The units that matter' },
            { t: 'list', items: [
              'px — fixed pixels. Fine for borders and small details',
              'rem — multiples of the root font size (16px default). 1.5rem = 24px. USE THIS for font sizes and spacing — it respects user zoom settings',
              'em — relative to the CURRENT element\'s font size (shifts as it nests — handle with care)',
              '% — relative to the parent element\'s size',
              'vw / vh — 1% of the viewport width/height. 100vh = full screen height',
              'ch — width of the "0" character. max-width: 65ch = perfect reading line length',
            ]},
            { t: 'code', lang: 'css', code: `html { font-size: 16px; }        /* the root */\nh1 { font-size: 2.5rem; }        /* 40px, scales with user settings */\n.hero { min-height: 100vh; }     /* full viewport */\np { max-width: 65ch; }           /* comfortable line length` + ` */` },
            { t: 'h', text: 'display: how an element behaves' },
            { t: 'code', lang: 'css', code: `/* block: full-width, stacks vertically (div, p, h1) */\n/* inline: flows in text, ignores width/height (span, a) */\n/* inline-block: flows in text BUT accepts width/height */\n/* none: removed entirely (also from screen readers) */\nspan.badge { display: inline-block; padding: 2px 10px; }\n.hidden { display: none; }` },
            { t: 'h', text: 'position: taking elements out of the flow' },
            { t: 'code', lang: 'css', code: `.relative-parent { position: relative; }      /* anchor */\n.badge {\n  position: absolute;    /* positions against nearest relative ancestor */\n  top: 8px; right: 8px;\n}\n.navbar {\n  position: sticky;      /* scrolls, then sticks */\n  top: 0;\n}\n.modal { position: fixed; inset: 0; }          /* pinned to the viewport */` },
            { t: 'tip', text: 'The classic pattern: position: relative on the card, position: absolute on the little badge inside it.' },
          ],
          exercise: {
            task: 'Add a "NEW" badge pinned to the top-right corner of your profile card, and make your page header stick to the top while scrolling.',
            hint: 'relative on the card, absolute + top/right on the badge, sticky + top: 0 on the header.',
            solution: `.profile-card { position: relative; }\n.badge {\n  position: absolute; top: 10px; right: 10px;\n  background: #f59e0b; padding: 2px 10px; border-radius: 999px;\n  font-size: 0.75rem;\n}\nheader { position: sticky; top: 0; background: white; }`,
          },
        },
        pseudoClasses,
        pseudoElements,
      ],
    },
    {
      title: 'Layout: flexbox & grid',
      lessons: [
        {
          id: 'flexbox',
          title: 'Flexbox: one-dimensional layout',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'Flexbox arranges children in a row or column and makes the classic nightmares — vertical centering, equal-height columns, space-between navbars — one-liners. Set display:flex on the PARENT; the children obey.' },
            { t: 'code', lang: 'css', code: `.navbar {\n  display: flex;\n  justify-content: space-between;  /* main axis distribution */\n  align-items: center;             /* cross axis alignment */\n  gap: 16px;                       /* space between children */\n}\n\n/* the holy grail: perfect centering */\n.hero {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  min-height: 60vh;\n}\n\n.sidebar { flex: 0 0 240px; }  /* fixed 240px */\n.content { flex: 1; }          /* take the rest */`, explain: [
              'display: flex — goes on the PARENT; its direct children now line up in a row',
              'justify-content: space-between — first child hugs the left, last hugs the right, space spreads between',
              'align-items: center — vertically centers the children (in a row layout)',
              'gap: 16px — even spacing between children, no margin hacks needed',
              'min-height: 60vh — at least 60% of the screen height, so centering has room to show',
              'flex: 0 0 240px — don\'t grow, don\'t shrink, stay exactly 240px',
              'flex: 1 — soak up ALL remaining space (the classic sidebar/content pair)',
            ]},
            { t: 'list', items: [
              'justify-content → main axis (row: horizontal)',
              'align-items → cross axis (row: vertical)',
              'flex-direction: column flips the axes',
              'flex-wrap: wrap lets items flow to new lines',
            ]},
            { t: 'tip', text: 'Play Flexbox Froggy (flexboxfroggy.com) — 24 levels that burn these properties into memory.' },
          ],
          exercise: {
            task: 'Build a navbar: logo left, three links right, everything vertically centered, with gap between the links.',
            hint: 'Two flex containers: the bar, and the link group inside it.',
            solution: `.navbar { display: flex; justify-content: space-between; align-items: center; padding: 12px 24px; }\n.nav-links { display: flex; gap: 20px; list-style: none; }`,
          },
        },
        flexboxRecipes,
        {
          id: 'grid',
          title: 'Grid: two-dimensional layout',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'Grid controls rows AND columns at once — perfect for page layouts, photo galleries, and dashboards. Flexbox for a line of things, Grid for a grid of things.' },
            { t: 'code', lang: 'css', code: `.gallery {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);  /* three equal columns */\n  gap: 16px;\n}\n\n/* THE responsive gallery — no media queries needed */\n.gallery-auto {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n}\n\n/* span cells */\n.featured { grid-column: span 2; }` },
            { t: 'p', text: 'fr means "fraction of free space". minmax(220px, 1fr) means: at least 220px, grow to fill. auto-fit packs as many columns as fit — cards reflow as the window resizes.' },
          ],
          exercise: {
            task: 'Build a 6-card gallery that shows 3 columns on desktop and reflows automatically on narrow windows, with the first card spanning 2 columns.',
            hint: 'auto-fit + minmax does the reflow; span 2 on card one, but only on screens wide enough for two columns.',
            solution: `.gallery {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n  max-width: 900px;   /* room for 3 columns, not 4 */\n  margin: 0 auto;\n}\n\n/* span only when two columns fit: on a phone, span 2 would\n   force a second column and push the page sideways */\n@media (min-width: 520px) {\n  .gallery .card:first-child { grid-column: span 2; }\n}`,
          },
        },
        gridAreas,
        overflowStacking,
      ],
    },
    {
      title: 'Every screen & every place',
      lessons: [
        {
          id: 'responsive',
          title: 'Responsive design & media queries',
          minutes: 16,
          blocks: [
            { t: 'p', text: 'Design mobile-first: write base styles for small screens, then add media queries that enhance layouts as space grows.' },
            { t: 'code', lang: 'css', code: `/* base = mobile */\n.layout { display: grid; gap: 24px; }\n\n/* tablet and up */\n@media (min-width: 768px) {\n  .layout { grid-template-columns: 240px 1fr; }\n}\n\n/* desktop and up */\n@media (min-width: 1100px) {\n  .layout { grid-template-columns: 240px 1fr 300px; }\n}`, explain: [
              '.layout base rule — what phones get: a single column with gaps (no media query needed)',
              '@media (min-width: 768px) — "from 768px wide and up, ALSO apply what\'s inside"',
              'grid-template-columns: 240px 1fr — two columns appear: fixed sidebar + flexible content',
              'second @media — wider screens stack another rule on top: now three columns',
              'order matters — later rules win, so write mobile first, then widen',
            ]},
            { t: 'list', items: [
              'Use relative units: rem for type/spacing, % / fr for widths',
              'max-width: 100% on images stops overflow',
              'Test with DevTools device toolbar (Ctrl+Shift+M)',
            ]},
            { t: 'h', text: 'Where to put the breakpoints' },
            { t: 'p', text: 'Do not collect the sizes of phones and tablets, because there are hundreds. Start narrow, make the window wider, and add a breakpoint where your content begins to look bad. Most pages need two or three.' },
            { t: 'h', text: 'More than width' },
            { t: 'code', lang: 'css', code: `/* the short way to write it, supported everywhere since 2023 */
@media (width >= 768px) { … }
@media (400px <= width < 768px) { … }

/* only devices with a real mouse */
@media (hover: hover) {
  .card:hover { translate: 0 -4px; }
}

/* what the visitor has asked for */
@media (prefers-color-scheme: dark) { … }
@media (prefers-reduced-motion: reduce) { … }

/* on paper */
@media print {
  nav, .button { display: none; }
}`, explain: [
              'width >= 768px — the same as min-width: 768px, and easier to read',
              'hover: hover — a phone keeps a hover effect after a tap, which looks stuck. This avoids it',
              'prefers-… — settings of the device. Follow them without being asked',
              'print — invoices, recipes and tickets still get printed',
            ]},
            { t: 'h', text: 'Often you need no media query at all' },
            { t: 'code', lang: 'css', code: `.grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(150px, 100%), 1fr)); }
.grid > * { background: #e0f2fe; padding: 16px; border-radius: 8px; }`, demo: { html: `<div class="grid"><div>One</div><div>Two</div><div>Three</div><div>Four</div></div>`, height: 150, phone: 280 } },
            { t: 'p', text: 'Let the content flow by itself first: grid with auto-fit, flex-wrap and max-width. Use media queries only for what really has to change, such as a sidebar that moves.' },
            { t: 'tip', text: 'Nothing works if the viewport line is missing in the HTML. If your phone shows a tiny version of the desktop page, look there first.' },
          ],
          exercise: {
            task: 'Make your profile card page responsive: card full-width (with side padding) under 480px, fixed 320px above.',
            hint: 'Base style = full width; the media query adds the fixed width.',
            solution: `* { box-sizing: border-box; }\n.profile-card { width: 100%; margin: 24px auto; padding: 24px; }\nbody { padding: 0 16px; }\n@media (min-width: 480px) {\n  .profile-card { width: 320px; }\n}`,
          },
        },
        imagesThatFit,
        fluidSizes,
        containerQueries,
        logicalProperties,
      ],
    },
    {
      title: 'Colour, type & forms',
      lessons: [
        {
          id: 'colors-typography',
          title: 'Custom properties, color & type',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'CSS variables (custom properties) keep your design consistent and make theme changes one-line edits.' },
            { t: 'code', lang: 'css', code: `:root {\n  --brand: #6366f1;\n  --surface: #ffffff;\n  --text: #1e293b;\n  --radius: 10px;\n}\n\n.button {\n  background: var(--brand);\n  border-radius: var(--radius);\n}\n\n/* dark theme: flip the tokens, everything follows */\n@media (prefers-color-scheme: dark) {\n  :root { --surface: #0f172a; --text: #e2e8f0; }\n}` },
            { t: 'list', items: [
              'Type scale: pick sizes deliberately (e.g. 14, 16, 20, 28, 40px) — use rem',
              'line-height ~1.5–1.7 for body text; tighter (~1.1) for big headings',
              'Limit line length: max-width: 65ch on paragraphs',
            ]},
          ],
          exercise: {
            task: 'Refactor your page to use CSS variables for brand color, text color, and radius, then change the whole theme by editing :root once.',
            hint: 'Define in :root, consume with var(--name).',
            solution: `:root { --brand: #0ea5e9; --text: #17233a; --radius: 12px; }\nh1 { color: var(--brand); }\nbody { color: var(--text); }\n.profile-card { border-radius: var(--radius); }`,
          },
        },
        fontsText,
        modernColor,
        backgroundsShadows,
        formStyling,
      ],
    },
    {
      title: 'Motion',
      lessons: [
        {
          id: 'transitions-animations',
          title: 'Transitions & keyframe animations',
          minutes: 16,
          blocks: [
            { t: 'p', text: 'Transitions animate property changes between states (hover, focus). Keyframes define multi-step animations that run on their own.' },
            { t: 'code', lang: 'css', code: `.button {\n  transition: transform .15s ease, box-shadow .15s ease;\n}\n.button:hover {\n  transform: translateY(-2px);\n  box-shadow: 0 6px 16px rgba(0,0,0,.15);\n}\n\n@keyframes fade-up {\n  from { opacity: 0; transform: translateY(12px); }\n  to   { opacity: 1; transform: translateY(0); }\n}\n.card { animation: fade-up .5s ease both; }\n\n/* always respect users who opt out of motion */\n@media (prefers-reduced-motion: reduce) {\n  * { animation: none; transition: none; }\n}` },
            { t: 'h', text: 'Feel the difference' },
            { t: 'code', lang: 'css', code: `.b { transition: translate 0.6s; }
.ease-out { transition-timing-function: ease-out; }
.linear   { transition-timing-function: linear; }
.bouncy   { transition-timing-function: cubic-bezier(.3, 1.8, .5, 1); }

.track:hover .b { translate: 180px 0; }`, demo: { html: `<style>.b{background:#0369a1;color:#fff;padding:8px 12px;width:80px;margin-bottom:8px;border-radius:6px}</style><div class="track" style="border:1px dashed #94a3b8;padding:10px;max-width:340px"><div class="b ease-out">ease-out</div><div class="b linear">linear</div><div class="b bouncy">bouncy</div>Hover here</div>`, height: 210 }, explain: [
              'transition: what, how long — a third value sets the easing, a fourth the delay',
              'ease-out — starts fast and slows down. The best choice for most reactions',
              'linear — even speed. It looks mechanical, so keep it for spinners and progress',
              'cubic-bezier(…) — your own curve. A value above 1 shoots past the end and comes back',
            ]},
            { t: 'h', text: 'What can be animated' },
            { t: 'list', items: [
              'Everything with values in between: colours, sizes, opacity, transforms and shadows',
              'Not display. An element that goes from none to block appears at once. Fade it with opacity and visibility instead',
              'Not height: auto in most browsers. A known trick is a grid row that grows from 0fr to 1fr',
              'Say what changes: transition: opacity .2s. With all, you also animate things by accident',
            ]},
            { t: 'p', text: 'Motion should explain something: where a panel came from, that a button was pressed, that something was added. If it only decorates, use less of it.' },
            { t: 'tip', text: 'Animate only transform and opacity when possible — they are GPU-cheap and stay smooth at 60fps.' },
          ],
          exercise: {
            task: 'Give your card a hover lift (transform + shadow with transition) and a fade-up entrance animation.',
            hint: 'transition lives on the base state, not on :hover.',
            solution: `.profile-card {\n  animation: fade-up .5s ease both;\n  transition: transform .15s ease, box-shadow .15s ease;\n}\n.profile-card:hover {\n  transform: translateY(-4px);\n  box-shadow: 0 12px 24px rgba(0,0,0,.12);\n}`,
          },
        },
        transforms,
        loadingMotion,
        scrollEffects,
      ],
    },
    {
      title: 'CSS for real projects',
      lessons: [
        nestingHas,
        cascadeLayers,
        organisingCss,
        darkTheme,
        devtoolsCss,
      ],
    },
    {
      title: 'Final project: rebuild a landing page',
      lessons: [
        projectPlan,
        projectPhone,
        projectComponents,
        projectWide,
        projectPolish,
      ],
    },
  ],
}
