import { syntaxSelectors, boxModel, unitsDisplay, flexbox, grid, colorsTypography } from './css/basics.js'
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
        syntaxSelectors,
        {
          id: 'cascade-specificity',
          title: 'Cascade, specificity & inheritance',
          minutes: 16,
          blocks: [
            { t: 'p', text: 'The C in CSS stands for cascade: several rules can say something about the same element, and the browser works out which one counts. If your line "does nothing", another rule has usually won. The browser compares three things, in this order: importance, specificity, and which rule comes last.' },
            { t: 'list', items: [
              'Importance — a line with !important beats every normal line. Leave it out of your own code, because the next person then needs one as well',
              'Specificity — how precisely the selector points. From weak to strong: element, class, id, style="…" in the HTML',
              'Order — if both are equal, the rule that comes last wins. This also counts across files, in the order of the link tags',
            ]},
            { t: 'code', lang: 'css', code: `.note { color: #1d4ed8; }
p { color: #64748b; }

.first { background: #fef08a; }
.second { background: #bbf7d0; }`, demo: { html: `<p class="note">Blue: a class beats an element, although p comes later.</p><p class="second first">Green: two classes are equal, so the last rule in the CSS wins.</p>`, height: 125, phone: 130 }, explain: [
              '.note and p — both set the colour of the same paragraph. The class is more specific, so its place does not matter',
              '.first and .second — equally specific, so the order in the CSS decides. The order inside class="second first" means nothing',
            ]},
            { t: 'p', text: 'Rules only fight about the same property. If `.note` sets the colour and `p` sets the margin, the paragraph gets both.' },
            { t: 'h', text: 'Count it like a score' },
            { t: 'p', text: 'Write specificity as three numbers: ids, classes, elements. Compare from left to right, and the first difference decides. Attribute selectors and states such as :hover count as classes.' },
            { t: 'code', lang: 'text', code: `p                      0,0,1
.note                  0,1,0
p.note                 0,1,1
nav a:hover            0,1,2
.menu .item.active     0,3,0
#intro                 1,0,0     beats all of the above
style="…"              beats every selector` },
            { t: 'p', text: 'You never carry over: `.menu .item.active` has three classes, and no number of elements ever beats a single class. Selectors in a list, such as `h1, .note`, are counted one by one.' },
            { t: 'h', text: 'Inheritance, and how to steer it' },
            { t: 'p', text: 'Some properties go down from parent to child by themselves: those of the text, such as `color`, `font-family` and `line-height`. That is why one rule on the body is enough for the whole page. Properties of the box, such as `margin`, `border` and `background`, stay where they are.' },
            { t: 'code', lang: 'css', code: `.box { color: #be123c; font-weight: 700; border: 2px solid; padding: 12px; }
.box a { color: inherit; }
.box small { all: unset; font-size: 0.8rem; }`, demo: { html: `<div class="box">The text colour goes down to <em>this child</em>, but the border does not. A <a href="#">link</a> has its own colour until you say inherit. <small>all: unset starts from zero.</small></div>`, height: 130, phone: 140 }, explain: [
              'inherit — take the value of the parent, also for properties that do not do this by themselves',
              'unset — back to nothing: inherited where that is normal, otherwise the default',
              'a direct rule — always beats an inherited value, however strong the parent\'s selector was',
            ]},
            { t: 'h', text: 'Find out who won' },
            { t: 'p', text: 'Right-click the element and choose Inspect. The Styles tab lists every rule that matches, the strongest at the top, and the lines that lost are crossed out. Hover over a selector to see its three numbers. If your rule is not in the list at all, the selector does not match, and that is another problem.' },
            { t: 'tip', text: 'If you keep adding selectors to win, stop. Give the element one clear class, and keep all your rules at about the same strength. Then only the order matters, and that is easy to follow.' },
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
        boxModel,
        unitsDisplay,
        pseudoClasses,
        pseudoElements,
      ],
    },
    {
      title: 'Layout: flexbox & grid',
      lessons: [
        flexbox,
        flexboxRecipes,
        grid,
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
        colorsTypography,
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
