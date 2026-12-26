// Final project. The finished site is in examples/club-site. Code blocks with a file and the
// solutions are copied from it, and `npm test` fails if they drift apart.

// what every page of the site must have
const pageTests = [
  { id: 'shell', label: 'the page has a language, a title and a description', expr: `document.documentElement.lang.length >= 2 && document.title.trim().length >= 5 && (document.querySelector('meta[name="description"]')?.content.trim().length ?? 0) >= 40` },
  { id: 'landmarks', label: 'header, main and footer each appear once, with one h1 in main', expr: `['body > header', 'body > main', 'body > footer', 'h1', 'main h1'].every(s => document.querySelectorAll(s).length === 1)` },
  { id: 'nav', label: 'a named navigation marks the current page', expr: `!!document.querySelector('nav[aria-label]') && document.querySelectorAll('nav a[href]').length >= 3 && document.querySelectorAll('nav a[aria-current="page"]').length === 1` },
  { id: 'skip', label: 'the first link skips to main', expr: `(() => { const a = document.querySelector('a[href]'); return document.getElementById(a.getAttribute('href').slice(1)) === document.querySelector('main') })()` },
]

export const projectPlan = {
  id: 'project-plan',
  title: 'Plan a site for a real club or business',
  minutes: 40,
  blocks: [
    { t: 'p', text: 'You are going to build a three-page website for a real place near you: a sports club, a café, a repair shop, a choir. Real people have real questions, and that makes better practice than an invented company. When it is finished, you can show it to them.' },
    { t: 'p', text: 'The example in these lessons is a made-up running club. Use it to see how the parts fit together, but write your own texts. Plan for four or five evenings.' },
    { t: 'h', text: 'What it must have' },
    { t: 'list', items: [
      'Three pages with the same header, navigation and footer',
      'A home page that says what this is and what to do next, with a picture in two sizes',
      'A page with a table, such as opening hours, prices or a timetable',
      'A contact or sign-up form that really arrives somewhere',
      'Everything usable with only a keyboard, and clear with a screen reader',
      'No errors in the validator',
      'A public address that anyone can open',
    ]},
    { t: 'h', text: 'Ask before you write' },
    { t: 'p', text: 'Visit the place or look at how people find it now. Write down the five questions visitors ask most. Usually they are: what is it, when, where, what does it cost, and how do I join. Those answers are your content, and the most important one goes first.' },
    { t: 'h', text: 'Outline the pages in plain text' },
    { t: 'code', lang: 'text', code: `index.html      h1  Run with us, at your own pace
                    what it is, button: Come to your first run
                h2  Why people join
                h2  Questions we hear a lot

sessions.html   h1  Weekly sessions
                    table: day, time, distance, who it suits
                h2  The harbour loop (map)

join.html       h1  Come to your first run
                    form: name, email, session, notes` },
    { t: 'p', text: 'If the headings alone tell the story, the page will work. Only now start with the tags.' },
    { t: 'h', text: 'Set up the folder' },
    { t: 'code', lang: 'text', code: `club-site/
├── index.html
├── sessions.html
├── join.html
├── style.css
└── images/` },
    { t: 'p', text: 'The stylesheet is supplied, so that you can concentrate on the HTML. Copy the one below. You will be able to write your own after the CSS track. It expects a few class names: site-header, logo, skip-link, button, help and table-scroll.' },
    { t: 'code', file: 'style.css', code: `/* A small stylesheet to start from. The project is about the HTML, so use it as it is,
   and come back to change it once you have done the CSS track. */
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; line-height: 1.6; color: #16302b; background: #fbfaf6; }
img { display: block; max-width: 100%; height: auto; border-radius: 8px; }
a { color: #0b5d4e; }
:focus-visible { outline: 3px solid #d9480f; outline-offset: 3px; }

.skip-link { position: absolute; left: 8px; top: -60px; padding: 8px 16px; background: #16302b; color: #fff; }
.skip-link:focus { top: 8px; }

.site-header { display: flex; flex-wrap: wrap; gap: 8px 32px; align-items: center; justify-content: space-between; padding: 16px 24px; background: #16302b; }
.site-header a { color: #fff; text-decoration: none; }
.site-header nav a:hover, .site-header [aria-current="page"] { text-decoration: underline; text-underline-offset: 6px; }
.logo { font-weight: 700; }
.site-header ul { display: flex; gap: 24px; margin: 0; padding: 0; list-style: none; }

main { max-width: 960px; margin: 0 auto; padding: 32px 24px 64px; }
main:focus { outline: none; }
h1 { font-size: 2.25rem; line-height: 1.15; }
main p { max-width: 65ch; }

.button, button { display: inline-block; padding: 12px 24px; border: 0; border-radius: 8px; background: #0b5d4e; color: #fff; font: inherit; font-weight: 600; text-decoration: none; cursor: pointer; }
.button:hover, button:hover { background: #084438; }

details { border-top: 1px solid #c9d3cc; padding: 12px 0; }
summary { cursor: pointer; font-weight: 600; }

.table-scroll { overflow-x: auto; }
table { width: 100%; min-width: 34rem; border-collapse: collapse; }
caption { text-align: left; font-weight: 600; padding-bottom: 8px; }
th, td { padding: 12px 16px; border-bottom: 1px solid #c9d3cc; text-align: left; }

figure { margin: 0; }
figcaption, .help { color: #4a5f58; font-size: 0.95rem; }

form { display: grid; gap: 8px; max-width: 32rem; }
form > label, legend { margin-top: 16px; font-weight: 600; }
form p { margin: 0; }
fieldset { display: grid; gap: 8px; border: 0; padding: 0; margin: 0; }
input:not([type="radio"]), textarea { width: 100%; padding: 12px; border: 1px solid #6b7f77; border-radius: 6px; font: inherit; }
form button { margin-top: 16px; justify-self: start; }

footer { padding: 24px; background: #e9efe9; }
footer h2 { margin-top: 0; font-size: 1.1rem; }
address { font-style: normal; }` },
    { t: 'h', text: 'The finished example' },
    { t: 'code', lang: 'text', code: `https://github.com/abhyudaysaksena06/emmersive_learning_mrdeveloper4u/tree/main/examples/club-site` },
    { t: 'tip', text: 'Ask permission before using photos or the logo of a real place, and do not publish names of people who have not agreed. Until you have a yes, use your own photos and call the page a practice project.' },
  ],
  exercise: {
    task: 'Write the shared shell for your site: the head with a title and description, a skip link, a header with the site name and a navigation to three pages, an empty main with an h1, and a footer with an address. Mark the current page in the navigation. All three pages start from this.',
    hint: 'The skip link is the first thing in the body. main needs an id and tabindex="-1".',
    file: 'index.html',
    starter: `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n\n  </head>\n  <body>\n\n\n  </body>\n</html>\n`,
    tests: [
      ...pageTests,
      { id: 'address', label: 'the footer has an address', expr: `!!document.querySelector('footer address')?.textContent.trim()` },
    ],
    solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Harbour Road Runners | Free running club for beginners</title>
    <meta name="description" content="A free, friendly running club by the harbour. Three sessions a week for every pace." />
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to main content</a>

    <header class="site-header">
      <a class="logo" href="index.html">Harbour Road Runners</a>
      <nav aria-label="Main">
        <ul>
          <li><a href="index.html" aria-current="page">Home</a></li>
          <li><a href="sessions.html">Sessions</a></li>
          <li><a href="join.html">Join us</a></li>
        </ul>
      </nav>
    </header>

    <main id="main" tabindex="-1">
      <h1>Run with us, at your own pace</h1>
    </main>

    <footer>
      <h2>Find us</h2>
      <address>
        The old boathouse, Harbour Road<br />
        <a href="mailto:hello@example.com">hello@example.com</a>
      </address>
    </footer>
  </body>
</html>`,
  },
}

export const projectHome = {
  id: 'project-home',
  title: 'Build the home page',
  minutes: 60,
  blocks: [
    { t: 'p', text: 'Someone who lands on your home page decides in a few seconds whether they are in the right place. The top of the page should answer three things: what is this, is it for me, and what do I do now.' },
    { t: 'h', text: 'The opening' },
    { t: 'code', file: 'index.html', code: `      <h1>Run with us, at your own pace</h1>
      <p>We are a free running club that meets by the harbour three times a week. Nobody gets left behind.</p>
      <p><a class="button" href="join.html">Come to your first run</a></p>`, explain: [
      '<h1> — a promise in the visitor\'s words. "Welcome to our website" says nothing',
      '<p> — one or two sentences with the facts that matter most',
      '<a class="button"> — a link, since it goes to another page. A button would do something on this page',
    ]},
    { t: 'h', text: 'The main picture' },
    { t: 'code', file: 'index.html', code: `      <img
        src="images/harbour-600.jpg"
        srcset="images/harbour-600.jpg 600w, images/harbour-1200.jpg 1200w"
        sizes="(min-width: 960px) 912px, calc(100vw - 48px)"
        width="1200" height="600"
        alt="The harbour path at sunrise, with a lighthouse at the far end"
        fetchpriority="high"
      />`, explain: [
      'srcset — two versions are enough for a small site: one for phones, one for everything else',
      'sizes — matches the stylesheet: main is at most 960 pixels wide with 24 pixels of padding on each side',
      'fetchpriority="high" — this is the largest thing on the first screen',
    ]},
    { t: 'p', text: 'Make the two sizes with squoosh.app or any image program. Take the picture yourself if you can. A real photo of the real place says more than a perfect one from a photo website.' },
    { t: 'h', text: 'Sections with names' },
    { t: 'code', file: 'index.html', code: `      <section aria-labelledby="why">
        <h2 id="why">Why people join</h2>
        <ul>
          <li>It is free, and it stays free</li>
          <li>Every run has a leader at the front and one at the back</li>
          <li>There is coffee afterwards</li>
        </ul>
      </section>` },
    { t: 'p', text: 'Fill the questions section with the real questions you collected, in details elements that share one name.' },
    { t: 'h', text: 'Check yourself' },
    { t: 'list', items: [
      'Read only the headings. Do they tell the story?',
      'Make the window 320 pixels wide. Does anything stick out at the side?',
      'Press Tab from the top. Do you see the skip link first?',
      'Show the page to someone for five seconds, then ask what it was about',
    ]},
    { t: 'tip', text: 'Commit after each section, with a message such as "Add the questions section". You can then always go back to the last version that worked.' },
  ],
  exercise: {
    task: 'Build your home page: the shell from the last lesson, an opening with a link to your form page, a picture in at least two sizes, one section with a list, and a section with at least three questions in details elements.',
    hint: 'Copy your shell in first, and add one part at a time.',
    file: 'index.html',
    starter: `<!-- paste your shell from the last lesson, then fill main -->\n`,
    tests: [
      ...pageTests,
      { id: 'action', label: 'main has a link to another page near the top', expr: `!!document.querySelector('main > p a[href$=".html"], main > a[href$=".html"], main section:first-of-type a[href$=".html"]')` },
      { id: 'image', label: 'the picture has two sizes, sizes, dimensions and alt text', expr: `(() => { const i = document.querySelector('main img'); return (i?.srcset.match(/\\d+w/g) ?? []).length >= 2 && !!i.sizes && !!i.getAttribute('width') && !!i.getAttribute('height') && i.alt.trim().length >= 10 })()` },
      { id: 'sections', label: 'at least two sections are named by their heading', expr: `[...document.querySelectorAll('section[aria-labelledby]')].filter(s => /^H[2-3]$/.test(document.getElementById(s.getAttribute('aria-labelledby'))?.tagName)).length >= 2` },
      { id: 'faq', label: 'three questions open one at a time', expr: `(() => { const d = [...document.querySelectorAll('details')]; return d.length >= 3 && d.every(x => x.querySelector('summary')?.textContent.trim()) && !!d[0].getAttribute('name') && new Set(d.map(x => x.getAttribute('name'))).size === 1 })()` },
    ],
    solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Harbour Road Runners | Free running club for beginners</title>
    <meta name="description" content="A free, friendly running club by the harbour. Three sessions a week for every pace, starting from your very first run." />
    <meta property="og:title" content="Harbour Road Runners" />
    <meta property="og:description" content="Free group runs by the harbour, for every pace." />
    <meta property="og:image" content="https://example.com/images/harbour-1200.jpg" />
    <link rel="icon" href="images/logo.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to main content</a>

    <header class="site-header">
      <a class="logo" href="index.html">Harbour Road Runners</a>
      <nav aria-label="Main">
        <ul>
          <li><a href="index.html" aria-current="page">Home</a></li>
          <li><a href="sessions.html">Sessions</a></li>
          <li><a href="join.html">Join us</a></li>
        </ul>
      </nav>
    </header>

    <main id="main" tabindex="-1">
      <h1>Run with us, at your own pace</h1>
      <p>We are a free running club that meets by the harbour three times a week. Nobody gets left behind.</p>
      <p><a class="button" href="join.html">Come to your first run</a></p>

      <img
        src="images/harbour-600.jpg"
        srcset="images/harbour-600.jpg 600w, images/harbour-1200.jpg 1200w"
        sizes="(min-width: 960px) 912px, calc(100vw - 48px)"
        width="1200" height="600"
        alt="The harbour path at sunrise, with a lighthouse at the far end"
        fetchpriority="high"
      />

      <section aria-labelledby="why">
        <h2 id="why">Why people join</h2>
        <ul>
          <li>It is free, and it stays free</li>
          <li>Every run has a leader at the front and one at the back</li>
          <li>There is coffee afterwards</li>
        </ul>
      </section>

      <section aria-labelledby="questions">
        <h2 id="questions">Questions we hear a lot</h2>
        <details name="faq">
          <summary>I have never run before. Can I come?</summary>
          <p>Yes. The Monday group mixes walking and running, and most people in it started from zero.</p>
        </details>
        <details name="faq">
          <summary>What should I bring?</summary>
          <p>Running shoes and water. In winter, bring a light or something bright to wear.</p>
        </details>
        <details name="faq">
          <summary>What if it rains?</summary>
          <p>We run in rain. If there is a storm warning we cancel by <time datetime="16:00">4 pm</time> and email everyone.</p>
        </details>
      </section>
    </main>

    <footer>
      <h2>Find us</h2>
      <address>
        The old boathouse, Harbour Road<br />
        <a href="mailto:hello@example.com">hello@example.com</a>
      </address>
    </footer>
  </body>
</html>`,
  },
}

export const projectSessions = {
  id: 'project-timetable',
  title: 'Build the timetable page',
  minutes: 45,
  blocks: [
    { t: 'p', text: 'The second page answers the practical questions. For the running club it is a timetable. For a café it may be the opening hours or the menu, and for a repair shop the prices.' },
    { t: 'h', text: 'A table in a box that can scroll' },
    { t: 'code', file: 'sessions.html', code: `      <div class="table-scroll" role="region" aria-labelledby="timetable" tabindex="0">
        <table>
          <caption id="timetable">Sessions each week</caption>`, explain: [
      'class="table-scroll" — on a phone, only this box scrolls sideways and not the page',
      'tabindex="0" — keyboard users can reach the box and scroll it with the arrow keys',
      'aria-labelledby="timetable" — the caption names both the table and the box',
    ]},
    { t: 'code', file: 'sessions.html', code: `            <tr>
              <th scope="row">Monday</th>
              <td><time datetime="18:30">6:30 pm</time></td>
              <td>3 km</td>
              <td>Beginners, with walking breaks</td>
            </tr>` },
    { t: 'p', text: 'Write times the way your visitors say them, and add the exact value in datetime. The day is a header, because it names the whole row.' },
    { t: 'h', text: 'A map that everyone can read' },
    { t: 'code', file: 'sessions.html', code: `      <figure>
        <img src="images/route.svg" width="800" height="400" loading="lazy" alt="Map of the route. It leaves the boathouse, follows the water east to the lighthouse and returns through the park." />
        <figcaption>The 5 km loop is flat, paved and lit at night.</figcaption>
      </figure>`, explain: [
      'alt — describes the route in words. "Map" would be useless to someone who cannot see it',
      '<figcaption> — adds what the map does not show',
      'loading="lazy" — it is below the first screen',
    ]},
    { t: 'p', text: 'You may embed an interactive map in an iframe instead. Then also write out the address and how to get there, because a map without a mouse is hard to use.' },
    { t: 'h', text: 'Check yourself' },
    { t: 'list', items: [
      'Move through the table with a screen reader. Do you hear the day and the column with each cell?',
      'Is every fact on the page still true next month? Leave out what you will forget to update',
    ]},
    { t: 'tip', text: 'You are now copying the same header into a third file, and any change has to be made three times. That is exactly the problem that components in React solve.' },
  ],
  exercise: {
    task: 'Build your second page with the shared shell, a table with a caption and headers for at least three columns and three rows, in a box that scrolls, and a figure with a caption.',
    hint: 'Do not forget to move aria-current to this page in the navigation, and to write a new title and description.',
    file: 'index.html',
    starter: `<!-- your second page, for example sessions.html -->\n`,
    tests: [
      ...pageTests,
      { id: 'moved', label: 'the current page is no longer the home page', expr: `!/index\\.html$/.test(document.querySelector('nav a[aria-current="page"]').getAttribute('href'))` },
      { id: 'table', label: 'the table has a caption, column headers and row headers', expr: `!!document.querySelector('table > caption')?.textContent.trim() && document.querySelectorAll('thead th[scope="col"]').length >= 3 && document.querySelectorAll('tbody th[scope="row"]').length >= 3` },
      { id: 'scroll', label: 'the table is in a named box the keyboard can reach', expr: `(() => { const b = document.querySelector('table').closest('[tabindex="0"]'); return b?.getAttribute('role') === 'region' && !!(b.getAttribute('aria-label') || document.getElementById(b.getAttribute('aria-labelledby'))) })()` },
      { id: 'figure', label: 'a figure has a described image and a caption', expr: `document.querySelector('figure img')?.alt.trim().length >= 10 && !!document.querySelector('figure figcaption')?.textContent.trim()` },
    ],
    solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Weekly sessions | Harbour Road Runners</title>
    <meta name="description" content="When and where we run each week, how far, and which session suits your pace." />
    <link rel="icon" href="images/logo.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to main content</a>

    <header class="site-header">
      <a class="logo" href="index.html">Harbour Road Runners</a>
      <nav aria-label="Main">
        <ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="sessions.html" aria-current="page">Sessions</a></li>
          <li><a href="join.html">Join us</a></li>
        </ul>
      </nav>
    </header>

    <main id="main" tabindex="-1">
      <h1>Weekly sessions</h1>
      <p>All sessions start at the old boathouse. Arrive ten minutes early to warm up.</p>

      <div class="table-scroll" role="region" aria-labelledby="timetable" tabindex="0">
        <table>
          <caption id="timetable">Sessions each week</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Starts</th>
              <th scope="col">Distance</th>
              <th scope="col">Good for</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Monday</th>
              <td><time datetime="18:30">6:30 pm</time></td>
              <td>3 km</td>
              <td>Beginners, with walking breaks</td>
            </tr>
            <tr>
              <th scope="row">Wednesday</th>
              <td><time datetime="18:30">6:30 pm</time></td>
              <td>6 km</td>
              <td>Steady runners</td>
            </tr>
            <tr>
              <th scope="row">Saturday</th>
              <td><time datetime="09:00">9:00 am</time></td>
              <td>5 or 10 km</td>
              <td>Everyone, then coffee</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>The harbour loop</h2>
      <figure>
        <img src="images/route.svg" width="800" height="400" loading="lazy" alt="Map of the route. It leaves the boathouse, follows the water east to the lighthouse and returns through the park." />
        <figcaption>The 5 km loop is flat, paved and lit at night.</figcaption>
      </figure>
    </main>

    <footer>
      <h2>Find us</h2>
      <address>
        The old boathouse, Harbour Road<br />
        <a href="mailto:hello@example.com">hello@example.com</a>
      </address>
    </footer>
  </body>
</html>`,
  },
}

export const projectForm = {
  id: 'project-form',
  title: 'Build the form, and make it arrive',
  minutes: 50,
  blocks: [
    { t: 'p', text: 'This is the page your home page leads to. Ask only what you need for the next step. For a first run that is a name, a way to reach the person, and a day.' },
    { t: 'h', text: 'Fields with help text' },
    { t: 'code', file: 'join.html', code: `        <label for="email">Email</label>
        <p id="email-help" class="help">We only use this to tell you if a run is cancelled.</p>
        <input id="email" name="email" type="email" autocomplete="email" aria-describedby="email-help" required />`, explain: [
      'aria-describedby="email-help" — the reason is read out together with the field',
      'autocomplete="email" — phones fill this in with one tap',
      'the help text — people hesitate to give an email address. Saying what it is for takes the doubt away',
    ]},
    { t: 'h', text: 'A question with a few answers' },
    { t: 'code', file: 'join.html', code: `        <fieldset>
          <legend>Which session will you try?</legend>
          <label><input type="radio" name="session" value="monday" required /> Monday, 3 km</label>
          <label><input type="radio" name="session" value="wednesday" /> Wednesday, 6 km</label>
          <label><input type="radio" name="session" value="saturday" /> Saturday, 5 or 10 km</label>
        </fieldset>` },
    { t: 'p', text: 'One required on the first radio button is enough for the whole group.' },
    { t: 'h', text: 'Somebody has to receive it' },
    { t: 'p', text: 'GitHub Pages only hands out files, so it cannot receive a form. A form service can: you create an account, it gives you an address, and it emails you every message. Formspree and Basin are two examples, and most have a free plan with a limited number of messages. Read what the service stores, because these are your visitors\' personal details.' },
    { t: 'code', file: 'join.html', code: `      <!-- Replace the action with the address your form service gives you -->
      <form action="https://example.com/your-form-address" method="post">` },
    { t: 'list', items: [
      'method="post", because this sends personal details',
      'Send a test message to yourself, from your phone as well',
      'Many services let you set a page of your own that says "Thank you, see you on Monday". Say what happens next',
      'Do not want a service? Leave the form out and show an email address with a mailto link. That is better than a form that goes nowhere',
    ]},
    { t: 'tip', text: 'Collect as little as possible. What you never asked for cannot leak, and in many countries the law says the same.' },
  ],
  exercise: {
    task: 'Build your form page with the shared shell. The form posts to a full https address, has at least four named and labelled fields (including an email field and a radio group in a fieldset), connects at least one help text, and uses autocomplete for the name and email.',
    hint: 'Until you have a real address from a form service, use https://example.com/your-form-address.',
    file: 'index.html',
    starter: `<!-- your form page, for example join.html -->\n`,
    tests: [
      ...pageTests,
      { id: 'send', label: 'the form posts to a full https address', expr: `(() => { const f = document.querySelector('main form'); return f.method === 'post' && /^https:/.test(f.getAttribute('action')) })()` },
      { id: 'fields', label: 'four or more fields, each with a label and a name', expr: `(() => { const f = [...document.querySelectorAll('form input:not([type="hidden"]), form select, form textarea')]; return new Set(f.map(x => x.name)).size >= 4 && f.every(x => x.name && x.labels.length) })()` },
      { id: 'autofill', label: 'name and email can be filled in by the browser', expr: `!!document.querySelector('[autocomplete="name"]') && !!document.querySelector('[type="email"][autocomplete="email"]')` },
      { id: 'group', label: 'a radio group has a fieldset and a legend, and must be answered', expr: `document.querySelectorAll('fieldset [type="radio"]').length >= 2 && !!document.querySelector('fieldset legend')?.textContent.trim() && !!document.querySelector('fieldset [type="radio"][required]')` },
      { id: 'help', label: 'a help text is connected to its field', expr: `[...document.querySelectorAll('form [aria-describedby]')].some(f => document.getElementById(f.getAttribute('aria-describedby'))?.textContent.trim())` },
    ],
    solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Join us | Harbour Road Runners</title>
    <meta name="description" content="Tell us you are coming to your first run. It is free and takes a minute." />
    <link rel="icon" href="images/logo.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to main content</a>

    <header class="site-header">
      <a class="logo" href="index.html">Harbour Road Runners</a>
      <nav aria-label="Main">
        <ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="sessions.html">Sessions</a></li>
          <li><a href="join.html" aria-current="page">Join us</a></li>
        </ul>
      </nav>
    </header>

    <main id="main" tabindex="-1">
      <h1>Come to your first run</h1>
      <p>Fill this in so the run leader knows to look out for you. Fields marked "optional" can stay empty.</p>

      <!-- Replace the action with the address your form service gives you -->
      <form action="https://example.com/your-form-address" method="post">
        <label for="name">Your name</label>
        <input id="name" name="name" autocomplete="name" required />

        <label for="email">Email</label>
        <p id="email-help" class="help">We only use this to tell you if a run is cancelled.</p>
        <input id="email" name="email" type="email" autocomplete="email" aria-describedby="email-help" required />

        <fieldset>
          <legend>Which session will you try?</legend>
          <label><input type="radio" name="session" value="monday" required /> Monday, 3 km</label>
          <label><input type="radio" name="session" value="wednesday" /> Wednesday, 6 km</label>
          <label><input type="radio" name="session" value="saturday" /> Saturday, 5 or 10 km</label>
        </fieldset>

        <label for="notes">Anything we should know? (optional)</label>
        <p id="notes-help" class="help">For example an injury, or a friend you are coming with.</p>
        <textarea id="notes" name="notes" rows="4" aria-describedby="notes-help"></textarea>

        <button type="submit">Tell us you are coming</button>
      </form>
    </main>

    <footer>
      <h2>Find us</h2>
      <address>
        The old boathouse, Harbour Road<br />
        <a href="mailto:hello@example.com">hello@example.com</a>
      </address>
    </footer>
  </body>
</html>`,
  },
}

export const projectLaunch = {
  id: 'project-launch',
  title: 'Test it, publish it, show it',
  minutes: 60,
  blocks: [
    { t: 'p', text: 'The pages are written. What separates practice from a real website is this last step: checking it as a stranger would, putting it online, and explaining what you made.' },
    { t: 'h', text: 'The final check, for every page' },
    { t: 'list', items: [
      'html-validate, from the lesson on finding mistakes, shows no errors',
      'Lighthouse gives 95 or more for accessibility. Read the items it wants you to check by hand',
      'Everything works with Tab, Enter, Space and Escape, and you always see where the focus is',
      'With a screen reader, the list of headings and the list of links both make sense',
      'At 320 pixels wide and at 200% zoom, nothing is cut off',
      'Every link works, including the logo, the email address and the skip link',
      'The title and description are different on each page',
    ]},
    { t: 'h', text: 'Publish it' },
    { t: 'p', text: 'Follow the steps from "Putting your site online". Then open the real address on a phone, using mobile data rather than your wifi, and send yourself a message through the form.' },
    { t: 'p', text: 'Now complete what needed the real address: og:image must be a full https address, and so must the canonical link. Paste your link into a chat with yourself to see the preview card.' },
    { t: 'h', text: 'Write a README' },
    { t: 'code', file: 'README.md', code: `# Harbour Road Runners

A three-page website for a running club, written in plain HTML.

Live: https://YOUR-NAME.github.io/club-site/

## What I paid attention to

- Works with only a keyboard, and tested with VoiceOver
- A timetable that screen readers can follow cell by cell
- A picture in two sizes, so phones download 12 KB instead of 28 KB

## What I would do next

- A page with photos of past runs
- The same site in Spanish` },
    { t: 'p', text: 'Use your own real numbers. "Tested with VoiceOver" is worth more to an employer than ten names of tools, as long as it is true, because they will ask about it.' },
    { t: 'h', text: 'Show it to the people it is for' },
    { t: 'p', text: 'Send the link to the club or the shop and ask one question: "What is missing or wrong?" Watch one person use it without helping. Fix what they stumble over, and write that down in the README too.' },
    { t: 'tip', text: 'Come back to this site in the CSS track. Replace the supplied stylesheet with your own, and you have a before and after to show.' },
  ],
  exercise: {
    task: 'Publish your site and go through the final check. Then write down the live address, the three problems you found and how you fixed each one.',
    hint: 'If you found no problems, test again with a screen reader. The first version always has some.',
    solution: `An example of good notes:

Live: https://your-name.github.io/club-site/

1. The validator found two elements with id="email" on join.html.
   The label of the second field pointed to the first one. I renamed it.
2. At 320 pixels the timetable pushed the page sideways.
   I put it in a box with overflow-x: auto and tabindex="0".
3. VoiceOver read "Read more, link" three times on the home page.
   I changed the links to say what they lead to.`,
  },
}
