import { mdn, mdnLearn } from './sites.js'

const property = (name) => mdn(`Web/CSS/Reference/Properties/${name}`)

export default {
  cheats: [
    {
      title: 'Selectors',
      rows: [
        ['.card', 'Every element with class="card"'],
        ['nav a', 'Every link anywhere inside a nav'],
        ['nav > a', 'Only links directly inside a nav'],
        ['a:hover', 'A link while the pointer is over it'],
        ['button:focus-visible', 'A button reached with the keyboard'],
        ['li:nth-child(2)', 'The second item in a list'],
        ['.card:has(img)', 'A card that contains a picture'],
        ['.price::before', 'Extra content added by CSS. It needs the content property.'],
      ],
    },
    {
      title: 'Which rule wins',
      rows: [
        ['style="…"', 'Beats every selector below'],
        ['#menu', 'An id beats any number of classes'],
        ['.menu', 'A class beats any number of tag names'],
        ['nav', 'A tag name is the weakest'],
        ['Same strength', 'The rule written last wins'],
      ],
    },
    {
      title: 'Box and size',
      rows: [
        ['box-sizing: border-box', 'Makes width include the padding and border. Set it on everything.'],
        ['padding / margin', 'Space inside the border / space outside it'],
        ['margin-inline: auto', 'Centres a block that has a width'],
        ['max-width: 65ch', 'Keeps lines of text easy to read'],
        ['rem', 'Follows the text size the visitor chose. 1rem is usually 16px.'],
        ['clamp(1.5rem, 5vw, 3rem)', 'A size that grows with the screen, between two limits'],
      ],
    },
    {
      title: 'Flexbox: one row or column',
      rows: [
        ['display: flex', 'Puts the children in a row. Goes on the parent.'],
        ['gap: 1rem', 'Space between the children'],
        ['justify-content: space-between', 'Spreads the children along the row'],
        ['align-items: center', 'Lines the children up across the row'],
        ['flex-wrap: wrap', 'Lets children move to a new line'],
        ['flex: 1', 'Lets a child take the space that is left'],
      ],
    },
    {
      title: 'Grid: rows and columns',
      rows: [
        ['grid-template-columns: 1fr 2fr', 'Two columns, the second twice as wide'],
        ['repeat(auto-fit, minmax(16rem, 1fr))', 'As many columns as fit, with no media query'],
        ['grid-column: 1 / -1', 'Stretches an item across every column'],
        ['place-items: center', 'Centres the content of every cell both ways'],
      ],
    },
    {
      title: 'Screens, colour and motion',
      rows: [
        ['@media (width >= 48rem) { }', 'Rules for wider screens. Write the phone version first.'],
        ['@media (prefers-color-scheme: dark) { }', 'Rules for people who use dark mode'],
        ['@media (prefers-reduced-motion: reduce) { }', 'Turn animation off for people who ask for less'],
        ['--brand: #6d28d9', 'Names a value. Use it with var(--brand).'],
        ['transition: transform 0.2s', 'Makes a change smooth'],
      ],
    },
  ],
  fixes: [
    {
      see: 'My CSS does nothing at all.',
      why: 'The stylesheet is not linked, or its path is wrong.',
      fix: 'Open DevTools, then the Network tab, and reload. A red `style.css` means the path in `<link rel="stylesheet" href="…">` is wrong.',
    },
    {
      see: 'One rule is ignored, and DevTools shows it crossed out.',
      why: 'Another rule is stronger, or comes later.',
      fix: 'Click the element in DevTools and look at the rule above the crossed-out one. Make your selector match its strength before you reach for `!important`.',
    },
    {
      see: 'One rule is ignored, with a warning triangle next to it.',
      why: 'There is a spelling mistake, a missing semicolon on the line before, or a value that is not allowed.',
      fix: 'Hover over the triangle in DevTools. It names the problem.',
    },
    {
      see: 'The page scrolls sideways on a phone.',
      why: 'Something is wider than the screen, often a picture or a fixed width.',
      fix: 'Add `img { max-width: 100%; height: auto; }` and swap `width: 600px` for `max-width: 600px`. To find the culprit, add `* { outline: 1px solid red; }` for a moment.',
    },
    {
      see: 'height: 100% does nothing.',
      why: 'A percentage height needs a parent that has a height of its own.',
      fix: 'For a full screen, use `min-height: 100dvh`. Otherwise let the content or the grid set the height.',
    },
    {
      see: 'z-index does not bring my element to the front.',
      why: 'It only works on positioned, flex and grid items, and it cannot escape its parent’s layer.',
      fix: 'Add `position: relative`. If that is not enough, look for a parent with its own `z-index`, `transform` or `opacity`, and raise that one.',
    },
    {
      see: 'Flexbox will not centre my item from top to bottom.',
      why: 'The parent is only as tall as its content, so there is no spare room.',
      fix: 'Give the parent a height, such as `min-height: 100dvh`, along with `align-items: center`.',
    },
    {
      see: 'The space between two blocks is smaller than both margins added together.',
      why: 'Margins above and below blocks merge, and the bigger one wins.',
      fix: 'Make the parent a flex or grid container and use `gap`.',
    },
    {
      see: 'position: sticky does not stick.',
      why: 'There is no `top` value, or a parent has `overflow: hidden`.',
      fix: 'Add `top: 0`, then check each parent for `overflow`.',
    },
  ],
  links: [
    { kind: 'Look it up', title: 'MDN: all CSS properties', url: mdn('Web/CSS/Reference/Properties'), note: 'Every property with live examples.' },
    { kind: 'Look it up', title: 'CSS-Tricks: guide to flexbox', url: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/', note: 'The picture guide many developers keep open while they work.' },
    { kind: 'Look it up', title: 'CSS-Tricks: guide to grid', url: 'https://css-tricks.com/complete-guide-css-grid-layout/', note: 'The same idea, for grid.' },
    { kind: 'Look it up', title: 'MDN: layout cookbook', url: mdn('Web/CSS/How_to/Layout_cookbook'), note: 'Ready recipes for cards, columns, centring and more.' },
    { kind: 'Practise', title: 'Flexbox Froggy', url: 'https://flexboxfroggy.com/', note: 'A free game that teaches flexbox.' },
    { kind: 'Practise', title: 'Grid Garden', url: 'https://codepip.com/games/grid-garden/', note: 'A free game that teaches grid.' },
    { kind: 'Practise', title: 'CSS Battle', url: 'https://cssbattle.dev/', note: 'Copy a picture using as little CSS as you can.' },
    { kind: 'Practise', title: 'Frontend Mentor', url: 'https://www.frontendmentor.io/challenges', note: 'Professional designs to build. Filter by free. Some need a paid plan.' },
    { kind: 'Tools', title: 'WebAIM contrast checker', url: 'https://webaim.org/resources/contrastchecker/', note: 'Check that your text is readable. Aim for at least 4.5 to 1.' },
    { kind: 'Tools', title: 'Chrome DevTools: CSS', url: 'https://developer.chrome.com/docs/devtools/css', note: 'Find out why a rule wins or loses, and try changes live.' },
    { kind: 'Go further', title: 'web.dev: Learn CSS', url: 'https://web.dev/learn/css', note: 'A free course from the Chrome team, with a quiz on each topic.' },
  ],
  projects: [
    {
      title: 'A business card on screen', level: 'Starter',
      brief: 'One card for yourself, centred on the page, that looks good at any size.',
      must: ['Colours and spacing kept in custom properties', 'Text contrast of at least 4.5 to 1', 'A clear focus style on every link', 'No sideways scrolling at 320 pixels wide'],
      stretch: 'Add a dark version with prefers-color-scheme.',
    },
    {
      title: 'A photo gallery', level: 'Next step',
      brief: 'A gallery of your own photos that changes its number of columns by itself.',
      must: ['A grid with auto-fit and minmax, and no media query for the columns', 'Photos of different shapes that never look squashed', 'A gentle hover effect that keyboard users also get', 'Motion turned off for people who prefer less of it'],
      stretch: 'Make the first photo bigger on wide screens without breaking phones.',
    },
    {
      title: 'Rebuild a landing page', level: 'Portfolio',
      brief: 'Choose a landing page you admire, take a screenshot and rebuild it from scratch. Use your own words and pictures.',
      must: ['Built for phones first, then wider screens', 'Works at 320, 768 and 1280 pixels', 'Semantic HTML with no div where a real tag exists', 'No framework and no copied code', 'A README that credits the original and says what you learned'],
      stretch: 'Overlay your version on the screenshot and fix spacing until they match.',
    },
  ],
  lessons: {
    'syntax-selectors': [['MDN: basic selectors', mdnLearn('Core/Styling_basics/Basic_selectors')], ['MDN: combinators', mdnLearn('Core/Styling_basics/Combinators')]],
    'cascade-specificity': [['MDN: handling conflicts', mdnLearn('Core/Styling_basics/Handling_conflicts')]],
    'units-display': [['MDN: values and units', mdnLearn('Core/Styling_basics/Values_and_units')], ['MDN: positioning', mdnLearn('Core/CSS_layout/Positioning')]],
    'box-model': [['MDN: the box model', mdnLearn('Core/Styling_basics/Box_model')]],
    flexbox: [['Practise: Flexbox Froggy', 'https://flexboxfroggy.com/'], ['CSS-Tricks: guide to flexbox', 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/']],
    grid: [['Practise: Grid Garden', 'https://codepip.com/games/grid-garden/'], ['MDN: basic ideas of grid', mdn('Web/CSS/Guides/Grid_layout/Basic_concepts')]],
    responsive: [['MDN: responsive design', mdnLearn('Core/CSS_layout/Responsive_Design')], ['MDN: media queries', mdnLearn('Core/CSS_layout/Media_queries')]],
    'colors-typography': [['MDN: styling text', mdnLearn('Core/Text_styling/Fundamentals')], ['WebAIM contrast checker', 'https://webaim.org/resources/contrastchecker/']],
    'transitions-animations': [['MDN: using CSS animations', mdn('Web/CSS/Guides/Animations/Using')], ['MDN: transition', property('transition')]],
  },
}
