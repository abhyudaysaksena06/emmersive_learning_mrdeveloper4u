import { firstPage, textLinksImages, attributesDivs, forms, accessibility } from './html/basics.js'
import { linksPaths, textMeaning } from './html/foundations.js'
import { formData, formControls, formValidation, formErrors } from './html/forms.js'
import { accessibleTables, responsiveImages, figuresEmbeds, svgIcons } from './html/media.js'
import { detailsDisclosure, dialogPopover } from './html/interactive.js'
import { ariaNames, skipLinks } from './html/access.js'
import { searchData, fastLoading, checkValidate, publish } from './html/ready.js'
import { projectPlan, projectHome, projectSessions, projectForm, projectLaunch } from './html/project.js'

export default {
  id: 'html',
  name: 'HTML',
  color: 'html',
  emoji: '🧱',
  tagline: 'The skeleton of every web page — structure and meaning.',
  level: 'Absolute Beginner → Published website',
  modules: [
    {
      title: 'Foundations',
      lessons: [
        firstPage,
        textLinksImages,
        linksPaths,
        attributesDivs,
        textMeaning,
        {
          id: 'semantic-html',
          title: 'Semantic HTML: divs are a last resort',
          minutes: 16,
          blocks: [
            { t: 'p', text: 'You could build a whole page out of divs, and it would look the same. But a div says nothing about what is in it. HTML also has elements with a meaning, and they give you things for free: screen readers can jump to them, search engines understand your page better, and you find your way back in your own code.' },
            { t: 'code', lang: 'html', code: `<div class="header">…</div>
<div class="menu">…</div>
<div class="content">…</div>
<div class="footer">…</div>

<!-- the same page, with meaning -->
<header>…</header>
<nav>…</nav>
<main>…</main>
<footer>…</footer>`, explain: [
              'class="menu" — only you know that this is a menu. To the browser it is a word like any other',
              '<nav> — the browser knows it too, and tells it to everybody who needs to know',
              '<header>, <main>, <footer> — they look like a div, because meaning and looks are separate. You still style them with CSS',
            ]},
            { t: 'p', text: 'Ask yourself what the content is. If there is an element for the answer, use it. Take a div when the answer is "nothing, I only need a box".' },
            { t: 'h', text: 'A whole page, with every part in its place' },
            { t: 'code', lang: 'html', code: `<body>
  <header>
    <a href="/">Night Owl Books</a>
    <nav aria-label="Main">…</nav>
  </header>

  <main>
    <h1>Our reading club</h1>
    <article>
      <h2>January: crime novels</h2>
      <p>We meet on the last Thursday of the month.</p>
    </article>
    <article>
      <h2>February: poetry</h2>
      <p>Bring a poem you love.</p>
    </article>
    <aside>Members get 10% off all club books.</aside>
  </main>

  <footer>
    <address>12 Mill Street, <a href="mailto:hi@example.com">hi@example.com</a></address>
  </footer>
</body>`, explain: [
              '<header> — the top of the page. An article may have a header of its own as well',
              '<main> — the content that is unique to this page. Exactly one, and never inside header or footer',
              '<article> — would still make sense on its own, for example in a feed reader or a search result',
              '<aside> — related, but the page is complete without it',
              '<address> — contact details of the people behind the page, not just any address',
            ]},
            { t: 'p', text: 'Reader mode in your browser, which shows only the text of an article, also looks for `main` and `article`. Screen readers offer keys to jump straight to the header, navigation, main content and footer. These areas are called landmarks. On a page made only of divs there is nothing to jump to.' },
            { t: 'h', text: 'section, article or div?' },
            { t: 'list', items: [
              'Could you publish it somewhere else on its own? article',
              'Is it a part of the page with its own heading? section',
              'Is it only a box so that CSS can put things next to each other? div',
              'A section without a heading is usually a div in disguise',
            ]},
            { t: 'tip', text: 'Look at a news site and name the parts: header, nav, main, article, aside, footer. Then right-click, choose Inspect and see how close you were.' },
          ],
          exercise: {
            task: 'Refactor your favorite-things page to use header, main, and footer, with the list inside a nav.',
            hint: 'Wrap, don\'t rewrite — the content stays the same.',
            solution: `<header><h1>My favorite corners of the internet</h1></header>\n<main>\n  <nav>\n    <ul>\n      <li><a href="https://developer.mozilla.org">MDN</a></li>\n    </ul>\n  </nav>\n</main>\n<footer><p>Made while learning HTML</p></footer>`,
          },
        },
      ],
    },
    {
      title: 'Forms people can use',
      lessons: [
        forms,
        formData,
        formControls,
        formValidation,
        formErrors,
      ],
    },
    {
      title: 'Tables, images & media',
      lessons: [
        {
          id: 'tables-media',
          title: 'Tables, audio & video',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'Tables are for data with rows and columns: schedules, scores, prices. They are never for page layout, because CSS does that. A good test is whether the data would also fit in a spreadsheet.' },
            { t: 'code', lang: 'html', code: `<table>
  <thead>
    <tr><th>Course</th><th>Hours</th></tr>
  </thead>
  <tbody>
    <tr><td>HTML</td><td>6</td></tr>
    <tr><td>CSS</td><td>10</td></tr>
  </tbody>
  <tfoot>
    <tr><td>Together</td><td>16</td></tr>
  </tfoot>
</table>`, demo: { css: 'td, th { padding: 4px 16px 4px 0; text-align: left }', height: 155 }, explain: [
              '<table> — the whole table',
              '<thead>, <tbody>, <tfoot> — the header, the data and the totals. They hold rows, not cells',
              '<tr> — one row ("table row"). You build a table row by row, never column by column',
              '<th> — a header cell: the name of a column or row. Bold by default',
              '<td> — a data cell. Every row needs the same number of cells',
            ]},
            { t: 'p', text: 'A plain table has no lines between its cells. Borders and spacing come from CSS. The next lesson shows how to make a table that also works for people who cannot see it.' },
            { t: 'h', text: 'Audio and video' },
            { t: 'code', lang: 'html', code: `<video src="demo.mp4" controls width="480" height="270"></video>
<audio src="podcast.mp3" controls></audio>`, explain: [
              'src — the file to play. MP4 video and MP3 audio play in every browser',
              'controls — shows the play, pause and volume buttons. Without it, visitors see a still picture or nothing at all',
              'width and height — keep the space free, so the page does not jump when the video loads',
            ]},
            { t: 'list', items: [
              'Video files are large. Keep them short, or let a video service host them',
              'Do not add autoplay with sound. Browsers block it',
              'Further on in this module you add captions, several formats and embedded players',
            ]},
            { t: 'tip', text: 'Type the table in columns with spaces in your editor, so that each row is one line. Mistakes such as a missing cell are then easy to see.' },
          ],
          exercise: {
            task: 'Make a weekly study-plan table: days as rows, columns for topic and minutes.',
            hint: 'thead for the header row, tbody for the days.',
            solution: `<table>\n  <thead><tr><th>Day</th><th>Topic</th><th>Minutes</th></tr></thead>\n  <tbody>\n    <tr><td>Mon</td><td>HTML forms</td><td>45</td></tr>\n    <tr><td>Tue</td><td>CSS basics</td><td>45</td></tr>\n  </tbody>\n</table>`,
          },
        },
        accessibleTables,
        responsiveImages,
        figuresEmbeds,
        svgIcons,
      ],
    },
    {
      title: 'Interactive without JavaScript',
      lessons: [
        detailsDisclosure,
        dialogPopover,
      ],
    },
    {
      title: 'Built for everyone',
      lessons: [
        accessibility,
        ariaNames,
        skipLinks,
      ],
    },
    {
      title: 'Ready for the world',
      lessons: [
        {
          id: 'head-meta',
          title: 'The <head>, SEO & sharing',
          minutes: 14,
          blocks: [
            { t: 'p', text: 'The head configures the page: what tab shows, how search results describe you, and what the card looks like when the link is shared.' },
            { t: 'code', lang: 'html', code: `<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1" />\n  <title>Immersive Learning — learn web dev</title>\n  <meta name="description" content="Free interactive courses for Git, HTML, CSS, JS and more." />\n\n  <!-- link preview cards (Open Graph) -->\n  <meta property="og:title" content="Immersive Learning" />\n  <meta property="og:image" content="/preview.png" />\n\n  <link rel="stylesheet" href="styles.css" />\n</head>`, explain: [
              'meta charset — character encoding; UTF-8 handles every language and emoji',
              'meta viewport — "phone, don\'t pretend to be a desktop" — THE line that makes sites mobile-friendly',
              'title — browser tab text + the blue link in Google results',
              'meta description — the grey text under that Google link; write it like a 1-line ad',
              'og:title / og:image — what WhatsApp/X/Discord show when someone shares your link',
              'link rel="stylesheet" — attaches your CSS file to this page',
            ]},
            { t: 'h', text: 'Writing a title and description that get clicked' },
            { t: 'list', items: [
              'Title: the topic of this page first, the name of the site last. "Sourdough course | Mill Street Bakery", not "Home"',
              'Keep the title under about 60 characters, because search results cut off longer ones',
              'Description: one or two sentences, about 150 characters, saying what a visitor will find here',
              'Every page gets its own. Ten tabs that are all called "My site" help nobody',
            ]},
            { t: 'h', text: 'The rest of a complete head' },
            { t: 'code', lang: 'html', code: `<link rel="icon" href="favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="icon-180.png" />
<meta name="theme-color" content="#0f172a" />
<meta property="og:image" content="https://example.com/preview.png" />
<meta property="og:image:alt" content="A loaf of bread on a floured table" />`, explain: [
              'rel="icon" — the small picture on the browser tab. An SVG stays sharp at every size',
              'apple-touch-icon — a 180 by 180 PNG, used when someone puts your site on an iPhone home screen',
              'theme-color — the colour some browsers give to their own bar on phones',
              'og:image — must be a full address with https. Make it 1200 by 630 pixels',
            ]},
            { t: 'p', text: 'The language belongs to the head in spirit, although it is written one line higher: <html lang="en">. A screen reader picks its voice by it, and the browser offers a translation when it differs from the visitor\'s language.' },
            { t: 'tip', text: 'The viewport meta tag is what makes your page usable on phones. Never omit it, and never add user-scalable=no, which stops people from zooming in.' },
          ],
          exercise: {
            task: 'Give your page a proper head: title, description, viewport, and link a (currently empty) styles.css.',
            hint: 'Copy the block above and personalize the text.',
            solution: `<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1" />\n  <title>Alex learns the web</title>\n  <meta name="description" content="My journey learning HTML from scratch." />\n  <link rel="stylesheet" href="styles.css" />\n</head>`,
          },
        },
        searchData,
        fastLoading,
        checkValidate,
        publish,
      ],
    },
    {
      title: 'Final project: a site for a real place',
      lessons: [
        projectPlan,
        projectHome,
        projectSessions,
        projectForm,
        projectLaunch,
      ],
    },
  ],
}
