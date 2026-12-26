export const linksPaths = {
  id: 'links-paths',
  title: 'Files, folders & links that work',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'A website is a folder of files. A link or image breaks when the path in your HTML does not match where the file really is, so it pays to learn paths once and properly.' },
    { t: 'code', lang: 'text', code: `my-site/
├── index.html
├── about.html
├── images/
│   └── team.jpg
└── blog/
    ├── index.html
    └── first-post.html` },
    { t: 'h', text: 'Paths start from the page you are on' },
    { t: 'p', text: 'A relative path is a set of directions from the current file. The same picture therefore needs a different path from a page in a different folder.' },
    { t: 'code', file: 'blog/first-post.html', code: `<a href="index.html">All posts</a>
<a href="../about.html">About us</a>
<img src="../images/team.jpg" alt="The four of us outside the studio" />
<a href="/about.html">About us, from the top of the site</a>`, explain: [
      'index.html — no folder in front, so look next to this file: blog/index.html',
      '../about.html — .. means "go up one folder", then find about.html',
      '../images/team.jpg — up one folder, then down into images',
      '/about.html — a leading slash starts at the top of the website. It works on a server, but not when you open the file by double-clicking',
    ]},
    { t: 'h', text: 'Links inside a page' },
    { t: 'p', text: 'A # followed by an id jumps to that element. Put it after a file name to jump to a section of another page. The browser also moves the reading position there, so it is useful for keyboard users as well as for a table of contents.' },
    { t: 'code', lang: 'html', code: `<nav aria-label="On this page">
  <a href="#prices">Prices</a>
</nav>

<h2 id="prices">Prices</h2>

<!-- from another page -->
<a href="about.html#prices">See our prices</a>

<!-- email, phone and download links -->
<a href="mailto:hello@example.com">hello@example.com</a>
<a href="tel:+14155550123">+1 415 555 0123</a>
<a href="menu.pdf" download>Download the menu (PDF, 200 KB)</a>` },
    { t: 'h', text: 'Rules that prevent broken links' },
    { t: 'list', items: [
      'Use lowercase file names with hyphens: our-team.html, not Our Team.html. Many servers treat Team.jpg and team.jpg as different files, even if your own computer does not',
      'Name the main page of each folder index.html. Servers show it when someone visits the folder itself',
      'Write link text that makes sense alone. Screen reader users can list all links on a page, and ten links called "click here" tell them nothing',
      'Never use a path such as C:\\Users\\me\\cat.jpg. It only exists on your computer',
    ]},
    { t: 'tip', text: 'When an image does not show, open DevTools, go to the Network tab and reload. The broken file is listed in red with the exact address the browser tried.' },
  ],
  exercise: {
    task: 'You are writing blog/first-post.html from the folder above. Add a link to about.html, the team picture with alt text, a link that jumps to a section with the id comments, and an h2 with that id. Use relative paths that start with .. where you need to leave the folder.',
    hint: 'about.html and images/ are both one folder up from blog/.',
    file: 'index.html',
    starter: `<!-- this file is blog/first-post.html -->\n<h1>Our first post</h1>\n\n`,
    tests: [
      { id: 'about', label: 'a link leads up to about.html', expr: `!!document.querySelector('a[href="../about.html"]')?.textContent.trim()` },
      { id: 'image', label: 'the picture path goes up, then into images, and has alt text', expr: `document.querySelector('img[src="../images/team.jpg"]')?.alt.trim().length >= 5` },
      { id: 'jump', label: 'a link jumps to #comments', expr: `!!document.querySelector('a[href="#comments"]')?.textContent.trim()` },
      { id: 'target', label: 'the h2 has the id comments', expr: `document.querySelector('#comments')?.tagName === 'H2'` },
    ],
    solution: `<h1>Our first post</h1>
<p>
  Written by <a href="../about.html">our team</a>.
  <a href="#comments">Skip to the comments</a>
</p>
<img src="../images/team.jpg" alt="The four of us outside the studio" />

<h2 id="comments">Comments</h2>`,
  },
}

export const textMeaning = {
  id: 'text-meaning',
  title: 'The right tag for every piece of text',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'Between headings and paragraphs there is a whole set of small tags for dates, code, definitions, quotes and prices. They cost nothing to use, and they let browsers, search engines and screen readers treat each piece correctly.' },
    { t: 'code', lang: 'html', code: `<p>Doors open at <time datetime="2027-03-14T19:00">7 pm on 14 March</time>.</p>
<p>Tickets were <del>$20</del> <ins>$15</ins> each. <small>Fees not included.</small></p>
<p>Press <kbd>Ctrl</kbd> + <kbd>S</kbd> to save, then run <code>npm start</code>.</p>
<p>The <abbr title="World Wide Web Consortium">W3C</abbr> looks after web standards.</p>
<p>Search results for "sun": <mark>sun</mark>flower, <mark>sun</mark>rise</p>
<p>Water is H<sub>2</sub>O, and 3<sup>2</sup> is 9.</p>`, demo: { height: 290, phone: 300 }, explain: [
      '<time datetime="…"> — people read the text, programs read datetime, always as year-month-day',
      '<del> and <ins> — text that was removed and text that replaced it',
      '<kbd> — a key to press. <code> is for code and file names',
      '<abbr title="…"> — a short form with its full name. Touch screens never show the title, so also write it out once in the text',
      '<mark> — highlighted because it is relevant right now, such as a search match',
      '<sub> / <sup> — text below or above the line',
    ]},
    { t: 'h', text: 'Pairs of names and values: the description list' },
    { t: 'p', text: 'Opening hours, product details and glossaries are pairs, and a normal list does not say which part belongs to which. A dl does: dt is the name, dd is the value.' },
    { t: 'code', lang: 'html', code: `<dl>
  <dt>Material</dt>
  <dd>Solid oak</dd>
  <dt>Colours</dt>
  <dd>Natural</dd>
  <dd>Black</dd>
</dl>`, demo: { height: 160 } },
    { t: 'h', text: 'Lists inside lists' },
    { t: 'p', text: 'A nested list goes inside the li it belongs to, before that li closes. Placing it between two li elements is a common mistake, because a ul may only contain li elements.' },
    { t: 'code', lang: 'html', code: `<ol start="3">
  <li>Mix the dry ingredients
    <ul>
      <li>200 g flour</li>
      <li>1 tsp salt</li>
    </ul>
  </li>
  <li>Add the water</li>
</ol>`, demo: { height: 150 } },
    { t: 'h', text: 'Quotes, code blocks and special characters' },
    { t: 'code', lang: 'html', code: `<blockquote cite="https://example.com/review">
  <p>The best coffee in town.</p>
</blockquote>
<p>From <cite>The Daily Bean</cite></p>

<pre><code>&lt;h1&gt;Hello&lt;/h1&gt;</code></pre>

<p>Fish &amp; chips &copy; 2027&nbsp;Harbour&nbsp;Café</p>`, demo: { height: 210 }, explain: [
      '<blockquote> — a longer quote from somewhere else. For a few words inside a sentence, use <q>',
      '<cite> — the name of a work: a book, film or article',
      '<pre> — keeps spaces and line breaks exactly as typed. Combine it with code for code blocks',
      '&lt; and &gt; — how you write < and > as text, so the browser does not read them as tags',
      '&amp; — how you write & as text',
      '&nbsp; — a space where the line will never break',
    ]},
    { t: 'tip', text: 'strong and b look the same, and so do em and i. Use strong for importance and em for stress. b and i are for text that only looks different by convention, such as a product name or a word from another language.' },
  ],
  exercise: {
    task: 'Write an event page: an h1, a paragraph with the date in a time element (with datetime), and a description list with at least a Place and a Price. Then add a paragraph that shows the text <h1> on the page, inside a code element.',
    hint: 'To show <h1> as text, write &lt;h1&gt;.',
    file: 'index.html',
    starter: `<!-- Write your event page here -->\n`,
    tests: [
      { id: 'time', label: 'the date is a time element with a datetime such as 2027-03-14', expr: `/^\\d{4}-\\d{2}-\\d{2}/.test(document.querySelector('p time')?.getAttribute('datetime') ?? '')` },
      { id: 'dl', label: 'a description list has two names, each with a value', expr: `[...document.querySelectorAll('dl dt')].filter(d => d.nextElementSibling?.tagName === 'DD' && d.nextElementSibling.textContent.trim()).length >= 2` },
      { id: 'escaped', label: 'a code element shows the text <h1>', expr: `[...document.querySelectorAll('code')].some(c => c.textContent.includes('<h1>'))` },
      { id: 'h1', label: 'the page has exactly one real h1', expr: `document.querySelectorAll('h1').length === 1` },
    ],
    solution: `<h1>HTML for beginners</h1>
<p>Join us on <time datetime="2027-03-14">14 March</time>.</p>
<dl>
  <dt>Place</dt>
  <dd>City Library, room 2</dd>
  <dt>Price</dt>
  <dd>Free</dd>
</dl>
<p>You will learn what <code>&lt;h1&gt;</code> does.</p>`,
  },
}
