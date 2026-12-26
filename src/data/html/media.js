export const accessibleTables = {
  id: 'accessible-tables',
  title: 'Tables that make sense out loud',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'When you look at a table, you glance up and left to see what a number means. A screen reader user moves through it one cell at a time. If the headers are marked up well, each cell is read with its headers: "Wednesday, Starts, 6:30 pm". If not, it is just "6:30 pm".' },
    { t: 'code', lang: 'html', code: `<style>
  table { border-collapse: collapse; }
  th, td { border: 1px solid #94a3b8; padding: 6px 12px; text-align: left; }
  caption { text-align: left; font-weight: 600; padding-bottom: 6px; }
</style>
<table>
  <caption>Swimming pool opening hours</caption>
  <thead>
    <tr>
      <th scope="col">Day</th>
      <th scope="col">Opens</th>
      <th scope="col">Closes</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Monday</th>
      <td>7:00</td>
      <td>21:00</td>
    </tr>
    <tr>
      <th scope="row">Sunday</th>
      <td colspan="2">Closed</td>
    </tr>
  </tbody>
</table>`, demo: { height: 190 }, explain: [
      '<caption> — the title of the table, always its first child. It is read out before the table',
      'scope="col" — this header describes the column below it',
      '<th scope="row"> — the first cell of a row is often a header too. It names everything to its right',
      'colspan="2" — one cell that is two columns wide. rowspan does the same downwards',
    ]},
    { t: 'h', text: 'Wide tables on small screens' },
    { t: 'p', text: 'A table will not shrink below the width of its content, so on a phone it can push the whole page sideways. Put it in a box that scrolls by itself, and make sure the keyboard can scroll it too.' },
    { t: 'code', lang: 'html', code: `<div style="overflow-x: auto" role="region" aria-labelledby="prices" tabindex="0">
  <table>
    <caption id="prices">Prices per season</caption>
    …
  </table>
</div>`, explain: [
      'overflow-x: auto — this box gets a scrollbar when its content is too wide',
      'tabindex="0" — the box can be reached with Tab, and then scrolled with the arrow keys',
      'role="region" + aria-labelledby — whoever lands on the box hears what it is',
    ]},
    { t: 'h', text: 'Good habits' },
    { t: 'list', items: [
      'One header per column, and keep merged cells rare. If you need many, two small tables are easier for everyone',
      'Do not leave header cells empty. Give the column a name, even if it is short',
      'Say it in words when a cell has no value: "Closed" or "None", instead of a dash',
      'Never use a table for layout. A screen reader announces the rows and columns, and that is confusing when they mean nothing',
      'tfoot holds the row with the totals, after tbody',
    ]},
    { t: 'tip', text: 'Read one cell in the middle of your table aloud, with only its row and column header. If that sentence is clear, the table is well built.' },
  ],
  exercise: {
    task: 'Turn this into an accessible table: add a caption, make the first row real column headers with scope, and make each fruit a row header with scope.',
    hint: 'Change td to th where the cell is a name rather than a value.',
    file: 'index.html',
    starter: `<table>
  <tr><td>Fruit</td><td>Price per kilo</td><td>In season</td></tr>
  <tr><td>Apples</td><td>$3</td><td>Autumn</td></tr>
  <tr><td>Cherries</td><td>$9</td><td>Summer</td></tr>
</table>
`,
    tests: [
      { id: 'caption', label: 'the table has a caption', expr: `!!document.querySelector('table > caption')?.textContent.trim()` },
      { id: 'cols', label: 'three column headers have scope="col"', expr: `document.querySelectorAll('tr:first-child th[scope="col"]').length === 3` },
      { id: 'rows', label: 'Apples and Cherries have scope="row"', expr: `[...document.querySelectorAll('th[scope="row"]')].map(t => t.textContent.trim()).join() === 'Apples,Cherries'` },
      { id: 'data', label: 'prices and seasons are still data cells', expr: `document.querySelectorAll('td').length === 4` },
    ],
    solution: `<table>
  <caption>Fruit prices and seasons</caption>
  <thead>
    <tr><th scope="col">Fruit</th><th scope="col">Price per kilo</th><th scope="col">In season</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Apples</th><td>$3</td><td>Autumn</td></tr>
    <tr><th scope="row">Cherries</th><td>$9</td><td>Summer</td></tr>
  </tbody>
</table>`,
  },
}

export const responsiveImages = {
  id: 'responsive-images',
  title: 'Images that suit every screen',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Images are usually the heaviest part of a page. A photo that is 4000 pixels wide looks no better on a phone, but it can take many seconds to arrive on a slow connection. You can offer several sizes and let the browser choose.' },
    { t: 'h', text: 'Always give width and height' },
    { t: 'p', text: 'The browser reads the two numbers before the file arrives and keeps a space of that shape free. Without them, the text jumps down when the picture appears, often just as someone is about to tap a link.' },
    { t: 'code', lang: 'html', code: `<img src="lake.jpg" alt="A wooden pier on a still lake" width="1200" height="800" />

<style>
  /* let it shrink, and keep its shape */
  img { max-width: 100%; height: auto; }
</style>` },
    { t: 'h', text: 'Offer several sizes with srcset' },
    { t: 'code', lang: 'html', code: `<img
  src="lake-800.jpg"
  srcset="lake-400.jpg 400w, lake-800.jpg 800w, lake-1600.jpg 1600w"
  sizes="(min-width: 900px) 800px, 100vw"
  width="1600" height="1067"
  alt="A wooden pier on a still lake"
/>`, explain: [
      'srcset="… 400w, … 800w" — the files you have, each with its real width in pixels. Write w, not px',
      'sizes="…" — how wide the image will be shown. The browser must know this before it has read your CSS',
      '(min-width: 900px) 800px — on wide screens the picture is 800 pixels wide',
      '100vw — otherwise it fills the width of the screen',
      'src="lake-800.jpg" — the fallback for software that does not understand srcset',
    ]},
    { t: 'p', text: 'An example: a phone is 400 pixels wide with 2 real pixels for each CSS pixel. The image fills the screen, so the browser needs 400 × 2 = 800 pixels, and picks lake-800.jpg. You never write that calculation yourself.' },
    { t: 'h', text: 'Different pictures with picture' },
    { t: 'p', text: 'srcset offers the same picture in different sizes. Use picture when you want to decide: another crop on phones, or a newer file format with a fallback.' },
    { t: 'code', lang: 'html', code: `<picture>
  <source media="(max-width: 600px)" srcset="team-square.jpg" />
  <source type="image/avif" srcset="team.avif" />
  <source type="image/webp" srcset="team.webp" />
  <img src="team.jpg" alt="Our team of six in the workshop" width="1200" height="600" />
</picture>`, explain: [
      '<source media="…"> — used when the screen matches, like a media query',
      '<source type="image/avif"> — used when the browser can show this format. Often much smaller than a JPEG',
      'order matters — the browser takes the first source that fits',
      '<img> — required. It is the element that is shown, and it carries the alt text',
    ]},
    { t: 'h', text: 'Load the right one first' },
    { t: 'list', items: [
      'loading="lazy" waits until the picture is nearly in view. Use it for everything below the first screen',
      'Never put loading="lazy" on the main picture at the top. That makes the page feel slower',
      'fetchpriority="high" tells the browser that the main picture matters more than the others',
    ]},
    { t: 'h', text: 'Which format?' },
    { t: 'list', items: [
      'Photos: AVIF or WebP, with JPEG as the fallback',
      'Logos, icons and simple drawings: SVG, which is sharp at any size',
      'Screenshots, and pictures with sharp text: PNG or WebP',
      'squoosh.app converts and shrinks images in your browser, and shows before and after next to each other',
    ]},
    { t: 'tip', text: 'To see which file the browser chose, right-click the image, choose Inspect, and hover over the address. DevTools shows the "current source".' },
  ],
  exercise: {
    task: 'Improve this page. The hero photo exists as cafe-480.jpg, cafe-960.jpg and cafe-1920.jpg (480, 960 and 1920 pixels wide). It is always as wide as the screen. Its shape is 1920 by 1080. The map further down should only load when it is needed, and it is 800 by 600.',
    hint: 'The hero needs srcset, sizes, width and height. Only the second image is lazy.',
    file: 'index.html',
    starter: `<img id="hero" src="cafe-1920.jpg" alt="The café at breakfast time" />
<h1>Corner Café</h1>
<p>Coffee from seven in the morning.</p>
<img id="map" src="map.png" alt="Map: we are opposite the station" />
`,
    tests: [
      { id: 'srcset', label: 'the hero offers all three widths', expr: `['cafe-480.jpg 480w', 'cafe-960.jpg 960w', 'cafe-1920.jpg 1920w'].every(s => document.querySelector('#hero').srcset.replace(/\\s+/g, ' ').includes(s))` },
      { id: 'sizes', label: 'sizes says it fills the screen', expr: `document.querySelector('#hero').sizes.trim() === '100vw'` },
      { id: 'dimensions', label: 'both images have their width and height', expr: `(() => { const g = (id, a) => document.querySelector(id).getAttribute(a); return g('#hero', 'width') / g('#hero', 'height') === 1920 / 1080 && g('#map', 'width') === '800' && g('#map', 'height') === '600' })()` },
      { id: 'lazy', label: 'only the map is lazy', expr: `document.querySelector('#map').loading === 'lazy' && document.querySelector('#hero').loading !== 'lazy'` },
    ],
    solution: `<img id="hero"
  src="cafe-960.jpg"
  srcset="cafe-480.jpg 480w, cafe-960.jpg 960w, cafe-1920.jpg 1920w"
  sizes="100vw"
  width="1920" height="1080"
  alt="The café at breakfast time"
  fetchpriority="high" />
<h1>Corner Café</h1>
<p>Coffee from seven in the morning.</p>
<img id="map" src="map.png" width="800" height="600" loading="lazy" alt="Map: we are opposite the station" />`,
  },
}

export const figuresEmbeds = {
  id: 'figures-embeds',
  title: 'Figures, captions & embeds',
  minutes: 14,
  blocks: [
    { t: 'h', text: 'A picture with a caption' },
    { t: 'code', lang: 'html', code: `<figure>
  <img src="chart.png" width="640" height="360"
       alt="Bar chart. Sales rise from 20 in January to 75 in June." />
  <figcaption>Sales doubled after we opened on Sundays.</figcaption>
</figure>`, explain: [
      '<figure> — content that belongs together with its caption: a photo, chart, quote or piece of code',
      '<figcaption> — the caption, visible to everyone. First or last inside the figure',
      'alt — still needed. alt replaces the picture, while the caption adds to it, so they should not say the same thing',
    ]},
    { t: 'h', text: 'Video with captions' },
    { t: 'code', lang: 'html', code: `<video controls width="640" height="360" poster="tour-cover.jpg" preload="metadata">
  <source src="tour.webm" type="video/webm" />
  <source src="tour.mp4" type="video/mp4" />
  <track kind="captions" src="tour.en.vtt" srclang="en" label="English" default />
  <a href="tour.mp4">Download the video</a>
</video>`, explain: [
      'controls — play, pause and volume buttons that also work with the keyboard',
      'poster — the picture shown before it plays',
      'preload="metadata" — fetches only the length and size, not the whole film',
      '<source> — the browser plays the first format it understands',
      '<track kind="captions"> — text on top of the video. default switches it on',
    ]},
    { t: 'p', text: 'Captions are a plain text file with times. They serve deaf people first, but also everyone who watches without sound on the train.' },
    { t: 'code', file: 'tour.en.vtt', code: `WEBVTT

00:00:01.000 --> 00:00:04.000
Welcome to our workshop.

00:00:04.500 --> 00:00:07.000
[machine starts]` },
    { t: 'list', items: [
      'Write down sounds that matter, such as [door slams], and who is speaking if you cannot see it',
      'Captions made by software contain mistakes. Always read them through',
      'For audio such as a podcast, put a transcript on the page',
      'Do not start sound by itself. Browsers block it, and visitors hate it',
      'A silent background video needs autoplay muted loop playsinline, plus a way to pause it',
    ]},
    { t: 'h', text: 'Put another page inside yours' },
    { t: 'p', text: 'An iframe is a window onto another page: a map, a video player or a booking tool. The code inside comes from someone else, so give it a name and only the permissions it needs.' },
    { t: 'code', lang: 'html', code: `<iframe
  src="https://www.youtube-nocookie.com/embed/VIDEO_ID"
  title="Video: how we roast our coffee"
  width="560" height="315"
  loading="lazy"
  allow="fullscreen"
></iframe>`, explain: [
      'title — required for accessibility. It is what a screen reader announces before entering the frame',
      'loading="lazy" — an embedded player can load more than your whole page, so wait until it is needed',
      'allow="fullscreen" — a list of what the inner page may use. Leave out the camera, microphone and so on',
      'youtube-nocookie.com — YouTube\'s version of the player with less tracking',
      'sandbox — a further attribute that switches off scripts, forms and more in pages you do not trust',
    ]},
    { t: 'tip', text: 'A lighter option is a picture of the video that links to it. It costs one image, sends no data to another company, and nobody has to accept cookies.' },
  ],
  exercise: {
    task: 'Build a page section with: a figure that holds an image and a caption (the alt text and the caption must differ), a video with controls and an English captions track, and an embedded map in an iframe with a title that loads lazily.',
    hint: 'Any file names will do, since the files are not there. The checks look at your HTML.',
    file: 'index.html',
    starter: `<h2>Visit our studio</h2>\n\n`,
    tests: [
      { id: 'figure', label: 'a figure has an image and a caption', expr: `!!document.querySelector('figure img[src]') && !!document.querySelector('figure > figcaption')?.textContent.trim()` },
      { id: 'alt', label: 'the alt text describes the image and differs from the caption', expr: `(() => { const a = document.querySelector('figure img')?.alt.trim() ?? ''; return a.length >= 5 && a !== document.querySelector('figcaption')?.textContent.trim() })()` },
      { id: 'captions', label: 'the video has controls and English captions', expr: `!!document.querySelector('video[controls] track[kind="captions"][srclang^="en"][src]')` },
      { id: 'iframe', label: 'the iframe has a title and loads lazily', expr: `(() => { const f = document.querySelector('iframe[src]'); return !!f?.title.trim() && f.loading === 'lazy' })()` },
    ],
    solution: `<h2>Visit our studio</h2>

<figure>
  <img src="studio.jpg" width="1200" height="800" alt="Two potters at their wheels in front of a large window" />
  <figcaption>The studio on a Saturday morning</figcaption>
</figure>

<video controls width="640" height="360" preload="metadata">
  <source src="tour.mp4" type="video/mp4" />
  <track kind="captions" src="tour.en.vtt" srclang="en" label="English" default />
</video>

<iframe
  src="https://www.openstreetmap.org/export/embed.html"
  title="Map showing our studio"
  width="600" height="400"
  loading="lazy"></iframe>`,
  },
}

export const svgIcons = {
  id: 'svg-icons',
  title: 'SVG: icons and drawings in code',
  minutes: 13,
  blocks: [
    { t: 'p', text: 'A photo is a grid of coloured dots. An SVG is a list of shapes, written in tags that look like HTML. It stays sharp at any size, the file is tiny, and CSS can change its colours.' },
    { t: 'code', lang: 'html', code: `<svg viewBox="0 0 100 60" width="300">
  <rect x="5" y="10" width="30" height="40" rx="4" fill="#0ea5e9" />
  <circle cx="55" cy="30" r="14" fill="#f59e0b" />
  <line x1="75" y1="10" x2="95" y2="50" stroke="#1e293b" stroke-width="3" />
</svg>`, demo: { height: 220 }, explain: [
      'viewBox="0 0 100 60" — the drawing has its own grid: it starts at 0,0 and is 100 wide and 60 high',
      'width="300" — how large it is shown. The grid stretches to fit, and the height follows',
      '<rect> — a rectangle at x, y. rx rounds the corners',
      '<circle> — cx and cy are the centre, r is the radius',
      'stroke — the colour of a line or outline. fill is the colour inside',
    ]},
    { t: 'h', text: 'Icons that follow the text colour' },
    { t: 'p', text: 'Icon libraries give you SVG code with one or more path elements. A path is a line drawn by coordinates. You copy it, you do not write it. The value currentColor makes it take the colour of the text around it.' },
    { t: 'code', lang: 'html', code: `<style>
  button { display: inline-flex; gap: 8px; align-items: center; padding: 10px 16px; font: inherit; color: #be123c; }
  button:hover { color: #1d4ed8; }
</style>
<button>
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <path d="M5 12h14M12 5v14" />
  </svg>
  Add a photo
</button>`, demo: { height: 80 }, explain: [
      'aria-hidden="true" — the button already has text, so screen readers should skip the drawing',
      'stroke="currentColor" — the icon changes together with the text on hover',
      'M5 12h14 — move to 5,12, then draw 14 to the right. v14 draws 14 down',
    ]},
    { t: 'h', text: 'When the icon is all there is' },
    { t: 'code', lang: 'html', code: `<!-- a button with only an icon: name the button -->
<button aria-label="Close">
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
    <path d="M5 5l14 14M19 5L5 19" />
  </svg>
</button>

<!-- a drawing with information: treat it as an image -->
<svg role="img" aria-label="Rating: 4 out of 5 stars" viewBox="0 0 100 20">…</svg>` },
    { t: 'h', text: 'In the page, or as a file?' },
    { t: 'list', items: [
      'Write the svg in the page when CSS should change its colours, as with icons',
      'Use <img src="logo.svg" alt="…"> for a logo or illustration. The browser can cache it, and your HTML stays short',
      'An SVG file can contain scripts. Only use files you trust, and never show an uploaded one inside your page',
    ]},
    { t: 'tip', text: 'Never remove the viewBox. Without it, changing the width cuts the drawing off instead of scaling it.' },
  ],
  exercise: {
    task: 'Draw a traffic light: an SVG with a viewBox, one rectangle, and three circles below each other, filled red, orange and green. Give the whole drawing a name for screen readers. Then add a button that only shows a plus icon, with the name "Add".',
    hint: 'role="img" and aria-label go on the svg. For the button, the aria-label goes on the button and aria-hidden on its icon.',
    file: 'index.html',
    starter: `<svg width="100">\n\n</svg>\n`,
    tests: [
      { id: 'viewbox', label: 'the drawing has a viewBox', expr: `/^\\s*[\\d.-]+[\\s,]+[\\d.-]+[\\s,]+[\\d.]+[\\s,]+[\\d.]+\\s*$/.test(document.querySelector('svg')?.getAttribute('viewBox') ?? '')` },
      { id: 'shapes', label: 'one rectangle, and three circles from top to bottom', expr: `(() => { const s = document.querySelector('svg'), c = [...s.querySelectorAll('circle')].map(x => x.getBoundingClientRect()); return s.querySelectorAll('rect').length === 1 && c.length === 3 && c.every(b => b.width > 0) && c[0].top < c[1].top && c[1].top < c[2].top })()` },
      { id: 'colours', label: 'each circle has its own colour', expr: `(() => { const c = [...document.querySelector('svg').querySelectorAll('circle')].map(x => getComputedStyle(x).fill); return c.length === 3 && new Set(c).size === 3 })()` },
      { id: 'name', label: 'the drawing is an image with a name', expr: `(() => { const s = document.querySelector('svg'); return s.getAttribute('role') === 'img' && !!s.getAttribute('aria-label')?.trim() })()` },
      { id: 'button', label: 'the button is called Add and hides its icon', expr: `(() => { const b = document.querySelector('button'); return b?.getAttribute('aria-label') === 'Add' && b.querySelector('svg')?.getAttribute('aria-hidden') === 'true' })()` },
    ],
    solution: `<svg width="100" viewBox="0 0 40 100" role="img" aria-label="Traffic light">
  <rect x="2" y="2" width="36" height="96" rx="8" fill="#1e293b" />
  <circle cx="20" cy="20" r="12" fill="red" />
  <circle cx="20" cy="50" r="12" fill="orange" />
  <circle cx="20" cy="80" r="12" fill="green" />
</svg>

<button aria-label="Add">
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
    <path d="M5 12h14M12 5v14" />
  </svg>
</button>`,
  },
}
