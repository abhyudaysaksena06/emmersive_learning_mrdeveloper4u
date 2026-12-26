export const formData = {
  id: 'form-data',
  title: 'How a form sends its data',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'When someone presses the submit button, the browser collects every field, turns it into name=value pairs and sends them to an address. Three attributes control all of it: name, action and method.' },
    { t: 'code', lang: 'html', code: `<form action="/search" method="get">
  <label for="q">Search recipes</label>
  <input id="q" name="q" type="search" />

  <label for="diet">Diet</label>
  <select id="diet" name="diet">
    <option value="any">Anything</option>
    <option value="veg">Vegetarian</option>
  </select>

  <button>Search</button>
</form>

<!-- typing "soup" and choosing Vegetarian opens:
     /search?q=soup&diet=veg -->`, explain: [
      'action="/search" — the address that receives the data. Without it, the form sends to the current page',
      'method="get" — puts the data in the address, after the question mark',
      'name="q" — the key the value is sent under. A field without a name is not sent at all',
      'value="veg" — what is sent for this option. Without a value, the browser sends the visible text',
      '<button> — inside a form, a button submits by default',
    ]},
    { t: 'p', text: 'id and name look alike but do different jobs. id connects the label to the field inside the page. name is what the server sees.' },
    { t: 'h', text: 'GET or POST?' },
    { t: 'list', items: [
      'GET puts the data in the address. Use it for searches and filters, where people may want to bookmark or share the result',
      'POST sends the data in the body of the request. Use it whenever something is created or changed, and always for passwords and private details',
      'An address ends up in the browser history and in server logs, which is why a password must never travel in one',
      'POST hides nothing by itself. Only https encrypts what is sent',
    ]},
    { t: 'h', text: 'What each kind of field sends' },
    { t: 'code', lang: 'html', code: `<input type="checkbox" name="topping" value="olives" checked />
<input type="checkbox" name="topping" value="basil" checked />
<!-- sends topping=olives&topping=basil -->

<input type="checkbox" name="news" />
<!-- ticked: news=on. Not ticked: nothing is sent -->

<input type="hidden" name="source" value="newsletter" />
<input type="file" name="photo" accept="image/*" />`, explain: [
      'same name, two values — both are sent, so the server receives a list',
      'no value — a ticked checkbox sends the word "on", so give it a value of its own',
      'not ticked — the server hears nothing, and must treat "missing" as "no"',
      'type="hidden" — sent but not shown. Anyone can still read and change it, so never trust it',
      'type="file" — only works with method="post" and enctype="multipart/form-data" on the form',
    ]},
    { t: 'h', text: 'Who receives it?' },
    { t: 'p', text: 'HTML can send data, but it cannot store it or email it to you. Something has to be listening at the action address: your own server, or a form service that gives you an address and forwards each message. The final project of this track uses a form service.' },
    { t: 'tip', text: 'To see exactly what a form sends, open DevTools, go to Network, submit the form and click the request. The Payload tab lists every name and value.' },
  ],
  exercise: {
    task: 'Fix this pizza order so all of it arrives. Send it to /orders with POST. The customer field needs a name. Both toppings should be sent under the name topping, with the values olives and basil.',
    hint: 'Look for missing name and value attributes. An order creates something, so the method matters.',
    file: 'index.html',
    starter: `<form>
  <label for="customer">Your name</label>
  <input id="customer" type="text" required />

  <fieldset>
    <legend>Toppings</legend>
    <label><input type="checkbox" /> Olives</label>
    <label><input type="checkbox" /> Basil</label>
  </fieldset>

  <button>Order</button>
</form>
`,
    tests: [
      { id: 'send', label: 'the form posts to /orders', expr: `document.forms[0]?.method === 'post' && document.forms[0].getAttribute('action') === '/orders'` },
      { id: 'customer', label: "the customer's name is sent", expr: `(() => { const i = document.querySelector('#customer'); i.value = 'Ada'; return [...new FormData(document.forms[0]).values()].includes('Ada') })()` },
      { id: 'toppings', label: 'ticking both sends topping=olives and topping=basil', expr: `(() => { document.querySelectorAll('[type=checkbox]').forEach(c => { c.checked = true }); return new FormData(document.forms[0]).getAll('topping').sort().join() === 'basil,olives' })()` },
      { id: 'labels', label: 'every field still has a label', expr: `[...document.querySelectorAll('input')].length >= 3 && [...document.querySelectorAll('input')].every(i => i.labels.length)` },
    ],
    solution: `<form action="/orders" method="post">
  <label for="customer">Your name</label>
  <input id="customer" name="customer" type="text" required />

  <fieldset>
    <legend>Toppings</legend>
    <label><input type="checkbox" name="topping" value="olives" /> Olives</label>
    <label><input type="checkbox" name="topping" value="basil" /> Basil</label>
  </fieldset>

  <button>Order</button>
</form>`,
  },
}

export const formControls = {
  id: 'form-controls',
  title: 'Choosing the right field',
  minutes: 15,
  blocks: [
    { t: 'p', text: 'The right field does half the work for your visitor. It opens the right keyboard on a phone, offers saved details, and makes wrong answers hard to give. Most badly designed forms are a row of plain text boxes.' },
    { t: 'code', lang: 'html', code: `<p><label>Message<br /><textarea name="message" rows="3" cols="30"></textarea></label></p>
<p><label>Date <input type="date" name="day" min="2027-01-01" /></label></p>
<p><label>Guests <input type="number" name="guests" min="1" max="8" value="2" /></label></p>
<p><label>Volume <input type="range" name="volume" min="0" max="10" /></label></p>
<p><label>Colour <input type="color" name="colour" value="#0ea5e9" /></label></p>
<p>
  <label>City <input name="city" list="cities" /></label>
  <datalist id="cities"><option value="Lagos"></option><option value="Lisbon"></option><option value="Lima"></option></datalist>
</p>`, demo: { height: 340 }, explain: [
      '<textarea> — longer text. It has a closing tag, and its starting text goes between the tags',
      'type="date" — a date picker. It sends 2027-01-31, however it looks on screen',
      'type="number" — amounts you can count. Use it for guests, not for phone or card numbers',
      'type="range" — a slider, for when the exact number does not matter much',
      '<datalist> — suggestions under a text field. The visitor may still type something else',
    ]},
    { t: 'h', text: 'One choice or several?' },
    { t: 'list', items: [
      'Two to about six options, pick one: radio buttons, because every option is visible at once',
      'A long list everyone knows, such as countries: select, with optgroup to group the options',
      'Any number of options: checkboxes',
      'One yes or no: a single checkbox',
      'Wrap each group of radio buttons or checkboxes in a fieldset, with the question in its legend. Screen readers then read the question together with each option',
    ]},
    { t: 'code', lang: 'html', code: `<label for="trip">Destination</label>
<select id="trip" name="trip" required>
  <option value="">Choose one</option>
  <optgroup label="Europe">
    <option value="lis">Lisbon</option>
    <option value="rom">Rome</option>
  </optgroup>
  <optgroup label="Asia">
    <option value="tok">Tokyo</option>
  </optgroup>
</select>`, demo: { height: 80 } },
    { t: 'p', text: 'The first option has an empty value. Together with required, that makes the visitor choose instead of sending whatever was on top.' },
    { t: 'h', text: 'Help phones and password managers' },
    { t: 'code', lang: 'html', code: `<input name="name" autocomplete="name" />
<input name="email" type="email" autocomplete="email" />
<input name="phone" type="tel" autocomplete="tel" />
<input name="code" inputmode="numeric" autocomplete="one-time-code" />
<input name="password" type="password" autocomplete="new-password" />`, explain: [
      'autocomplete="email" — lets the browser fill in saved details with one tap',
      'type="tel" — opens the phone keypad. It does not check the number, since formats differ by country',
      'inputmode="numeric" — opens the number keys but keeps the field as text, so 0042 keeps its zeros',
      'one-time-code — phones can offer the code that just arrived by text message',
      'new-password — asks the password manager to suggest a strong one. Use current-password when signing in',
    ]},
    { t: 'tip', text: 'A placeholder is not a label. It disappears as soon as someone types, and it is often too pale to read. Use it for an example at most.' },
  ],
  exercise: {
    task: 'Build a table booking form with: a name field and an email field that browsers can fill in, a date, a number of guests from 1 to 8, a radio group for Inside or Outside in a fieldset with a legend, and a textarea for requests. Give every field a label and a name.',
    hint: 'autocomplete="name" and autocomplete="email" let the browser fill in the first two.',
    file: 'index.html',
    starter: `<form action="/bookings" method="post">\n\n  <button>Book a table</button>\n</form>\n`,
    tests: [
      { id: 'autofill', label: 'name and email use autocomplete', expr: `!!document.querySelector('input[autocomplete="name"]') && !!document.querySelector('input[type="email"][autocomplete="email"]')` },
      { id: 'date', label: 'there is a date field', expr: `!!document.querySelector('input[type="date"]')` },
      { id: 'guests', label: 'guests is a number from 1 to 8', expr: `(() => { const n = document.querySelector('input[type="number"]'); return n?.min === '1' && n.max === '8' })()` },
      { id: 'radios', label: 'two radio buttons share a name inside a fieldset with a legend', expr: `(() => { const f = [...document.querySelectorAll('fieldset')].find(f => f.querySelector('legend')?.textContent.trim()); const r = [...(f?.querySelectorAll('[type=radio]') ?? [])]; return r.length === 2 && !!r[0].name && r[0].name === r[1].name && r[0].value !== r[1].value })()` },
      { id: 'textarea', label: 'there is a textarea', expr: `!!document.querySelector('textarea')` },
      { id: 'complete', label: 'every field has a label and a name', expr: `(() => { const f = [...document.querySelectorAll('input, textarea, select')]; return f.length >= 7 && f.every(x => x.labels.length && x.name) })()` },
    ],
    solution: `<form action="/bookings" method="post">
  <p><label for="name">Your name</label>
  <input id="name" name="name" autocomplete="name" required /></p>

  <p><label for="email">Email</label>
  <input id="email" name="email" type="email" autocomplete="email" required /></p>

  <p><label for="day">Date</label>
  <input id="day" name="day" type="date" required /></p>

  <p><label for="guests">Guests</label>
  <input id="guests" name="guests" type="number" min="1" max="8" value="2" /></p>

  <fieldset>
    <legend>Where would you like to sit?</legend>
    <label><input type="radio" name="area" value="inside" checked /> Inside</label>
    <label><input type="radio" name="area" value="outside" /> Outside</label>
  </fieldset>

  <p><label for="requests">Requests (optional)</label>
  <textarea id="requests" name="requests" rows="3"></textarea></p>

  <button>Book a table</button>
</form>`,
  },
}

export const formValidation = {
  id: 'form-validation',
  title: 'Checking answers without JavaScript',
  minutes: 12,
  blocks: [
    { t: 'p', text: 'The browser can check a form before it is sent. You describe the rules as attributes, and it blocks the submission, moves to the first problem and explains it in the visitor\'s own language.' },
    { t: 'code', lang: 'html', code: `<form>
  <p><label>Username (3 to 12 lowercase letters)<br />
    <input name="user" required pattern="[a-z]{3,12}" title="3 to 12 lowercase letters" />
  </label></p>
  <p><label>Age<br /><input name="age" type="number" min="16" max="120" required /></label></p>
  <p><label>Website<br /><input name="site" type="url" placeholder="https://" /></label></p>
  <button>Join</button>
</form>`, demo: { height: 270 }, explain: [
      'required — may not be empty. On a checkbox it means it must be ticked',
      'pattern="[a-z]{3,12}" — the whole value must fit this pattern: only a to z, 3 to 12 times',
      'title="…" — added to the browser\'s message when the pattern fails',
      'min / max — the limits for numbers and dates',
      'type="url" — must be a full address that starts with something like https://',
      'an empty field — only required complains about it. All other rules skip empty fields',
    ]},
    { t: 'p', text: 'Try submitting the example empty, then with the username "Al".' },
    { t: 'h', text: 'Patterns worth knowing' },
    { t: 'list', items: [
      '[0-9]{5} means exactly five digits',
      '[A-Za-z]+ means one or more letters, but only English ones. Never use it for names: it rejects José and O\'Neill',
      '.{8,} means at least eight characters of any kind, though minlength="8" says that more clearly',
      'minlength and maxlength count characters. maxlength stops people from typing more, so a long pasted text is cut off without warning',
    ]},
    { t: 'h', text: 'Show the result with CSS' },
    { t: 'p', text: 'The CSS state :user-invalid matches a field only after the visitor has used it. The older :invalid matches immediately, so an empty required field is red before anyone has typed.' },
    { t: 'code', lang: 'html', code: `<style>
  input { border: 2px solid #64748b; padding: 8px; }
  input:user-invalid { border-color: #b91c1c; background: #fef2f2; }
</style>
<label>Email<br /><input type="email" required /></label>
<p>Type "ada", then click outside the field.</p>`, demo: { height: 130, phone: 145 } },
    { t: 'h', text: 'The server must check again' },
    { t: 'p', text: 'These checks help honest people make fewer mistakes. They protect nothing, because anyone can remove an attribute in DevTools or send data without your page. Whatever receives the form has to check everything again.' },
    { t: 'tip', text: 'Ask for less. Every required field is one more reason to give up, so before adding a rule, ask whether you need the answer at all.' },
  ],
  exercise: {
    task: 'Add rules to this form. The ticket code is required and is exactly two capital letters followed by four digits, such as AB1234. The number of seats goes from 1 to 6. The terms must be accepted. Explain the code format in the visible label, and in a title too.',
    hint: 'Two patterns after each other: one for the letters, one for the digits. Curly braces say how many.',
    file: 'index.html',
    starter: `<form>
  <label for="code">Ticket code</label>
  <input id="code" name="code" />

  <label for="seats">Seats</label>
  <input id="seats" name="seats" type="number" />

  <label><input id="terms" name="terms" type="checkbox" value="yes" /> I accept the terms</label>

  <button>Check in</button>
</form>
`,
    tests: [
      { id: 'good', label: 'AB1234 is accepted', expr: `(() => { const c = document.querySelector('#code'); c.value = 'AB1234'; return !!c.pattern && c.checkValidity() })()` },
      { id: 'bad', label: 'empty, ab1234, AB123 and AB12345 are refused', expr: `(() => { const c = document.querySelector('#code'); return ['', 'ab1234', 'AB123', 'AB12345'].every(v => { c.value = v; return !c.checkValidity() }) })()` },
      { id: 'seats', label: 'seats accepts 1 to 6 only', expr: `(() => { const s = document.querySelector('#seats'); const ok = v => { s.value = v; return s.checkValidity() }; return ok('1') && ok('6') && !ok('0') && !ok('7') })()` },
      { id: 'terms', label: 'the terms must be ticked', expr: `(() => { const t = document.querySelector('#terms'); t.checked = false; return !t.checkValidity() })()` },
      { id: 'explained', label: 'the label and the title explain the format', expr: `document.querySelector('#code').title.length > 5 && document.querySelector('label[for=code]').textContent.trim().length > 15` },
    ],
    solution: `<form>
  <label for="code">Ticket code (two capital letters, then four digits)</label>
  <input id="code" name="code" required pattern="[A-Z]{2}[0-9]{4}" title="Two capital letters, then four digits, such as AB1234" />

  <label for="seats">Seats</label>
  <input id="seats" name="seats" type="number" min="1" max="6" required />

  <label><input id="terms" name="terms" type="checkbox" value="yes" required /> I accept the terms</label>

  <button>Check in</button>
</form>`,
  },
}

export const formErrors = {
  id: 'form-errors',
  title: 'Help text & errors everyone can hear',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'A red border tells a sighted person that something is wrong. A screen reader user hears nothing, and a colour-blind person may not notice. Good error messages are text, and the HTML connects each one to its field.' },
    { t: 'h', text: 'Connect help text to its field' },
    { t: 'code', lang: 'html', code: `<label for="pw">New password</label>
<p id="pw-help">At least 12 characters. A short sentence works well.</p>
<input id="pw" name="password" type="password"
       minlength="12" autocomplete="new-password"
       aria-describedby="pw-help" required />`, explain: [
      '<label for="pw"> — the name of the field, read first',
      'id="pw-help" — gives the help text an id, so the field can point to it',
      'aria-describedby="pw-help" — a screen reader reads that text after the label when the field gets focus',
      'above the field — help below it can be covered by the phone keyboard or by the autofill list',
    ]},
    { t: 'p', text: 'Without aria-describedby, someone who jumps from field to field with Tab skips straight past the help text and never knows it was there.' },
    { t: 'h', text: 'The HTML of a field with an error' },
    { t: 'p', text: 'This is what the page should contain after a failed attempt. The server can send it back like this, or JavaScript can add it. Either way, the structure is the same.' },
    { t: 'code', lang: 'html', code: `<style>
  .error { color: #b91c1c; font-weight: 600; margin: 4px 0; }
  [aria-invalid="true"] { border: 2px solid #b91c1c; padding: 6px; }
</style>
<label for="email">Email</label>
<p id="email-error" class="error">Error: enter an email address with an @, such as ada@example.com</p>
<input id="email" name="email" type="email" value="ada.example.com"
       aria-invalid="true" aria-describedby="email-error" />`, demo: { height: 140 }, explain: [
      'aria-invalid="true" — the field is announced as "invalid entry". Remove it once the answer is right',
      'aria-describedby="email-error" — the message is read together with the field. List several ids with spaces: "email-help email-error"',
      'value="ada.example.com" — keep what was typed. Nobody wants to start again',
      '[aria-invalid="true"] — CSS can use the same attribute, so the look and the meaning never disagree',
    ]},
    { t: 'h', text: 'A summary at the top of long forms' },
    { t: 'code', lang: 'html', code: `<div role="alert">
  <h2>Two answers need fixing</h2>
  <ul>
    <li><a href="#email">Enter an email address with an @</a></li>
    <li><a href="#day">Choose a date in the future</a></li>
  </ul>
</div>`, explain: [
      'role="alert" — a screen reader reads this aloud as soon as it is added to the page',
      '<a href="#email"> — a link to a field\'s id moves the focus into that field',
    ]},
    { t: 'h', text: 'Write messages that help' },
    { t: 'list', items: [
      'Say what to do: "Enter a date after today", not "Invalid input"',
      'Do not blame: "We could not find that code", not "You entered a wrong code"',
      'Be specific: one message for an empty field, another for a wrong format',
      'Never rely on colour alone. Add a word or an icon with a text alternative',
      'Mark optional fields with the word "optional" in the label. A lone * needs an explanation',
    ]},
    { t: 'tip', text: 'Test it with your eyes closed and a screen reader on: when you land on the field, do you hear its name, that it is wrong, and how to fix it?' },
  ],
  exercise: {
    task: 'This page came back from the server with an error. The phone number was too short. Mark the field as invalid, connect both the help text and the error message to it, keep what the visitor typed (0123), and rewrite the message so it says what to do.',
    hint: 'aria-describedby can hold two ids with a space between them.',
    file: 'index.html',
    starter: `<form>
  <label for="phone">Phone number</label>
  <p id="phone-help">We only call if there is a problem with your order.</p>
  <p id="phone-error">Invalid!</p>
  <input id="phone" name="phone" type="tel" />
  <button>Continue</button>
</form>
`,
    tests: [
      { id: 'invalid', label: 'the field is marked as invalid', expr: `document.querySelector('#phone').getAttribute('aria-invalid') === 'true'` },
      { id: 'described', label: 'the help text and the error are both connected', expr: `(() => { const ids = (document.querySelector('#phone').getAttribute('aria-describedby') ?? '').split(/\\s+/); return ['phone-help', 'phone-error'].every(id => ids.includes(id) && document.getElementById(id)) })()` },
      { id: 'kept', label: 'the typed value is still there', expr: `document.querySelector('#phone').getAttribute('value') === '0123'` },
      { id: 'message', label: 'the message explains what to do', expr: `(() => { const t = document.querySelector('#phone-error').textContent.trim(); return t.split(/\\s+/).length >= 5 && !/invalid/i.test(t) })()` },
    ],
    solution: `<form>
  <label for="phone">Phone number</label>
  <p id="phone-help">We only call if there is a problem with your order.</p>
  <p id="phone-error">Error: enter the full number, with at least 8 digits</p>
  <input id="phone" name="phone" type="tel" value="0123"
         aria-invalid="true" aria-describedby="phone-help phone-error" />
  <button>Continue</button>
</form>`,
  },
}
