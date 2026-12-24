// JavaScript lessons: sorting, Map and Set, dates and text patterns.
export const sortingNested = {
  id: 'sorting-nested',
  title: 'Sorting & nested data',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Data from a real API is rarely a tidy flat list. Orders contain items, items contain products, and the screen needs them grouped, sorted and added up. This lesson turns a messy response into what the page needs.' },
    { t: 'h', text: 'Sorting with a compare function' },
    { t: 'p', text: 'sort without a compare function turns everything into text first, which goes wrong for numbers.' },
    { t: 'code', lang: 'js', code: `[10, 9, 100].toSorted()                  // [10, 100, 9]: compared as text
[10, 9, 100].toSorted((a, b) => a - b)   // [9, 10, 100]
[10, 9, 100].toSorted((a, b) => b - a)   // [100, 10, 9]` },
    { t: 'p', text: 'The compare function receives two items. Return a negative number to put a first, a positive number to put b first, and 0 to leave them as they are. For numbers, a - b does exactly that.' },
    { t: 'code', lang: 'js', code: `const people = [
  { name: "Émile", city: "Paris", age: 31 },
  { name: "Zoe", city: "Leeds", age: 25 },
  { name: "Ada", city: "Paris", age: 25 },
];

people.toSorted((a, b) => a.name.localeCompare(b.name));
// Ada, Émile, Zoe: accents are handled properly

people.toSorted((a, b) => a.age - b.age || a.name.localeCompare(b.name));`, explain: [
      'a.name.localeCompare(b.name) — compares text the way people expect, accents included',
      'a.age - b.age || … — if the ages are equal this is 0, which is falsy, so the name decides',
    ]},
    { t: 'p', text: 'toSorted returns a new array. The older sort does the same work but reorders the original, so you will often see [...people].sort() in existing code.' },
    { t: 'h', text: 'Reaching into nested data' },
    { t: 'code', lang: 'js', code: `const order = {
  id: 501,
  customer: { name: "Ada", email: null },
  items: [
    { product: { name: "Mug", price: 8 }, quantity: 2 },
    { product: { name: "Pen", price: 3 }, quantity: 5 },
  ],
};

order.items[0].product.name                    // "Mug"
order.customer.email ?? "No email"             // "No email"

const total = order.items.reduce(
  (sum, { product, quantity }) => sum + product.price * quantity, 0);   // 31` },
    { t: 'p', text: 'When a path confuses you, read it one dot at a time and say what you hold after each step: an object, then an array, then one item, then its product.' },
    { t: 'h', text: 'Flattening and grouping' },
    { t: 'code', lang: 'js', code: `const orders = [order, { id: 502, items: [{ product: { name: "Mug", price: 8 }, quantity: 1 }] }];

const allItems = orders.flatMap(o => o.items);   // one flat list of 3 items

const byCity = Object.groupBy(people, p => p.city);
byCity.Paris.length;   // 2`, explain: [
      'flatMap(o => o.items) — like map, then joins the inner arrays into one',
      'Object.groupBy(people, …) — an object with one list per group; the function returns the group name',
    ]},
    { t: 'tip', text: 'Before you write any code, log the data and draw its shape on paper. Most mistakes with nested data come from guessing the shape.' },
  ],
  exercise: {
    task: 'Write topProducts(orders). It returns an array of { name, sold } objects, one per product, adding up the quantity over all orders, with the best seller first. If two products sold the same amount, sort them by name.',
    hint: 'flatMap gives you every item. Build up a totals object in a loop, turn it into an array with Object.entries, then sort.',
    starter: `const orders = [
  { id: 1, items: [{ name: "Pen", quantity: 5 }, { name: "Mug", quantity: 2 }] },
  { id: 2, items: [{ name: "Mug", quantity: 4 }, { name: "Cap", quantity: 5 }] },
];

function topProducts(orders) {
  return [];
}

console.log(topProducts(orders));`,
    tests: [
      { id: 'sorting-nested-1', label: 'Mug is first with 6 sold', expr: `topProducts(orders)[0].name === 'Mug' && topProducts(orders)[0].sold === 6` },
      { id: 'sorting-nested-2', label: 'Cap comes before Pen, because both sold 5', expr: `topProducts(orders).map(p => p.name).join() === 'Mug,Cap,Pen'` },
      { id: 'sorting-nested-3', label: 'it works for other orders too', expr: `topProducts([{ id: 9, items: [{ name: 'Hat', quantity: 1 }] }])[0].name === 'Hat'` },
      { id: 'sorting-nested-4', label: 'no orders gives an empty list', expr: `topProducts([]).length === 0 && topProducts(orders).length === 3` },
    ],
    solution: `const orders = [
  { id: 1, items: [{ name: "Pen", quantity: 5 }, { name: "Mug", quantity: 2 }] },
  { id: 2, items: [{ name: "Mug", quantity: 4 }, { name: "Cap", quantity: 5 }] },
];

function topProducts(orders) {
  const totals = {};
  for (const { name, quantity } of orders.flatMap(o => o.items)) {
    totals[name] = (totals[name] ?? 0) + quantity;
  }
  return Object.entries(totals)
    .map(([name, sold]) => ({ name, sold }))
    .toSorted((a, b) => b.sold - a.sold || a.name.localeCompare(b.name));
}

console.log(topProducts(orders));`,
  },
}

export const mapSet = {
  id: 'map-set',
  title: 'Map & Set',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'Arrays and objects can do almost anything, but two jobs come up so often that JavaScript has a tool for each. A Set holds values with no duplicates. A Map looks things up by key.' },
    { t: 'h', text: 'Set: each value once' },
    { t: 'code', lang: 'js', code: `const tags = ["css", "js", "css", "html", "js"];

const unique = new Set(tags);
unique.size            // 3
unique.has("js")       // true
unique.add("react");
unique.delete("html");

const list = [...new Set(tags)];   // ["css", "js", "html"]`, explain: [
      'new Set(tags) — builds a set from any list and drops the repeats',
      'unique.has("js") — a quick check, however large the set is',
      '[...new Set(tags)] — spreads it back into an array, the standard way to remove duplicates',
    ]},
    { t: 'p', text: 'Sets are ideal for "which ones are selected" on a page. Adding the same id twice does no harm, and has answers the question you keep asking.' },
    { t: 'p', text: 'You can also compare whole sets. This is useful for finding what changed between two lists.' },
    { t: 'code', lang: 'js', code: `const needed = new Set(["js", "react", "css"]);
const known = new Set(["js", "css", "git"]);

needed.difference(known)      // Set { "react" }: still to learn
needed.intersection(known)    // Set { "js", "css" }: in both` },
    { t: 'h', text: 'Map: look up by key' },
    { t: 'p', text: 'Suppose you have a list of 500 users and need the one with id 7. With an array, find checks them one at a time. If you do it once, that is fine. If you do it inside a loop over 1,000 orders, that is up to 500,000 checks. Build a Map once and each lookup is direct.' },
    { t: 'code', lang: 'js', code: `const users = [
  { id: 7, name: "Ada" },
  { id: 9, name: "Grace" },
];

const userById = new Map(users.map(u => [u.id, u]));
userById.get(7).name      // "Ada"
userById.get(99)          // undefined
userById.set(12, { id: 12, name: "Alan" });

for (const [id, user] of userById) {
  console.log(id, user.name);
}`, explain: [
      'users.map(u => [u.id, u]) — a list of [key, value] pairs, which is what Map wants',
      'userById.get(7) — goes straight to the entry; the key is the number 7, not the text "7"',
    ]},
    { t: 'h', text: 'Map or object?' },
    { t: 'list', items: [
      'Use an object for one thing with known properties, such as a user with a name and an email',
      'Use a Map when the keys are data, such as ids or words, and you add and remove them often',
      'Map keeps the type of its keys and has a size. An object turns number keys into text',
    ]},
    { t: 'tip', text: 'JSON.stringify gives {} for a Map or a Set. Spread it into an array before you save or send it.' },
  ],
  exercise: {
    task: 'Write countWords(text), which returns a Map from each word to how often it appears, ignoring upper and lower case. Then write uniqueWords(text), which returns an array of the words without repeats, in the order they first appear.',
    hint: 'Split with text.toLowerCase().split(" "). For the counts, set the word to (map.get(word) ?? 0) + 1.',
    starter: `function countWords(text) {
  return new Map();
}

function uniqueWords(text) {
  return [];
}`,
    tests: [
      { id: 'map-set-1', label: '"the" is counted twice', expr: `countWords('The cat saw the dog').get('the') === 2` },
      { id: 'map-set-2', label: 'the map has one entry per word', expr: `countWords('The cat saw the dog').size === 4` },
      { id: 'map-set-3', label: 'unique words keep their order', expr: `uniqueWords('The cat saw the dog').join() === 'the,cat,saw,dog'` },
    ],
    solution: `function countWords(text) {
  const counts = new Map();
  for (const word of text.toLowerCase().split(" ")) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return counts;
}

function uniqueWords(text) {
  return [...new Set(text.toLowerCase().split(" "))];
}`,
  },
}

export const datesNumbers = {
  id: 'dates-numbers',
  title: 'Dates & number formatting',
  minutes: 18,
  blocks: [
    { t: 'p', text: '"12/01/2027" is 1 December in London and 12 January in New York. "1.500" is one and a half in one country and fifteen hundred in another. Browsers already know these rules, so your job is to store values plainly and format them only for display.' },
    { t: 'h', text: 'Making dates' },
    { t: 'code', lang: 'js', code: `const now = new Date();
const launch = new Date("2027-03-01T09:00:00Z");   // Z means UTC
now.getTime();                 // milliseconds since 1 January 1970
launch.toISOString();          // "2027-03-01T09:00:00.000Z"

new Date(2027, 0, 15);         // 15 January: months count from 0` },
    { t: 'p', text: 'The ISO format, year first, is the one to store and send. It means the same thing everywhere, and it sorts correctly as plain text.' },
    { t: 'h', text: 'The time zone trap' },
    { t: 'code', lang: 'js', code: `const d = new Date("2027-03-01");   // a date with no time is read as midnight UTC
d.getDate();                        // 1 in London, but 28 in New York` },
    { t: 'p', text: 'In New York that moment is still the evening of 28 February. For a plain calendar date, such as a birthday or a deadline, stay in UTC from start to finish. Format it with timeZone: "UTC", as below, and use getUTCDate instead of getDate.' },
    { t: 'h', text: 'Counting days' },
    { t: 'code', lang: 'js', code: `const DAY = 24 * 60 * 60 * 1000;

function daysBetween(from, to) {
  return Math.round((new Date(to) - new Date(from)) / DAY);
}
daysBetween("2027-02-27", "2027-03-01");   // 2`, explain: [
      '24 * 60 * 60 * 1000 — the number of milliseconds in a day',
      'new Date(to) - new Date(from) — subtracting two dates gives milliseconds',
    ]},
    { t: 'h', text: 'Formatting for people' },
    { t: 'p', text: `Intl is built into every browser. It takes a locale, such as "en-GB", and turns a value into text. Leave the locale as undefined to follow the visitor's own settings.` },
    { t: 'code', lang: 'js', code: `new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" })
  .format(new Date("2027-03-01"));          // "1 March 2027"

new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
  .format(1234.5);                          // "$1,234.50"

new Intl.NumberFormat("en", { style: "percent" }).format(0.42);      // "42%"
new Intl.NumberFormat("en", { notation: "compact" }).format(15300);  // "15K"

new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(-1, "day");  // "yesterday"` },
    { t: 'h', text: 'Money and decimals' },
    { t: 'code', lang: 'js', code: `0.1 + 0.2              // 0.30000000000000004
(10 + 20) / 100        // 0.3` },
    { t: 'p', text: 'Computers store decimals in binary, so some come out slightly off. Keep money as a whole number of cents or pence, do the sums on those, and divide by 100 only when you format.' },
    { t: 'tip', text: 'A newer API called Temporal fixes most of the awkward parts of Date. As of December 2026 it works in recent Chrome and Firefox but not on iPhones, so learn Date first and check support before you use Temporal.' },
  ],
  exercise: {
    task: 'Write formatPrice(cents), which returns US dollars such as "$12.50" for 1250. Then write dueLabel(today, due), which takes two dates like "2027-03-01" and returns "Due today", "Overdue", or "Due in N days".',
    hint: 'Divide by 100 inside the Intl.NumberFormat call. For the label, work out the difference in whole days, then compare it with 0.',
    starter: `function formatPrice(cents) {
  return "";
}

function dueLabel(today, due) {
  return "";
}`,
    tests: [
      { id: 'dates-numbers-1', label: '1250 cents is $12.50', expr: `formatPrice(1250) === '$12.50'` },
      { id: 'dates-numbers-2', label: 'large amounts get a comma', expr: `formatPrice(123456) === '$1,234.56'` },
      { id: 'dates-numbers-3', label: 'the same day is due today', expr: `dueLabel('2027-03-01', '2027-03-01') === 'Due today'` },
      { id: 'dates-numbers-4', label: 'an earlier date is overdue', expr: `dueLabel('2027-03-02', '2027-03-01') === 'Overdue'` },
      { id: 'dates-numbers-5', label: 'it counts across the end of a month', expr: `dueLabel('2027-02-27', '2027-03-01') === 'Due in 2 days'` },
    ],
    solution: `const DAY = 24 * 60 * 60 * 1000;

function formatPrice(cents) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
    .format(cents / 100);
}

function dueLabel(today, due) {
  const days = Math.round((new Date(due) - new Date(today)) / DAY);
  if (days === 0) return "Due today";
  if (days < 0) return "Overdue";
  return \`Due in \${days} days\`;
}`,
  },
}

export const textPatterns = {
  id: 'text-patterns',
  title: 'Finding patterns in text',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Is this a valid postcode? Where are the hashtags in this message? Can we turn a title into a web address? A regular expression, or regex, describes a pattern of text so that JavaScript can find it, check it or replace it.' },
    { t: 'p', text: 'You do not need to master regex. You need to read a simple one, write a simple one, and test it on real examples.' },
    { t: 'h', text: 'Reading a pattern' },
    { t: 'code', lang: 'js', code: `/\\d{4}-\\d{2}-\\d{2}/.test("Due 2027-03-01")     // true: found somewhere inside
/^\\d{4}-\\d{2}-\\d{2}$/.test("Due 2027-03-01")   // false: the whole text must match`, explain: [
      '/ … / — slashes mark the start and end of a pattern, like quotes around text',
      `\\d — any digit`,
      '{4} — exactly four of the thing before it',
      '^ — the start of the text',
      '$ — the end of the text',
    ]},
    { t: 'p', text: 'Forgetting ^ and $ is the classic validation bug. Without them, "abc 2027-03-01 xyz" passes as a date.' },
    { t: 'h', text: 'The pieces worth knowing' },
    { t: 'list', items: [
      `\\d is a digit, \\w is a letter, digit or underscore, \\s is any space, and a dot is any character`,
      '[abc] matches one of those characters, [a-z] a range, and [^a-z] anything except that range',
      'A plus sign means one or more, a star means zero or more, and a question mark means optional',
      'a|b means either one, and round brackets group a part so you can take it out',
      'After the last slash, i ignores upper and lower case, and g finds every match instead of the first',
    ]},
    { t: 'h', text: 'Taking parts out' },
    { t: 'code', lang: 'js', code: `const match = "Order #4821 shipped".match(/#(\\d+)/);
match?.[1]                          // "4821": the part in the brackets

const text = "Loving #css and #webdev today";
const tags = [...text.matchAll(/#(\\w+)/g)].map(m => m[1]);
// ["css", "webdev"]`, explain: [
      '.match(…) — gives the match with its groups, or null when nothing is found',
      'match?.[1] — group 1, the first pair of brackets; ?. covers the null case',
      'matchAll(/…/g) — every match; the g at the end is required here',
    ]},
    { t: 'h', text: 'Replacing' },
    { t: 'code', lang: 'js', code: `"2027-03-01".replace(/(\\d+)-(\\d+)-(\\d+)/, "$3/$2/$1")   // "01/03/2027"
"too    many   spaces".replace(/\\s+/g, " ")             // "too many spaces"
"a-b-c".replaceAll("-", " ")                             // no regex needed` },
    { t: 'p', text: 'In the replacement, $1 stands for whatever the first group matched.' },
    { t: 'h', text: 'When not to use one' },
    { t: 'p', text: 'Plain methods are easier to read, so try includes, startsWith, split and replaceAll first. For web addresses use new URL(text), and for HTML use the DOM. For email, check that there is an @ with something on each side, then send a confirmation message. No pattern can tell you that an address really exists.' },
    { t: 'tip', text: 'Paste your pattern into regex101.com with five texts that should match and five that should not. It explains every piece as you type.' },
  ],
  exercise: {
    task: 'Write slugify(title), which turns a title into a web address part: "Hello, World! 2027" becomes "hello-world-2027". Then write findPrices(text), which returns every dollar amount as a number: "Was $20, now $12.50" gives [20, 12.5].',
    hint: `For the slug: lower case, replace every run of characters that are not a-z or 0-9 with one dash, then remove dashes at the two ends. For prices, try /\\$(\\d+(?:\\.\\d+)?)/g, where (?: ) groups without saving.`,
    starter: `function slugify(title) {
  return title;
}

function findPrices(text) {
  return [];
}`,
    tests: [
      { id: 'text-patterns-1', label: 'punctuation and spaces become single dashes', expr: `slugify('Hello, World! 2027') === 'hello-world-2027'` },
      { id: 'text-patterns-2', label: 'no dash at the start or end', expr: `slugify('  What is CSS?  ') === 'what-is-css'` },
      { id: 'text-patterns-3', label: 'finds whole and decimal prices', expr: `JSON.stringify(findPrices('Was $20, now $12.50')) === '[20,12.5]'` },
      { id: 'text-patterns-4', label: 'text without prices gives an empty list', expr: `findPrices('Free!').length === 0 && findPrices('$5')[0] === 5` },
    ],
    solution: `function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function findPrices(text) {
  return [...text.matchAll(/\\$(\\d+(?:\\.\\d+)?)/g)].map(m => Number(m[1]));
}`,
  },
}
