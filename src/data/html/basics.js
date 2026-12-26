export const firstPage = {
  id: 'first-page',
  title: 'Your first web page',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'Every website you have ever visited is made of HTML. It stands for HyperText Markup Language, and it is not a programming language: there are no sums and no decisions in it. You take your text and put labels around the parts, so that the browser knows what each part is: a heading, a paragraph, a link.' },
    { t: 'h', text: 'A label is called a tag' },
    { t: 'code', lang: 'html', code: `<h1>Hello, world!</h1>
<p>I am learning HTML, and it is <em>easier</em> than I thought.</p>`, demo: { height: 140 }, explain: [
      '<h1> — an opening tag: from here on, this is the main heading',
      '</h1> — a closing tag, with a slash: the heading ends here',
      '<h1>Hello, world!</h1> — everything together is called an element',
      '<em> — an element inside another one. "easier" is part of the paragraph and gets stress as well',
    ]},
    { t: 'p', text: 'Elements go inside each other like boxes. The one you open last is the one you close first: `<p><em>text</em></p>`. A few have nothing to hold and therefore no closing tag, such as `<img>` for a picture and `<br>` for a new line. You will also see them written as `<img />`. Both are fine.' },
    { t: 'h', text: 'A complete page' },
    { t: 'p', text: 'Around your content there is always the same frame. You do not need to learn it by heart, and nobody types it out each time. You do need to know what each line is for:' },
    { t: 'code', file: 'index.html', code: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>My first page</title>
  </head>
  <body>
    <h1>Hello, world!</h1>
    <p>I am learning HTML.</p>
  </body>
</html>`, explain: [
      '<!DOCTYPE html> — always the first line. It tells the browser to follow the modern rules',
      '<html lang="en"> — holds the whole page. lang is the language of the text, so that a screen reader picks the right voice',
      '<head> — information about the page, which visitors do not see on the page itself',
      '<meta charset="UTF-8" /> — makes every character work: é, ₹, 漢 and emoji',
      '<meta name="viewport" … /> — makes the page fit a phone, instead of showing a tiny desktop page',
      '<title> — the name on the browser tab and in search results',
      '<body> — everything that visitors see goes in here',
    ]},
    { t: 'p', text: 'The spaces at the start of the lines are for you, not for the browser. They show what is inside what. Every step to the right means one box deeper.' },
    { t: 'h', text: 'Make it on your own computer' },
    { t: 'list', items: [
      'Make a folder called my-site, somewhere you can find it again',
      'Install Visual Studio Code from code.visualstudio.com. It is free. Open your folder in it with File, then Open Folder',
      'Make a new file in it and call it index.html. The part after the dot tells the computer that it is a web page',
      'Type an exclamation mark and press Tab. VS Code writes the whole frame for you',
      'Add a heading and a paragraph in the body, and save with Ctrl+S, or Cmd+S on a Mac',
      'Double-click the file in your folder. It opens in your browser, and that is your first web page',
    ]},
    { t: 'p', text: 'From now on you work in a circle: change something, save, go to the browser and reload with F5, or Cmd+R on a Mac. If you do not see your change, you have probably forgotten to save.' },
    { t: 'h', text: 'Things that surprise everybody' },
    { t: 'code', lang: 'html', code: `<p>Three     spaces
and a new line.</p>

<p>First line<br />Second line</p>

<p>In HTML you write &lt;p&gt; for a paragraph.</p>

<!-- a note to yourself: visitors do not see this -->`, demo: { height: 175 }, explain: [
      'spaces and new lines — any number of them becomes a single space. A new paragraph needs a new <p>',
      '<br /> — a new line inside the same paragraph, for an address or a poem. Do not use it to make space',
      '&lt; and &gt; — how you write < and > when you mean the characters themselves',
      '<!-- … --> — a comment. It is not on the page, but anybody can read it in the source, so never put a password in it',
    ]},
    { t: 'p', text: 'HTML never shows an error message. If you forget a closing tag, the browser guesses what you meant. When half the page suddenly looks like a heading, look for the `</h1>` that is missing just before that point.' },
    { t: 'tip', text: 'Right-click any website and choose "View page source". You see the HTML of that page. It is a lot, but you will already recognise the head, the title and the body.' },
  ],
  exercise: {
    task: 'Create index.html with a title, one h1, and two paragraphs about yourself. Open it in a browser.',
    hint: 'Copy the complete page above. The title goes in the head, and the h1 and both paragraphs go in the body.',
    solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>About Me</title>
  </head>
  <body>
    <h1>Hi, I'm Alex</h1>
    <p>I'm learning web development.</p>
    <p>My goal is to build my own app.</p>
  </body>
</html>`,
  },
}

export const textLinksImages = {
  id: 'text-links-images',
  title: 'Text, links & images',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'With headings, paragraphs, lists, links and pictures you can already make most of the pages on the web. This lesson covers all five.' },
    { t: 'h', text: 'Headings are the table of contents' },
    { t: 'code', lang: 'html', code: `<h1>Baking bread at home</h1>
<h2>What you need</h2>
<h2>How to do it</h2>
<h3>Making the dough</h3>
<h3>In the oven</h3>`, demo: { height: 270, phone: 305 }, explain: [
      '<h1> — what the whole page is about. Use one on every page',
      '<h2> — the main parts',
      '<h3> — parts of the h2 above it. There are six levels, but you rarely need more than three',
    ]},
    { t: 'list', items: [
      'Choose a level by its place in the outline, never by its size. CSS can make any heading any size',
      'Do not skip a level on the way down: after an h2 comes an h3, not an h4',
      'People who cannot see the page jump from heading to heading, as you do with your eyes. Search engines read them too',
    ]},
    { t: 'h', text: 'Paragraphs and stress' },
    { t: 'code', lang: 'html', code: `<p>Let the dough rest for <strong>at least twelve hours</strong>.</p>
<p>You <em>can</em> bake it sooner, but it will taste of little.</p>
<blockquote>Good bread is mostly waiting.</blockquote>`, demo: { height: 165, phone: 185 }, explain: [
      '<strong> — this is important. Browsers make it bold',
      '<em> — say this word with stress. Browsers make it italic',
      '<blockquote> — a longer quote from somebody else',
    ]},
    { t: 'p', text: 'Do not use them only because you like bold or italic letters. That is what CSS is for.' },
    { t: 'h', text: 'Lists' },
    { t: 'code', lang: 'html', code: `<ul>
  <li>Flour</li>
  <li>Water
    <ul>
      <li>Lukewarm, not hot</li>
    </ul>
  </li>
</ul>

<ol>
  <li>Mix everything</li>
  <li>Wait</li>
</ol>`, demo: { height: 190 }, explain: [
      '<ul> — a list where the order does not matter (unordered). You get bullets',
      '<ol> — a list where the order matters (ordered). The browser counts for you, also when you put a step in between',
      '<li> — one item. Only li may be directly inside a ul or ol',
      'a list in a list — goes inside the li it belongs to, before its closing tag',
    ]},
    { t: 'h', text: 'Links' },
    { t: 'code', lang: 'html', code: `<a href="https://developer.mozilla.org">MDN, the reference for web developers</a>
<a href="about.html">About me</a>`, explain: [
      '<a> — short for anchor. Everything between the tags can be clicked: text, or a picture',
      'href="https://…" — where it goes. For another website you write the complete address, with https://',
      'href="about.html" — a page of your own site, in the same folder',
    ]},
    { t: 'p', text: 'If you leave out `https://`, the browser looks for a file called developer.mozilla.org in your own folder and finds nothing. That is the most common broken link. And let the text say where the link goes: "Read our opening hours" is useful, and "click here" is not.' },
    { t: 'h', text: 'Pictures' },
    { t: 'code', lang: 'html', code: `<img src="cat.jpg" alt="A grey cat asleep on a keyboard" width="300" height="200" />`, demo: { height: 235 }, explain: [
      'src — the file, seen from the page you are writing. There is no closing tag',
      'alt — the picture in words. A screen reader reads it aloud, and you see it when the file cannot be loaded',
      'width and height — the size of the file in pixels, without "px". The browser keeps the space free, so the text does not jump when the picture arrives',
    ]},
    { t: 'p', text: 'The file cat.jpg does not exist here. That is why you see the alt text above, just as a visitor with a bad connection does.' },
    { t: 'list', items: [
      'Say what matters about the picture on this page. "A grey cat asleep on a keyboard" is good, and "image" or "cat.jpg" tells nobody anything',
      'Do not begin with "Picture of". A screen reader already says that',
      'If the picture is only decoration, write alt="" with nothing in it, and it is skipped. Never leave alt out completely',
      'Use your own pictures, or ones that you are allowed to use. On unsplash.com and pexels.com you find free photos',
    ]},
    { t: 'tip', text: 'Photos from a phone are often larger than 4 MB. Make them smaller before you put them on a page: about 1600 pixels wide is enough for nearly everything. The free website squoosh.app does it in your browser.' },
  ],
  exercise: {
    task: 'Build a "favorite things" page: an h1, a list of 3 favorite sites as links, and one image with proper alt text.',
    hint: 'Each li holds one a. Write the complete address with https:// in every href.',
    solution: `<h1>My favorite corners of the internet</h1>
<ul>
  <li><a href="https://developer.mozilla.org">MDN</a></li>
  <li><a href="https://github.com">GitHub</a></li>
  <li><a href="https://css-tricks.com">CSS-Tricks</a></li>
</ul>
<img src="setup.jpg" alt="My desk with a laptop and coffee mug" />`,
  },
}

export const attributesDivs = {
  id: 'attributes-divs',
  title: 'Attributes, div & span',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'You have already used attributes: `href` on a link, `src` and `alt` on a picture. They are settings of an element. This lesson shows the ones that work everywhere, and two elements that mean nothing at all and are still on nearly every page.' },
    { t: 'code', lang: 'html', code: `<a href="https://example.com" target="_blank" rel="noopener">Our shop</a>
<input type="text" required />`, explain: [
      'name="value" — always in the opening tag, with a space in front and quotes around the value',
      'target="_blank" — open the link in a new tab. Do this rarely, because the back button does not work there',
      'rel="noopener" — the new page gets no access to yours. Browsers now do this by themselves, but you will see it a lot',
      'required — some attributes have no value. They are on when they are there, and off when they are not',
    ]},
    { t: 'h', text: 'class and id: names for your elements' },
    { t: 'code', lang: 'html', code: `<style>
  .note { background: #fef9c3; padding: 8px; }
  .urgent { font-weight: 700; }
  #opening-hours { color: #0369a1; }
</style>

<h2 id="opening-hours">Opening hours</h2>
<p class="note">Closed on Mondays.</p>
<p class="note urgent">Closed today because of the storm.</p>`, demo: { height: 195 }, explain: [
      'class="note" — a label that you make up. You may put it on as many elements as you like',
      'class="note urgent" — two classes, with a space in between. The element gets the styles of both',
      'id="opening-hours" — the name of one single element. No other element on the page may have it',
      '<style> — a little CSS, to show what the names do. .note means the class note, and #opening-hours means the id',
    ]},
    { t: 'p', text: 'Which one do you need? Use a class for everything that has to do with looks. Use an id when you have to point at exactly one element: a link that jumps to it with `href="#opening-hours"`, a label that belongs to a field, or a script that needs it.' },
    { t: 'list', items: [
      'Do not start a name with a number, and use no spaces: opening-hours, not opening hours',
      'Capitals count. note and Note are two different classes',
      'If rules in the CSS disagree, an id beats a class, and a class beats the name of an element. In the CSS track this is called specificity',
    ]},
    { t: 'h', text: 'div and span: boxes without a meaning' },
    { t: 'p', text: 'Sometimes you need something around a few elements, only so that CSS can treat them as one. There are two elements for that. They look like nothing until you style them:' },
    { t: 'code', lang: 'html', code: `<style>
  .card { border: 2px solid #0369a1; border-radius: 8px; padding: 12px; }
  .price { color: #be123c; font-weight: 700; }
</style>

<div class="card">
  <h3>Garden chair</h3>
  <p>Now <span class="price">₹499</span> instead of ₹799.</p>
</div>`, demo: { height: 165 }, explain: [
      '<div> — a box around blocks. It starts on a new line and is as wide as the page allows',
      '<span> — a box around a few words. It stays in the middle of the sentence',
    ]},
    { t: 'p', text: 'All elements behave in one of these two ways. Block elements stand below each other: headings, paragraphs, lists and divs. Inline elements stay in the line: links, strong, em and span. That is why a div inside a paragraph goes wrong and a span does not.' },
    { t: 'p', text: 'Before you type div, ask whether an element with a meaning exists for it. For a menu, a header or an article there is one, as you will see in the lesson on semantic HTML.' },
    { t: 'h', text: 'Good to have seen' },
    { t: 'list', items: [
      'title — a small text when the mouse rests on it. Phones and keyboards do not show it, so never put anything important in it',
      'hidden — the element is not shown until a script removes the attribute',
      'data-… — a place of your own for information: <li data-price="49">. JavaScript can read it',
      '<hr /> — a line between two parts of a text where the subject changes',
    ]},
    { t: 'tip', text: 'If a page looks strange from one point on, look for a missing quote. In class="note the browser reads everything up to the next quote as part of the name. The colours in your editor show you where it goes wrong.' },
  ],
  exercise: {
    task: 'Make a "product card": a div with class card containing an h2, a p with the price wrapped in a span with class price, and a link that opens in a new tab.',
    hint: 'target="_blank" on the a tag; classes on div and span.',
    solution: `<div class="card">
  <h2>Mechanical Keyboard</h2>
  <p>Price: <span class="price">₹4,999</span></p>
  <a href="https://example.com" target="_blank" rel="noopener">View product</a>
</div>`,
  },
}

export const forms = {
  id: 'forms',
  title: 'Forms: talking back to the web',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Until now, visitors could only read. With a form they can answer: sign in, search, order or send a message. A form is also where people give up most easily, so it pays to build it well.' },
    { t: 'h', text: 'One field, done properly' },
    { t: 'code', lang: 'html', code: `<form>
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required />
  <button type="submit">Send</button>
</form>`, demo: { height: 80 }, explain: [
      '<form> — holds everything that is sent together',
      '<label for="email"> — the name of the field. for must be exactly the same as the id of the field',
      'id="email" — for the label. An id is used only once on a page',
      'name="email" — for the receiver: the value arrives under this name. A field without a name is not sent at all',
      'type="email" — which kind of answer this is',
      'required — the form is not sent while this field is empty',
      '<button type="submit"> — sends the form. Pressing Enter in the field does the same',
    ]},
    { t: 'p', text: 'Try it: click the word "Email" and the cursor jumps into the field. That is the label at work. It makes the target larger for everybody, and a screen reader reads it aloud when somebody enters the field. Then press Send with nothing filled in, and once more with a word that is not an email address.' },
    { t: 'h', text: 'A placeholder is not a label' },
    { t: 'p', text: 'The grey text inside a field, the `placeholder`, disappears as soon as you type. Halfway through a form, nobody remembers what the field was for. Use it only for an example, such as "name@example.com", and always write a label as well.' },
    { t: 'h', text: 'Pick the right type' },
    { t: 'code', lang: 'html', code: `<p><label for="a">Text</label> <input id="a" name="a" type="text" /></p>
<p><label for="b">Password</label> <input id="b" name="b" type="password" /></p>
<p><label for="c">Number</label> <input id="c" name="c" type="number" min="1" max="10" /></p>
<p><label for="d">Date</label> <input id="d" name="d" type="date" /></p>
<p><label for="e">Phone</label> <input id="e" name="e" type="tel" /></p>`, demo: { height: 225 }, explain: [
      'text — a single line of anything. This is also what you get if you leave the type out',
      'password — shows dots instead of letters',
      'number — for amounts. min and max set the limits. Not for a phone number or a postcode, because those are not amounts',
      'date — opens a calendar',
      'tel — looks like text, but a phone shows large number keys',
    ]},
    { t: 'p', text: 'The type decides which keyboard a phone shows, what the browser checks and which help it offers. It costs you one word.' },
    { t: 'h', text: 'Choosing from a list' },
    { t: 'code', lang: 'html', code: `<fieldset>
  <legend>Your level</legend>
  <label><input type="radio" name="level" value="new" checked /> New to this</label>
  <label><input type="radio" name="level" value="some" /> I know a little</label>
</fieldset>

<p><label for="day">Day</label>
<select id="day" name="day">
  <option value="tue">Tuesday evening</option>
  <option value="sat">Saturday morning</option>
</select></p>

<label><input type="checkbox" name="news" value="yes" /> Send me the newsletter</label>`, demo: { height: 195 }, explain: [
      'type="radio" — pick one. The buttons belong together because they have the same name',
      'value="new" — what is sent when this one is chosen. The text next to it is only for people',
      '<fieldset> and <legend> — a frame with a question around the answers. Without it, a screen reader says "New to this" and nobody knows what it is about',
      '<label> around the input — another way to connect the two. You then need no for and id',
      '<select> — a list that folds out. Good for five or more choices. With fewer, radio buttons are quicker',
      'type="checkbox" — on or off. If it is off, nothing is sent',
    ]},
    { t: 'h', text: 'Two kinds of buttons' },
    { t: 'p', text: 'A button in a form sends the form, even if you wanted it to do something else, such as show the password. Write `type="button"` on every button that must not send anything. And give the send button a text that says what happens: "Order for ₹499" is better than "Submit".' },
    { t: 'h', text: 'What happens when you press Send?' },
    { t: 'p', text: 'The browser collects all fields with a name, puts them in a list such as email=ada@example.com, and sends it to an address. Here there is no address yet, so the page only reloads. In the next lesson you find out where the answers go and how to receive them.' },
    { t: 'tip', text: 'Ask only for what you need. Every extra field costs you people who give up. If you will never call them, do not ask for a phone number.' },
  ],
  exercise: {
    task: 'Build a "course signup" form: name (text, required), email, a radio pair for beginner/intermediate, and a submit button.',
    hint: 'Give every field a name, or its value is not sent. Radio buttons share the same name so only one can be picked.',
    solution: `<form>
  <label for="name">Name</label>
  <input id="name" name="name" type="text" required />
  <label for="mail">Email</label>
  <input id="mail" name="email" type="email" required />
  <fieldset>
    <legend>Level</legend>
    <label><input type="radio" name="level" value="beginner" checked /> Beginner</label>
    <label><input type="radio" name="level" value="intermediate" /> Intermediate</label>
  </fieldset>
  <button type="submit">Join</button>
</form>`,
  },
}

export const accessibility = {
  id: 'accessibility',
  title: 'Accessibility fundamentals',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Accessibility, often written a11y, means that people can use your site whether or not they see it, hear it or use a mouse. The World Health Organization estimates that about one in six people live with a significant disability. Nearly everyone has a bad day too: a broken arm, bright sun on the screen, or a sleeping baby in one hand.' },
    { t: 'p', text: 'Most of it is free if you write good HTML. In many countries it is also the law, for public services and increasingly for shops.' },
    { t: 'h', text: 'How people use your page' },
    { t: 'list', items: [
      'With a screen reader — a program that reads the page aloud. It jumps between headings, links and form fields, so those have to be real ones',
      'With the keyboard only — because holding a mouse is hard or impossible. Tab goes to the next thing you can use, Enter or Space presses it',
      'With a larger font or zoomed in — the page must not fall apart at 200%',
      'With other colours — about one in twelve men sees red and green differently',
      'With little time or attention — short sentences and clear headings help everyone',
    ]},
    { t: 'h', text: 'Use the element that already does the work' },
    { t: 'code', lang: 'html', code: `<style>
  .fake, button { display: inline-block; font: inherit; padding: 8px 14px; border: 1px solid #0369a1; border-radius: 6px; background: #e0f2fe; color: #0c4a6e; }
</style>

<div class="fake">Save (a div)</div>
<button type="button">Save (a button)</button>`, demo: { height: 75 }, explain: [
      '<div> — looks the same, but Tab skips it, Enter does nothing, and a screen reader only says "Save"',
      '<button> — can be reached with Tab, reacts to Enter and Space, and is announced as "Save, button"',
    ]},
    { t: 'p', text: 'Click in the box above and press Tab. Only the real button gets a frame. The rule is simple: something that takes you to another place is a link, `<a href>`. Something that does something is a `<button>`. A div is neither.' },
    { t: 'h', text: 'Five things to get right on every page' },
    { t: 'list', items: [
      'Headings — one h1, and no skipped levels. Many screen reader users read the list of headings first',
      'Alt text — every picture has alt. Say what it shows, or write alt="" if it is only decoration',
      'Labels — every form field has a label that stays visible',
      'Language — lang="en" on the html element, or the voice pronounces English as if it was another language',
      'Order — put things in the HTML in the order in which they should be read. Tab follows that order, whatever CSS does with it',
    ]},
    { t: 'h', text: 'Colour and contrast' },
    { t: 'code', lang: 'html', code: `<p style="color: #b6bec9">Delivery takes three days. (1.9 to 1)</p>
<p style="color: #475569">Delivery takes three days. (7.6 to 1)</p>

<p style="color: #be123c">Error: enter your postcode.</p>`, demo: { height: 155 }, explain: [
      '1.9 to 1 — the contrast between the text and the white background. Too little for many people, and for everybody outside in the sun',
      '7.6 to 1 — good. Normal text needs at least 4.5 to 1, and large text at least 3 to 1',
      'Error: — the word says what is wrong, not only the colour. Somebody who does not see the red still gets the message',
    ]},
    { t: 'p', text: 'To measure it, inspect the text in DevTools and click the small coloured square next to its colour. The contrast is shown there, and a line in the colour field shows from where on it is enough.' },
    { t: 'h', text: 'Test it in five minutes' },
    { t: 'list', items: [
      'Put the mouse away and press Tab. Can you reach and use everything, and do you always see where you are?',
      'Zoom in to 200% with Ctrl and +, or Cmd and + on a Mac. Can you still read everything without scrolling sideways?',
      'Open the Lighthouse tab in DevTools and run the accessibility check. It finds missing labels, missing alt text and weak contrast',
      'Read only your headings and links from top to bottom. Do you understand what the page is about?',
    ]},
    { t: 'p', text: 'A program finds only part of the problems. It sees that an alt text is there, but not that it says nonsense. That is why the tests by hand come first. Further on in this module you try a real screen reader.' },
    { t: 'tip', text: 'Never remove the frame around the element that has the focus because you find it ugly. For someone without a mouse it is the cursor. In the CSS track you learn to make it beautiful instead.' },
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
}
