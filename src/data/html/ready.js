export const searchData = {
  id: 'search-structured-data',
  title: 'Being found: search engines & structured data',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'A search engine visits your page, follows the links and tries to understand what it is about. You cannot trick it for long, but you can make its work easy. Most of that is the HTML you already write: one clear h1, real headings, honest link text and alt text.' },
    { t: 'h', text: 'One address per page' },
    { t: 'code', lang: 'html', code: `<head>
  <title>Sourdough course for beginners | Mill Street Bakery</title>
  <meta name="description" content="Bake your first sourdough in one Saturday morning. Small groups, all ingredients included." />
  <link rel="canonical" href="https://millstreet.example/courses/sourdough" />
</head>`, explain: [
      'title — different on every page, the most specific words first, and the name of the site last',
      'description — often shown under the title in the results. It does not raise your position, but a good one gets more clicks',
      'rel="canonical" — the official address, for when the same page can be reached in several ways, such as with ?ref=mail behind it',
    ]},
    { t: 'h', text: 'Pages that should stay out of search' },
    { t: 'code', lang: 'html', code: `<!-- on a thank-you page or a draft -->
<meta name="robots" content="noindex" />` },
    { t: 'p', text: 'This keeps the page out of the results, but anyone with the address can still open it. It is not a lock. Private pages need a login.' },
    { t: 'h', text: 'Two small files next to index.html' },
    { t: 'code', file: 'robots.txt', code: `User-agent: *
Allow: /

Sitemap: https://millstreet.example/sitemap.xml` },
    { t: 'code', file: 'sitemap.xml', code: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://millstreet.example/</loc></url>
  <url><loc>https://millstreet.example/courses/sourdough</loc></url>
</urlset>` },
    { t: 'p', text: 'robots.txt tells crawlers where they may go, and the sitemap lists the pages you want them to know. A small site whose pages all link to each other works fine without a sitemap.' },
    { t: 'h', text: 'Structured data: facts a machine can read' },
    { t: 'p', text: 'You can also describe a business, event or recipe as data. Search engines may use it to show opening hours, dates or stars next to your result. It is a script tag that holds JSON and never runs.' },
    { t: 'code', lang: 'html', code: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Bakery",
  "name": "Mill Street Bakery",
  "telephone": "+1-415-555-0123",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "12 Mill Street",
    "addressLocality": "Springfield"
  },
  "openingHours": "Tu-Su 07:00-15:00"
}
</script>`, explain: [
      'type="application/ld+json" — marks this as data, so the browser does not run it',
      '"@context" — says that the words come from schema.org, the shared dictionary',
      '"@type" — what this is: Bakery, Event, Recipe, Product…',
      'JSON rules — double quotes everywhere, and no comma after the last item',
      'only true facts — everything in here must also be visible on the page',
    ]},
    { t: 'tip', text: 'Check it with the validator at validator.schema.org. After publishing, Google Search Console is free and shows which of your pages are found, and with which search words.' },
  ],
  exercise: {
    task: 'Write the head for one event page: a title, a description of at least 50 characters, a canonical link with a full https address, and structured data of the type Event with a name and a startDate.',
    hint: 'startDate is written as "2027-05-01T19:00". A missing quote or an extra comma makes the whole block invalid.',
    file: 'index.html',
    starter: `<head>\n  <meta charset="UTF-8" />\n\n</head>\n`,
    tests: [
      { id: 'title', label: 'the page has a title', expr: `document.title.trim().length >= 5` },
      { id: 'description', label: 'the description has 50 to 200 characters', expr: `(() => { const n = document.querySelector('meta[name="description"]')?.content.trim().length ?? 0; return n >= 50 && n <= 200 })()` },
      { id: 'canonical', label: 'the canonical link is a full https address', expr: `/^https:\\/\\/.+/.test(document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '')` },
      { id: 'data', label: 'the structured data is valid JSON for an Event', expr: `(() => { const d = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent); return d['@context'].includes('schema.org') && d['@type'] === 'Event' && !!d.name })()` },
      { id: 'date', label: 'startDate is a real date', expr: `(() => { const s = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent).startDate; return /^\\d{4}-\\d{2}-\\d{2}/.test(s) && !isNaN(new Date(s)) })()` },
    ],
    solution: `<head>
  <meta charset="UTF-8" />
  <title>Jazz in the park, 1 May | City Music</title>
  <meta name="description" content="A free open-air jazz evening in Central Park on 1 May. Bring a blanket and stay for the late set." />
  <link rel="canonical" href="https://citymusic.example/events/jazz-in-the-park" />
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Event",
    "name": "Jazz in the park",
    "startDate": "2027-05-01T19:00",
    "location": { "@type": "Place", "name": "Central Park" }
  }
  </script>
</head>`,
  },
}

export const fastLoading = {
  id: 'fast-loading',
  title: 'HTML that loads fast',
  minutes: 13,
  blocks: [
    { t: 'p', text: 'The browser reads your HTML from top to bottom and shows the page as it goes. Some lines make it stop and wait. Knowing which ones is the cheapest speed improvement there is.' },
    { t: 'h', text: 'Scripts: use defer' },
    { t: 'code', lang: 'html', code: `<!-- stops reading the page until the file has arrived and run -->
<script src="app.js"></script>

<!-- downloads in the background, runs when the page is complete -->
<script src="app.js" defer></script>

<!-- downloads in the background, runs the moment it arrives -->
<script src="statistics.js" async></script>

<!-- modules behave like defer without being asked -->
<script type="module" src="main.js"></script>`, explain: [
      'no attribute — the visitor looks at a blank page while the file loads',
      'defer — the right choice for almost everything. Several files run in the order you wrote them',
      'async — for scripts that stand alone, such as visitor statistics. The order is not guaranteed',
      'type="module" — deferred automatically, and lets the file use import',
    ]},
    { t: 'p', text: 'defer has a second benefit: by the time your code runs, every element exists. Without it, document.querySelector returns null for anything further down the page.' },
    { t: 'h', text: 'CSS: in the head, and not too much' },
    { t: 'p', text: 'The browser shows nothing until the stylesheets in the head have arrived, because an unstyled page that suddenly changes looks broken. Keep the number of files small, and do not use @import inside CSS, which makes one file wait for another.' },
    { t: 'h', text: 'Tell the browser what comes next' },
    { t: 'code', lang: 'html', code: `<head>
  <link rel="preconnect" href="https://cdn.example.com" />
  <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <img src="hero.jpg" fetchpriority="high" width="1200" height="600" alt="…" />
</body>`, explain: [
      'preconnect — opens the connection to another server early. For one or two that you surely need',
      'preload — fetches a file now that would only be discovered later, such as a font used in your CSS',
      'as="font" + crossorigin — both are needed for fonts, or the file is downloaded twice',
      'fetchpriority="high" — for the one picture that dominates the first screen',
    ]},
    { t: 'p', text: 'These are hints for special cases. If everything is marked as urgent, nothing is.' },
    { t: 'h', text: 'What visitors notice' },
    { t: 'list', items: [
      'LCP: when the largest thing on the first screen has appeared. Good is within 2.5 seconds',
      'CLS: how much the page jumps around while loading. Good is 0.1 or lower. Giving images a width and height helps most',
      'INP: how quickly the page reacts to a click or key press. Good is 200 milliseconds or less',
    ]},
    { t: 'h', text: 'Measure it' },
    { t: 'p', text: 'Open the page in a private window in Chrome, open DevTools, choose Lighthouse and press Analyze. It gives you a list with the biggest savings first. For a published page, pagespeed.web.dev does the same and adds measurements from real visitors when there are enough of them.' },
    { t: 'tip', text: 'Your own computer is the fastest one your site will ever see. In the Network tab, choose "Slow 4G" and load your page once like that.' },
  ],
  exercise: {
    task: 'Speed up this page. app.js needs the elements on the page and must run after menu.js. statistics.js stands alone. The first photo is the main one, and the second is far down the page. Both are 1200 by 800.',
    hint: 'Two scripts are deferred, one is async. One image is urgent, the other is lazy.',
    file: 'index.html',
    starter: `<script src="menu.js"></script>
<script src="app.js"></script>
<script src="statistics.js"></script>

<img id="main-photo" src="market.jpg" alt="Market stalls full of fruit" />
<h1>Saturday market</h1>
<p>Every week from eight until noon.</p>
<img id="last-photo" src="parking.jpg" alt="The car park behind the church" />
`,
    tests: [
      { id: 'defer', label: 'menu.js and app.js wait for the page, in that order', expr: `(() => { const s = [...document.querySelectorAll('script[src]')], m = s.find(x => x.src.endsWith('menu.js')), a = s.find(x => x.src.endsWith('app.js')); return m.defer && a.defer && !m.async && !a.async && s.indexOf(m) < s.indexOf(a) })()` },
      { id: 'async', label: 'statistics.js is async', expr: `document.querySelector('script[src$="statistics.js"]').async` },
      { id: 'space', label: 'both photos reserve their space', expr: `['#main-photo', '#last-photo'].every(i => { const e = document.querySelector(i); return e.getAttribute('width') === '1200' && e.getAttribute('height') === '800' })` },
      { id: 'priority', label: 'the main photo is urgent and the last one is lazy', expr: `(() => { const m = document.querySelector('#main-photo'), l = document.querySelector('#last-photo'); return m.getAttribute('fetchpriority') === 'high' && m.getAttribute('loading') !== 'lazy' && l.getAttribute('loading') === 'lazy' })()` },
    ],
    solution: `<script src="menu.js" defer></script>
<script src="app.js" defer></script>
<script src="statistics.js" async></script>

<img id="main-photo" src="market.jpg" width="1200" height="800" fetchpriority="high" alt="Market stalls full of fruit" />
<h1>Saturday market</h1>
<p>Every week from eight until noon.</p>
<img id="last-photo" src="parking.jpg" width="1200" height="800" loading="lazy" alt="The car park behind the church" />`,
  },
}

export const checkValidate = {
  id: 'check-validate',
  title: 'Finding mistakes in your HTML',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'HTML never shows an error. If you forget a closing tag, the browser guesses what you meant and carries on. The page may look fine today and fall apart when you add CSS, or behave oddly for a screen reader. So you have to go looking for mistakes.' },
    { t: 'h', text: 'What the browser really made of it' },
    { t: 'code', lang: 'html', code: `<!-- what you wrote -->
<p>Our menu:
  <ul><li>Soup</li></ul>
</p>

<!-- what the browser made of it -->
<p>Our menu:</p>
<ul><li>Soup</li></ul>
<p></p>`, explain: [
      '<p> — may only contain text and inline elements, not a list, div or heading',
      '<ul> — so the browser closes the paragraph before the list starts',
      '</p> — and turns the leftover closing tag into an empty paragraph',
    ]},
    { t: 'p', text: 'View source shows the file you wrote. The Elements tab in DevTools shows the result after the repairs. When a style or script does not work as you expect, compare the two.' },
    { t: 'h', text: 'Use a validator' },
    { t: 'p', text: 'A validator reads your file and lists every mistake with its line number. html-validate is a free one that runs on your own computer. Install Node.js from nodejs.org once, open the terminal in VS Code (Terminal, then New Terminal), and run the command below in the folder of your site. The first time, it asks whether it may download the tool: answer y.' },
    { t: 'code', lang: 'bash', code: `npx html-validate --preset standard "*.html"`, explain: [
      'npx — comes with Node.js, and downloads and runs a tool without installing it for good',
      '--preset standard — checks the rules of HTML itself and leaves out questions of taste',
      '"*.html" — every HTML file in this folder. No output means no mistakes',
    ]},
    { t: 'p', text: 'This is what it says about a page with four mistakes. The numbers are the line and the column. Always fix the first one first: one missing tag often causes several messages below it.' },
    { t: 'code', lang: 'text', code: `join.html
   5:45  error  Duplicate ID "email"
   6:8   error  <ul> element is not permitted as content under <span>
   9:32  error  Stray end tag '</div>'
  12:2   error  Unclosed element '<section>'`, explain: [
      'Duplicate ID — the same id twice. Labels and links then point to the first one only',
      'not permitted as content — an element in a place where it does not belong',
      'Stray end tag — a closing tag without an opening one, usually after deleting something',
      'Unclosed element — the opposite: the closing tag is missing',
    ]},
    { t: 'tip', text: 'The best-known validator is the one of the W3C at validator.w3.org, where you paste in your HTML. The W3C switched it off after a break-in in December 2026. If it is back when you read this, use it as a second opinion.' },
    { t: 'h', text: 'The mistakes everyone makes' },
    { t: 'list', items: [
      'Tags closed in the wrong order: <b><i>text</b></i>. The last one opened must be closed first',
      'A forgotten quote: class="card. Everything up to the next quote becomes part of the class',
      'A link inside a link, or a button inside a link. Neither is allowed',
      'A div directly inside ul or ol. Only li may be there',
      'The same id used in two places, often after copying a form field',
    ]},
    { t: 'h', text: 'Check accessibility too' },
    { t: 'p', text: 'The free axe DevTools extension and the Lighthouse tab find missing labels, weak contrast and skipped heading levels. They cannot tell whether your alt text is true or your page is understandable, so the keyboard and screen reader tests from the last module still count.' },
    { t: 'h', text: 'Let the editor help' },
    { t: 'list', items: [
      'In VS Code, install Prettier and switch on "Format on save". If the indentation suddenly looks wrong, a tag is missing nearby',
      'Click a tag name in VS Code and it highlights the matching one',
      'Check after every change, not at the end. One mistake at a time is easy',
    ]},
    { t: 'tip', text: 'If a problem makes no sense, cut half of the page out and look again. Keep halving the part that has the problem, and you will find any mistake within a few steps.' },
  ],
  exercise: {
    task: 'This page contains five mistakes: a list inside a paragraph, a div directly inside a list, an id used twice, an image without alt, and a button inside a link. Fix them all and keep the content.',
    hint: 'Close the paragraph before the list. The link to /menu only needs text.',
    file: 'index.html',
    starter: `<h1 id="title">Corner Café</h1>
<p>We serve:
  <ul>
    <li>Coffee</li>
    <div>Cake</div>
  </ul>
</p>
<h2 id="title">Find us</h2>
<img src="map.png">
<a href="/menu"><button>See the menu</button></a>
`,
    tests: [
      { id: 'paragraph', label: 'the list is not inside a paragraph', expr: `!!document.querySelector('ul') && [...document.querySelectorAll('p')].every(p => p.textContent.trim())` },
      { id: 'list', label: 'the list holds Coffee and Cake as li elements', expr: `(() => { const c = [...document.querySelector('ul').children]; return c.length === 2 && c.every(e => e.tagName === 'LI') && c[1].textContent.trim() === 'Cake' })()` },
      { id: 'ids', label: 'every id is unique', expr: `(() => { const i = [...document.querySelectorAll('[id]')].map(e => e.id); return new Set(i).size === i.length })()` },
      { id: 'alt', label: 'the map has alt text', expr: `document.querySelector('img').alt.trim().length >= 3` },
      { id: 'link', label: 'the menu link has no button inside', expr: `(() => { const a = document.querySelector('a[href="/menu"]'); return a.children.length === 0 && a.textContent.trim() === 'See the menu' })()` },
    ],
    solution: `<h1 id="title">Corner Café</h1>
<p>We serve:</p>
<ul>
  <li>Coffee</li>
  <li>Cake</li>
</ul>
<h2 id="find-us">Find us</h2>
<img src="map.png" alt="Map: we are on the corner of Mill Street and the market square">
<a href="/menu">See the menu</a>`,
  },
}

export const publish = {
  id: 'publish-site',
  title: 'Putting your site online',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'A site made of HTML, CSS and JavaScript files needs no server program. Any host that hands out files will do, and several are free. This lesson uses GitHub Pages, because the Git track has already shown you how to push a project to GitHub.' },
    { t: 'h', text: 'Before you publish' },
    { t: 'list', items: [
      'The start page is called index.html, and it is at the top of the project, not inside a folder',
      'All file names are lowercase and without spaces, and your links use exactly the same letters',
      'Links between your pages are relative: about.html, not /about.html or C:\\…',
      'There are no passwords or private details in any file. Everything in the folder becomes public',
    ]},
    { t: 'h', text: 'Publish with GitHub Pages' },
    { t: 'code', lang: 'bash', code: `# in your project folder
git init -b main
git add .
git commit -m "First version of my site"

# create an empty public repository called my-site on GitHub first
git remote add origin https://github.com/YOUR-NAME/my-site.git
git push -u origin main` },
    { t: 'list', items: [
      'Open the repository on GitHub and go to Settings, then Pages',
      'Under "Build and deployment", choose "Deploy from a branch"',
      'Choose the branch main and the folder / (root), then Save',
      'After a minute or two, your site is at https://YOUR-NAME.github.io/my-site/',
    ]},
    { t: 'p', text: 'From now on, every push to main updates the site. If you still see the old version, wait a minute and reload.' },
    { t: 'h', text: 'It works at home, but not online' },
    { t: 'code', lang: 'text', code: `Picture missing?      Photo.JPG and photo.jpg are two different files on the server
Page has no style?    <link href="/style.css"> looks at YOUR-NAME.github.io/style.css
                      Your site is one folder deeper, so write href="style.css"
404 on the start?     index.html is missing, or it is in a folder
Old version?          Check the Actions tab: the last update may still be running` },
    { t: 'h', text: 'A page for wrong addresses' },
    { t: 'p', text: 'Add a file called 404.html at the top of the project. GitHub Pages shows it for every address that does not exist. Say what happened and link to the start page. This one page needs full addresses, since it can be shown at any depth.' },
    { t: 'code', file: '404.html', code: `<main>
  <h1>This page does not exist</h1>
  <p>The link may be old. <a href="https://YOUR-NAME.github.io/my-site/">Go to the start page</a></p>
</main>` },
    { t: 'h', text: 'Your own domain' },
    { t: 'p', text: 'You rent a name such as millstreetbakery.com from a registrar, per year. In its DNS settings you point the name at your host, and you enter the name in the Pages settings. Then switch on "Enforce HTTPS", so that everything visitors send is encrypted.' },
    { t: 'tip', text: 'Send the link to someone and watch them use it on their own phone, without explaining anything. Five minutes of that teaches you more than an hour of looking at it yourself.' },
  ],
  exercise: {
    task: 'This page works on your computer but breaks on GitHub Pages at your-name.github.io/my-site/. The files are style.css, images/team.jpg and contact.html, all next to or below index.html. Fix the three addresses. Then publish a page of your own with the steps above.',
    hint: 'No leading slash, no drive letter, and the same capitals as the real file.',
    file: 'index.html',
    starter: `<link rel="stylesheet" href="/style.css" />
<h1>Our team</h1>
<img src="Images/Team.JPG" alt="The four of us in the garden" />
<a href="C:\\Users\\me\\my-site\\contact.html">Contact us</a>
`,
    tests: [
      { id: 'css', label: 'the stylesheet is found next to the page', expr: `/^(\\.\\/)?style\\.css$/.test(document.querySelector('link[rel="stylesheet"]').getAttribute('href'))` },
      { id: 'image', label: 'the picture path matches the real file', expr: `/^(\\.\\/)?images\\/team\\.jpg$/.test(document.querySelector('img').getAttribute('src'))` },
      { id: 'link', label: 'the contact link works for everybody', expr: `/^(\\.\\/)?contact\\.html$/.test(document.querySelector('a').getAttribute('href'))` },
    ],
    solution: `<link rel="stylesheet" href="style.css" />
<h1>Our team</h1>
<img src="images/team.jpg" alt="The four of us in the garden" />
<a href="contact.html">Contact us</a>`,
  },
}
