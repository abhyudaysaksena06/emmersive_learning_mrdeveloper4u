const starter = '<!-- Write your HTML here -->\n'
const file = 'index.html'

export default {
  'first-page': { file, starter, tests: [
    { id: 'title', label: 'the page has a title', expr: `document.title.trim().length > 0` },
    { id: 'h1', label: 'there is exactly one h1, with text in it', expr: `document.querySelectorAll('h1').length === 1 && document.querySelector('h1').textContent.trim().length > 0` },
    { id: 'p', label: 'there are two paragraphs with text', expr: `[...document.querySelectorAll('p')].filter(p => p.textContent.trim()).length >= 2` },
  ] },
  'text-links-images': { file, starter, tests: [
    { id: 'h1', label: 'the page has an h1', expr: `!!document.querySelector('h1')?.textContent.trim()` },
    { id: 'links', label: 'a list holds 3 links to full web addresses', expr: `document.querySelectorAll('ul li a[href^="http"], ol li a[href^="http"]').length >= 3` },
    { id: 'link-text', label: 'every link has text', expr: `document.querySelectorAll('a').length > 0 && [...document.querySelectorAll('a')].every(a => a.textContent.trim())` },
    { id: 'alt', label: 'the image has alt text that describes it', expr: `(document.querySelector('img')?.alt.trim().length ?? 0) >= 5` },
  ] },
  'attributes-divs': { file, starter, tests: [
    { id: 'card', label: 'a div has the class card', expr: `!!document.querySelector('div.card')` },
    { id: 'h2', label: 'the card has an h2', expr: `!!document.querySelector('.card h2')?.textContent.trim()` },
    { id: 'price', label: 'the price is in a span with class price, inside a p', expr: `!!document.querySelector('.card p span.price')?.textContent.trim()` },
    { id: 'link', label: 'the link opens in a new tab', expr: `document.querySelector('.card a[href]')?.target === '_blank'` },
  ] },
  'semantic-html': { file, starter, tests: [
    { id: 'landmarks', label: 'the page has one header, one main and one footer', expr: `['header', 'main', 'footer'].every(tag => document.querySelectorAll(tag).length === 1)` },
    { id: 'nav', label: 'the list of links is inside a nav', expr: `!!document.querySelector('nav ul li a, nav ol li a')` },
    { id: 'h1', label: 'the h1 is still there', expr: `document.querySelectorAll('h1').length === 1` },
  ] },
  'forms': { file, starter, tests: [
    { id: 'name', label: 'there is a required text field', expr: `!!document.querySelector('form input[type="text"][required], form input:not([type])[required]')` },
    { id: 'email', label: 'there is an email field', expr: `!!document.querySelector('form input[type="email"]')` },
    { id: 'radios', label: 'two radio buttons share one name, so only one can be picked', expr: `(() => { const r = [...document.querySelectorAll('form input[type="radio"]')]; return r.length >= 2 && !!r[0].name && r.every(x => x.name === r[0].name) })()` },
    { id: 'labels', label: 'every field has a label', expr: `document.querySelectorAll('form input').length > 0 && [...document.querySelectorAll('form input:not([type="submit"])')].every(i => i.labels.length > 0)` },
    { id: 'submit', label: 'there is a submit button', expr: `!!document.querySelector('form button:not([type]), form button[type="submit"], form input[type="submit"]')` },
  ] },
  'tables-media': { file, starter, tests: [
    { id: 'headers', label: 'header cells name the day, topic and minutes columns', expr: `(() => { const t = [...document.querySelectorAll('table th')].map(th => th.textContent.toLowerCase()); return ['day', 'topic', 'minute'].every(w => t.some(x => x.includes(w))) })()` },
    { id: 'rows', label: 'at least two days are filled in', expr: `[...document.querySelectorAll('table tr')].filter(r => r.querySelector('td') && r.cells.length >= 3 && [...r.cells].every(c => c.textContent.trim())).length >= 2` },
  ] },
  'accessibility': { file, starter: `<h1>City Library</h1>
<img src="divider.png" />

<h4>Find a book</h4>
<input id="search" name="search" placeholder="Title or author" />
<div class="button">Search</div>

<h4>Our reading room</h4>
<img src="room.jpg" alt="room.jpg" />
`, tests: [
    { id: 'button', label: 'Search is a real button', expr: `[...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Search')` },
    { id: 'headings', label: 'one h1, and no heading level is skipped', expr: `(() => { const h = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map(x => +x.tagName[1]); return h.length === 3 && h[0] === 1 && h.filter(n => n === 1).length === 1 && h.every((n, i) => i === 0 || n <= h[i - 1] + 1) })()` },
    { id: 'photo', label: 'the photo is described, not named after its file', expr: `(() => { const a = document.querySelector('img[src="room.jpg"]').alt.trim(); return a.length >= 10 && !a.includes('.jpg') })()` },
    { id: 'decorative', label: 'the decorative line has an empty alt', expr: `document.querySelector('img[src="divider.png"]').getAttribute('alt') === ''` },
    { id: 'label', label: 'the search field has a visible label', expr: `!!document.querySelector('#search').labels[0]?.textContent.trim()` },
  ] },
  'head-meta': { file, starter, tests: [
    { id: 'title', label: 'the page has a title', expr: `document.title.trim().length > 0` },
    { id: 'description', label: 'the description says something', expr: `(document.querySelector('meta[name="description"]')?.content.trim().length ?? 0) >= 10` },
    { id: 'viewport', label: 'the viewport is set to the device width', expr: `!!document.querySelector('meta[name="viewport"]')?.content.includes('width=device-width')` },
    { id: 'stylesheet', label: 'styles.css is linked', expr: `document.querySelector('link[rel="stylesheet"]')?.getAttribute('href')?.endsWith('styles.css')` },
  ] },
}
