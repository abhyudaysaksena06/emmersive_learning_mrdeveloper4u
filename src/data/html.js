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
        {
          id: 'first-page',
          title: 'Your first web page',
          minutes: 10,
          blocks: [
            { t: 'p', text: 'HTML (HyperText Markup Language) is not a programming language — it is a labeling system. You wrap content in tags that tell the browser what each thing IS: a heading, a paragraph, a link, an image.' },
            { t: 'code', file: 'index.html', code: `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <title>My First Page</title>\n  </head>\n  <body>\n    <h1>Hello, world!</h1>\n    <p>I am learning HTML.</p>\n  </body>\n</html>`, explain: [
              '<!DOCTYPE html> — the very first line, always: "browser, use modern HTML rules"',
              '<html lang="en"> — wraps the entire page; lang helps screen readers & translators',
              '<head> — the invisible settings box: title, character set, links to CSS',
              '<meta charset="UTF-8" /> — lets the page display any character (emoji, ₹, ü…) correctly',
              '<title> — the text on the browser tab and in Google results',
              '<body> — everything visible lives inside here',
              '<h1> / <p> — a top-level heading and a paragraph — your first real content',
            ]},
            { t: 'list', items: [
              '<!DOCTYPE html> — tells the browser this is modern HTML',
              '<head> — invisible metadata (title, charset, CSS links)',
              '<body> — everything the user actually sees',
              'Most tags open <p> and close </p>; some self-close like <img />',
            ]},
            { t: 'tip', text: 'Save the file as index.html and double-click it — the browser opens it. That is a real website with zero tools installed.' },
          ],
          exercise: {
            task: 'Create index.html with a title, one h1, and two paragraphs about yourself. Open it in a browser.',
            hint: 'Copy the skeleton above and edit the body.',
            solution: `<!DOCTYPE html>\n<html lang="en">\n  <head><meta charset="UTF-8" /><title>About Me</title></head>\n  <body>\n    <h1>Hi, I'm Alex</h1>\n    <p>I'm learning web development.</p>\n    <p>My goal is to build my own app.</p>\n  </body>\n</html>`,
          },
        },
        {
          id: 'text-links-images',
          title: 'Text, links & images',
          minutes: 12,
          blocks: [
            { t: 'h', text: 'The six heading levels' },
            { t: 'p', text: 'HTML gives you exactly six heading elements, h1 through h6. They are not "big text" — they are an outline of your document, like chapters, sections, and sub-sections in a book. Browsers, search engines, and screen readers all read this outline to understand your page.' },
            { t: 'code', lang: 'html', code: `<h1>The largest & most important — the page's ONE main title</h1>\n<h2>Major section (you can have several)</h2>\n<h3>Sub-section inside an h2</h3>\n<h4>Sub-sub-section (rarely needed)</h4>\n<h5>Very deep nesting (almost never needed)</h5>\n<h6>The smallest — you may never use it</h6>` },
            { t: 'list', items: [
              'Exactly ONE h1 per page — it answers "what is this page about?"',
              'Never skip levels going down: h1 → h2 → h3, not h1 → h4',
              'Pick by MEANING, not size — CSS can make any heading any size later',
              'A blog post: h1 = article title, h2 = its sections, h3 = points inside a section',
            ]},
            { t: 'h', text: 'Paragraphs, emphasis & lists' },
            { t: 'code', lang: 'html', code: `<p>A paragraph with <strong>important</strong> and <em>emphasized</em> text.</p>\n<ul>\n  <li>Unordered (bulleted) list item</li>\n</ul>\n<ol>\n  <li>Ordered (numbered) item — use when sequence matters</li>\n</ol>\n<blockquote>A quote pulled from somewhere else.</blockquote>` },
            { t: 'h', text: 'Links & images' },
            { t: 'code', lang: 'html', code: `<a href="https://developer.mozilla.org">MDN — the web dev bible</a>\n<a href="about.html">Relative link to another page</a>\n\n<img src="cat.jpg" alt="A grey cat sleeping on a keyboard" />`, explain: [
              '<a> — anchor: the clickable text lives between the opening and closing tag',
              'href="https://…" — the destination; a full URL goes anywhere on the web',
              'href="about.html" — a relative link: a file sitting next to this one in your folder',
              '<img src="cat.jpg" — image: src points to the picture file (no closing tag needed)',
              'alt="…" — the description read aloud by screen readers and shown if the image breaks',
            ]},
            { t: 'tip', text: 'alt text is required: screen readers speak it and it shows when the image fails to load. Describe the image, don\'t just name it.' },
          ],
          exercise: {
            task: 'Build a "favorite things" page: an h1, a list of 3 favorite sites as links, and one image with proper alt text.',
            hint: 'Combine ul/li with a inside each li.',
            solution: `<h1>My favorite corners of the internet</h1>\n<ul>\n  <li><a href="https://developer.mozilla.org">MDN</a></li>\n  <li><a href="https://github.com">GitHub</a></li>\n  <li><a href="https://css-tricks.com">CSS-Tricks</a></li>\n</ul>\n<img src="setup.jpg" alt="My desk with a laptop and coffee mug" />`,
          },
        },
        linksPaths,
        {
          id: 'attributes-divs',
          title: 'Attributes, div & span',
          minutes: 12,
          blocks: [
            { t: 'p', text: 'Attributes are extra settings written inside the opening tag as name="value" pairs. You have already used some: href on links, src and alt on images. A few are universal — they work on every element.' },
            { t: 'code', lang: 'html', code: `<p id="intro">           id — a UNIQUE name for one element</p>\n<p class="note big">      class — reusable labels (many per element, space-separated)</p>\n<p title="tooltip text">  title — shows on hover</p>\n<a href="https://mdn.dev" target="_blank" rel="noopener">\n  target="_blank" opens in a new tab\n</a>\n<img src="cat.jpg" alt="Sleeping cat" width="300" />` },
            { t: 'list', items: [
              'id must be unique on the page — used once, great for linking (#section) and JS',
              'class is your workhorse — CSS and JS select elements by class',
              'Boolean attributes stand alone: <input required disabled />',
              'data-* attributes store custom data: <li data-price="49">',
            ]},
            { t: 'h', text: 'The ID vs Class hierarchy' },
            { t: 'p', text: 'Think of it as a strictness ladder. An element can have ONE id but MANY classes — and when CSS rules disagree, the id always wins, because it is the more specific label.' },
            { t: 'code', lang: 'html', code: `<!-- one element can carry both — they do different jobs -->\n<p id="intro" class="note highlighted">Welcome!</p>\n\n<style>\n  p          { color: gray;  }   /* weakest: element  */\n  .note      { color: blue;  }   /* stronger: class   */\n  #intro     { color: green; }   /* strongest: id — WINS */\n</style>`, explain: [
              'id="intro" — the element\'s unique name: exactly one per element, and each id used only once per page',
              'class="note highlighted" — TWO reusable labels on the same element, separated by spaces',
              'p { } — styles every paragraph; the weakest voice in the room',
              '.note { } — styles anything with that class; overrides element rules',
              '#intro { } — styles the one element with that id; overrides classes AND elements',
            ]},
            { t: 'list', items: [
              'Hierarchy (weak → strong): element → class → id — the more specific, the more it wins',
              'Rule of thumb: style with classes, reserve ids for JavaScript hooks and jump-links (#section)',
              'Multiple classes stack: class="card featured dark" wears three hats at once',
              'This same ladder is called "specificity" in the CSS course — you\'ll meet it again there',
            ]},
            { t: 'h', text: 'div and span: the generic containers' },
            { t: 'p', text: 'When no semantic tag fits, div is a generic BLOCK container (starts on a new line, fills the width) and span is a generic INLINE container (flows inside text). You will use them constantly as styling hooks with classes.' },
            { t: 'code', lang: 'html', code: `<div class="card">\n  <p>Price: <span class="price">₹499</span> only today!</p>\n</div>\n\n<!-- also handy: -->\n<hr />   <!-- horizontal divider line -->\n<br />   <!-- line break inside text (use sparingly) -->\n<!-- this is a comment — invisible to visitors -->` },
            { t: 'tip', text: 'Block vs inline matters everywhere in CSS later: block elements stack vertically (div, p, h1, ul), inline elements sit in the text flow (span, a, strong, img).' },
          ],
          exercise: {
            task: 'Make a "product card": a div with class card containing an h2, a p with the price wrapped in a span with class price, and a link that opens in a new tab.',
            hint: 'target="_blank" on the a tag; classes on div and span.',
            solution: `<div class="card">\n  <h2>Mechanical Keyboard</h2>\n  <p>Price: <span class="price">₹4,999</span></p>\n  <a href="https://example.com" target="_blank" rel="noopener">View product</a>\n</div>`,
          },
        },
        textMeaning,
        {
          id: 'semantic-html',
          title: 'Semantic HTML: divs are a last resort',
          minutes: 16,
          blocks: [
            { t: 'p', text: 'A <div> means "generic box with no meaning". HTML offers tags that carry meaning — search engines, screen readers, and other developers all benefit when you use them.' },
            { t: 'code', lang: 'html', code: `<header>Logo + navigation</header>\n<nav>Links to sections</nav>\n<main>\n  <article>A self-contained piece (blog post, card)</article>\n  <section>A thematic grouping</section>\n  <aside>Related but secondary (sidebar)</aside>\n</main>\n<footer>Copyright, contact</footer>` },
            { t: 'p', text: 'Ask: "what IS this content?" If a semantic tag answers it, use that. Reach for div only when no meaning applies and you just need a styling hook.' },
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
            { t: 'p', text: 'Screen readers offer keys to jump straight to the header, navigation, main content and footer. These areas are called landmarks. On a page made only of divs there is nothing to jump to.' },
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
        {
          id: 'forms',
          title: 'Forms: talking back to the web',
          minutes: 15,
          blocks: [
            { t: 'p', text: 'Forms collect input — every login box, search bar, and checkout page is a form. The two essentials: every input needs a label, and inputs have types that change keyboard + validation behavior.' },
            { t: 'code', lang: 'html', code: `<form>\n  <label for="email">Email</label>\n  <input id="email" name="email" type="email" required />\n\n  <label for="pw">Password</label>\n  <input id="pw" name="password" type="password" minlength="8" required />\n\n  <label for="level">Experience</label>\n  <select id="level" name="level">\n    <option>Beginner</option>\n    <option>Intermediate</option>\n  </select>\n\n  <button type="submit">Sign up</button>\n</form>`, explain: [
              '<form> — the container; pressing Enter or the submit button "sends" everything inside',
              '<label for="email"> — the caption; for must equal the input\'s id so clicking it focuses the field',
              'name="email" — the key this value is sent under; a field without a name is left out when the form submits',
              'type="email" — the browser auto-checks for a valid email shape and shows the @ keyboard on phones',
              'required — the form refuses to submit while this field is empty — free validation',
              'type="password" + minlength="8" — hides the typing AND enforces a minimum length',
              '<select> + <option> — a dropdown; each option is one choice',
              '<button type="submit"> — triggers the form; type matters (plain buttons use type="button")',
            ]},
            { t: 'list', items: [
              'label\'s for must match the input\'s id — clicking the label focuses the input',
              'type="email|number|date|checkbox|radio" gives free validation & better mobile keyboards',
              'required, minlength, min/max = built-in validation with zero JavaScript',
            ]},
          ],
          exercise: {
            task: 'Build a "course signup" form: name (text, required), email, a radio pair for beginner/intermediate, and a submit button.',
            hint: 'Give every field a name, or its value is not sent. Radio buttons share the same name so only one can be picked.',
            solution: `<form>\n  <label for="name">Name</label>\n  <input id="name" name="name" type="text" required />\n  <label for="mail">Email</label>\n  <input id="mail" name="email" type="email" required />\n  <fieldset>\n    <legend>Level</legend>\n    <label><input type="radio" name="level" value="beginner" checked /> Beginner</label>\n    <label><input type="radio" name="level" value="intermediate" /> Intermediate</label>\n  </fieldset>\n  <button type="submit">Join</button>\n</form>`,
          },
        },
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
        {
          id: 'accessibility',
          title: 'Accessibility fundamentals',
          minutes: 14,
          blocks: [
            { t: 'p', text: 'Accessibility (often written a11y) means that people can use your site whether they see it, hear it, or use a mouse or not. The World Health Organization estimates that about one in six people live with a significant disability. Nearly everyone has a bad day too: a broken arm, bright sun on the screen, or a sleeping baby in one hand.' },
            { t: 'p', text: 'Most of it is free if you write good HTML. In many countries it is also the law, for public services and increasingly for shops.' },
            { t: 'list', items: [
              'Use real <button> and <a> — they are keyboard-focusable for free; a clickable div is not',
              'One h1 per page; never skip heading levels',
              'Every img gets alt; decorative images get alt=""',
              'Sufficient color contrast (check with browser DevTools)',
              'Label every form control',
            ]},
            { t: 'code', lang: 'html', code: `<!-- bad: invisible to keyboards & screen readers -->\n<div onclick="save()">Save</div>\n\n<!-- good: focusable, announces as a button, Enter/Space work -->\n<button onclick="save()">Save</button>` },
            { t: 'tip', text: 'Test drive: unplug your mouse and Tab through your page. Can you reach and use everything?' },
          ],
          exercise: {
            task: 'This page looks fine but fails for many people. Turn the clickable div into a real button, fix the heading levels, describe the photo, give the decorative line an empty alt, and connect a visible label to the search field.',
            hint: 'Headings go h1, then h2. A label needs a for that matches the id of the field.',
            solution: `<h1>City Library</h1>
<img src="divider.png" alt="" />

<h2>Find a book</h2>
<label for="search">Title or author</label>
<input id="search" name="search" type="search" />
<button type="button">Search</button>

<h2>Our reading room</h2>
<img src="room.jpg" alt="Long wooden tables under a glass roof" />`,
          },
        },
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
