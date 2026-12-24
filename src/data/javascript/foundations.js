// JavaScript lessons: operators, destructuring, closures, references and classes.
export const operatorsTruthiness = {
  id: 'operators-truthiness',
  title: 'Truthiness & everyday operators',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Open any real JavaScript project and you will see &&, ||, ??, ?. and ? : on almost every screen. They are short ways to make small decisions. This lesson makes them readable.' },
    { t: 'h', text: 'Truthy and falsy' },
    { t: 'p', text: 'An if statement accepts any value, not only true and false. JavaScript treats a short list of values as false. Everything else counts as true.' },
    { t: 'list', items: [
      'The falsy values you will meet are false, 0, "" (empty text), null, undefined and NaN',
      'Everything else is truthy, including "0", "false", empty arrays and empty objects',
    ]},
    { t: 'code', lang: 'js', code: `const cart = [];

if (cart) console.log("runs, because an empty array is truthy");
if (cart.length) console.log("does not run, because 0 is falsy");` },
    { t: 'h', text: 'Combining conditions' },
    { t: 'code', lang: 'js', code: `const age = 20;
const hasTicket = true;

age >= 18 && hasTicket    // and: both must be true
age < 12 || age > 65      // or: one is enough
!hasTicket                // not: flips it` },
    { t: 'p', text: 'These operators hand back one of the two values, not always true or false. && stops at the first falsy value, and || stops at the first truthy one. That is why isAdmin && showPanel() only calls the function for admins.' },
    { t: 'h', text: 'Fallbacks: ?? and ||' },
    { t: 'code', lang: 'js', code: `const settings = { volume: 0, theme: null };

settings.volume || 50     // 50: wrong, 0 was a real choice
settings.volume ?? 50     // 0: right
settings.theme ?? "light" // "light"` },
    { t: 'p', text: '?? uses the fallback only when the left side is null or undefined. || also throws away 0 and empty text. For default values, reach for ?? first.' },
    { t: 'h', text: 'Safe access with ?.' },
    { t: 'code', lang: 'js', code: `const user = { name: "Ada", address: null };

user.address.city         // TypeError: the program stops here
user.address?.city        // undefined: the program carries on
user.address?.city ?? "No city given"` },
    { t: 'p', text: '?. stops and gives undefined when the thing before it is null or undefined. Use it where a value really can be missing. If you add it everywhere, you hide mistakes instead of finding them.' },
    { t: 'h', text: 'Ternary and switch' },
    { t: 'p', text: 'A ternary is an if and else that produces a value, so it fits inside other code. Read the ? as "then" and the : as "otherwise".' },
    { t: 'code', lang: 'js', code: `const label = age >= 18 ? "Adult" : "Child";

function iconFor(status) {
  switch (status) {
    case "done": return "✓";
    case "failed": return "✗";
    default: return "…";
  }
}`, explain: [
      'age >= 18 ? "Adult" : "Child" — condition, then the value if true, then the value if false',
      'switch (status) — compares one value with several cases, using ===',
      'return "✓" — leaves the function, so the next case does not run; without return you need break',
    ]},
    { t: 'tip', text: 'One ternary is tidy. A ternary inside another ternary is a puzzle, so use if statements there.' },
  ],
  exercise: {
    task: 'Write greeting(user). It returns "Hello, NAME" using user.name. If the name is missing, or user itself is null, use "guest". Then write shippingLabel(total): "Free shipping" from 50 upwards, otherwise "Shipping: 5".',
    hint: 'user?.name handles a null user. Put ?? "guest" after it. The second function is one ternary.',
    starter: `function greeting(user) {
  return "";
}

function shippingLabel(total) {
  return "";
}`,
    tests: [
      { id: 'operators-truthiness-1', label: 'greets a user by name', expr: `greeting({ name: 'Ada' }) === 'Hello, Ada'` },
      { id: 'operators-truthiness-2', label: 'a missing name becomes guest', expr: `greeting({}) === 'Hello, guest'` },
      { id: 'operators-truthiness-3', label: 'a null user becomes guest', expr: `greeting(null) === 'Hello, guest'` },
      { id: 'operators-truthiness-4', label: '50 and above ships free', expr: `shippingLabel(50) === 'Free shipping' && shippingLabel(49) === 'Shipping: 5'` },
    ],
    solution: `function greeting(user) {
  return \`Hello, \${user?.name ?? "guest"}\`;
}

function shippingLabel(total) {
  return total >= 50 ? "Free shipping" : "Shipping: 5";
}`,
  },
}

export const destructuringSpread = {
  id: 'destructuring-spread',
  title: 'Destructuring, spread & rest',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Modern code is full of { name } on the left of an equals sign and three dots in front of things. Both are shortcuts for moving values in and out of objects and arrays. React code uses them in nearly every file.' },
    { t: 'h', text: 'Taking values out' },
    { t: 'code', lang: 'js', code: `const job = { title: "Web Developer", city: "Leeds", salary: null };

const { title, city } = job;            // two variables in one line
const { city: location } = job;         // same value, new variable name
const { remote = false } = job;         // default, because job.remote is undefined`, explain: [
      'const { title, city } = job — reads job.title and job.city into variables with those names',
      'city: location — take the property city, but call the variable location',
      'remote = false — used only when the property is undefined; null does not trigger it',
    ]},
    { t: 'p', text: 'Arrays work by position instead of by name, so you choose the names yourself.' },
    { t: 'code', lang: 'js', code: `const [first, second] = ["gold", "silver", "bronze"];
// first is "gold", second is "silver"

const pairs = Object.entries({ html: 6, css: 10 });
for (const [topic, hours] of pairs) {
  console.log(topic, hours);
}` },
    { t: 'h', text: 'In function parameters' },
    { t: 'p', text: 'Destructuring in the brackets of a function lets the caller pass named options in any order. Compare createUser("Ada", true, false) with the version below. Which one can you read without looking anything up?' },
    { t: 'code', lang: 'js', code: `function createUser({ name, admin = false, newsletter = false }) {
  return \`\${name}, admin: \${admin}, newsletter: \${newsletter}\`;
}

createUser({ name: "Ada", newsletter: true });` },
    { t: 'h', text: 'Spread: pouring values in' },
    { t: 'p', text: 'Three dots inside a new array or object copy everything from an existing one. Later properties win, so you can copy an object and change one thing in a single step.' },
    { t: 'code', lang: 'js', code: `const saved = { theme: "light", size: 14 };
const next = { ...saved, theme: "dark" };    // { theme: "dark", size: 14 }

const topics = ["html", "css"];
const more = [...topics, "js"];              // ["html", "css", "js"]
Math.max(...[3, 9, 4]);                      // 9: an array as separate arguments` },
    { t: 'p', text: 'saved and topics are untouched. You will use this pattern every time you update data without changing the original.' },
    { t: 'h', text: 'Rest: collecting what is left' },
    { t: 'p', text: 'The same dots on the receiving side do the opposite: they gather the remaining items.' },
    { t: 'code', lang: 'js', code: `const { id, ...draft } = { id: 7, company: "Acme", role: "Developer" };
// draft is { company: "Acme", role: "Developer" }

const sum = (...numbers) => numbers.reduce((a, b) => a + b, 0);
sum(1, 2, 3);                                // 6` },
    { t: 'tip', text: 'To tell them apart, look at the side. Dots where you build something are spread. Dots where you receive something are rest.' },
  ],
  exercise: {
    task: 'Write withStatus(job, status), which returns a copy of job with the new status and leaves the original alone. Then write withoutId(job), which returns a copy without the id property.',
    hint: 'The first is { ...job, status }. For the second, destructure in the parameter list: ({ id, ...rest }).',
    starter: `function withStatus(job, status) {
  return job;
}

function withoutId(job) {
  return job;
}`,
    tests: [
      { id: 'destructuring-spread-1', label: 'the copy has the new status', expr: `withStatus({ id: 1, status: 'applied' }, 'offer').status === 'offer'` },
      { id: 'destructuring-spread-2', label: 'the other properties are kept', expr: `withStatus({ id: 1, status: 'applied' }, 'offer').id === 1` },
      { id: 'destructuring-spread-3', label: 'the original job is unchanged', expr: `(() => { const j = { id: 1, status: 'applied' }; withStatus(j, 'offer'); return j.status === 'applied' })()` },
      { id: 'destructuring-spread-4', label: 'withoutId removes only the id', expr: `JSON.stringify(withoutId({ id: 1, role: 'Dev', city: 'Leeds' })) === '{"role":"Dev","city":"Leeds"}'` },
    ],
    solution: `function withStatus(job, status) {
  return { ...job, status };
}

function withoutId({ id, ...rest }) {
  return rest;
}`,
  },
}

export const scopeClosures = {
  id: 'scope-closures',
  title: 'Scope & closures',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Where can a variable be used, and how long does it live? The answer explains a whole family of confusing bugs, and it is one of the most common interview topics for junior developers.' },
    { t: 'h', text: 'Scope: who can see a variable' },
    { t: 'p', text: 'A variable made with const or let exists only inside the nearest pair of curly braces. Code inside the braces can look outward, but code outside cannot look in.' },
    { t: 'code', lang: 'js', code: `const site = "Learn";              // visible everywhere below

function show() {
  const user = "Ada";              // visible only inside show
  if (user) {
    const message = \`\${site}: \${user}\`;   // inner code sees outer names
    console.log(message);
  }
  // message does not exist here
}
// user does not exist here` },
    { t: 'p', text: 'When JavaScript meets a name, it looks in the current block, then the block around it, and so on outward. If it reaches the outside without finding the name, you get a ReferenceError saying the name is not defined.' },
    { t: 'p', text: 'Keep variables in the smallest scope that works. The fewer places can touch a value, the fewer places you search when it is wrong.' },
    { t: 'h', text: 'Closures: functions remember' },
    { t: 'p', text: 'A function keeps access to the variables around the place where it was written, even after the outer function has finished. That is a closure.' },
    { t: 'code', lang: 'js', code: `function makeCounter() {
  let count = 0;
  return () => {
    count++;
    return count;
  };
}

const likes = makeCounter();
const views = makeCounter();
likes();   // 1
likes();   // 2
views();   // 1`, explain: [
      'let count = 0 — created fresh each time makeCounter is called',
      'return () => { … } — hands back a function that can still reach count',
      'const likes = makeCounter() — likes owns one count that nothing else can touch',
      'views() — has its own separate count, so it starts at 1',
    ]},
    { t: 'p', text: 'You have used closures already. Every click listener that updates a variable declared outside it is one.' },
    { t: 'h', text: 'Where you will use them' },
    { t: 'code', lang: 'js', code: `// make a specialised function
const addTax = (rate) => (price) => price * (1 + rate);
const withVat = addTax(0.2);
withVat(100);   // 120

// wait until the typing stops: the classic search-box helper
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}` },
    { t: 'p', text: 'debounce returns a function that remembers its timer. Every call cancels the previous timer and starts a new one, so fn runs only once things go quiet. Attach it to a search box and you send one request instead of ten.' },
    { t: 'tip', text: 'A closure remembers the variable, not a photo of its value. If the variable changes later, the function sees the new value.' },
  ],
  exercise: {
    task: 'Write once(fn). It returns a new function that calls fn the first time and returns its result. Every later call returns that first result without calling fn again. This is how you stop a payment button from charging twice.',
    hint: 'Keep two variables in the outer function: whether it has been called, and the saved result.',
    starter: `function once(fn) {
  return fn;
}`,
    tests: [
      { id: 'scope-closures-1', label: 'fn runs only once', expr: `(() => { let n = 0; const f = once(() => { n++; }); f(); f(); f(); return n === 1 })()` },
      { id: 'scope-closures-2', label: 'later calls return the first result', expr: `(() => { let n = 0; const f = once(() => ++n); f(); return f() === 1 })()` },
      { id: 'scope-closures-3', label: 'arguments are passed on', expr: `once((a, b) => a + b)(2, 3) === 5` },
      { id: 'scope-closures-4', label: 'two wrapped functions do not share memory', expr: `(() => { const a = once(() => 'a'), b = once(() => 'b'); a(); return b() === 'b' })()` },
    ],
    solution: `function once(fn) {
  let called = false;
  let result;
  return (...args) => {
    if (!called) {
      called = true;
      result = fn(...args);
    }
    return result;
  };
}`,
  },
}

export const copiesReferences = {
  id: 'copies-references',
  title: 'Copies & references',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Here is a bug that catches everyone once. You copy a list, change the copy, and the original changes too. Once you see why, you will spot it in seconds.' },
    { t: 'h', text: 'Two kinds of value' },
    { t: 'p', text: 'Numbers, strings, booleans, null and undefined are copied by value: each variable gets its own. Objects and arrays are different. A variable holds a reference, like a street address, and copying the variable copies the address, not the house.' },
    { t: 'code', lang: 'js', code: `let a = 5;
let b = a;
b = 6;             // a is still 5

const list = ["html"];
const same = list;
same.push("css");  // list is now ["html", "css"] too`, explain: [
      'let b = a — copies the number, so the two variables are independent',
      'const same = list — copies the address, so both names lead to one array',
      'same.push("css") — changes the one array that both names point to',
    ]},
    { t: 'p', text: "The same thing happens when you pass an object to a function. If the function changes it, the caller's object has changed." },
    { t: 'h', text: 'Comparing objects' },
    { t: 'code', lang: 'js', code: `({ id: 1 }) === ({ id: 1 })   // false: two houses that look alike
list === same                 // true: one house` },
    { t: 'p', text: 'On objects, === asks "is this the same object?", not "do they look the same?". To compare contents, compare the properties you care about, such as a.id === b.id.' },
    { t: 'h', text: 'Making a real copy' },
    { t: 'code', lang: 'js', code: `const user = { name: "Ada", address: { city: "London" } };

const shallow = { ...user };
shallow.name = "Grace";            // user.name is still "Ada"
shallow.address.city = "Paris";    // user.address.city is "Paris" as well!

const deep = structuredClone(user);
deep.address.city = "Rome";        // user is untouched` },
    { t: 'p', text: 'Spread makes a shallow copy: only the top level is new, and inner objects are still shared. structuredClone copies every level. It works for plain data, but not for functions.' },
    { t: 'h', text: 'Updating without changing' },
    { t: 'p', text: 'You rarely need a deep copy. Copy only the levels you change, and leave the rest shared. These three lines cover most updates in any app.' },
    { t: 'code', lang: 'js', code: `const added = [...jobs, newJob];
const removed = jobs.filter(j => j.id !== id);
const updated = jobs.map(j => j.id === id ? { ...j, status: "offer" } : j);` },
    { t: 'tip', text: 'Know which array methods change the original: push, pop, splice, sort and reverse do. map, filter, slice, toSorted and toReversed give you a new one.' },
  ],
  exercise: {
    task: 'Write moveTo(user, city), which returns a user with a new city inside address. Neither the original user nor its address object may change.',
    hint: 'You are changing two levels, so spread twice: the user, then user.address inside it.',
    starter: `function moveTo(user, city) {
  user.address.city = city;
  return user;
}`,
    tests: [
      { id: 'copies-references-1', label: 'the returned user has the new city', expr: `moveTo({ name: 'Ada', address: { city: 'London' } }, 'Paris').address.city === 'Paris'` },
      { id: 'copies-references-2', label: 'the original keeps its city', expr: `(() => { const u = { name: 'Ada', address: { city: 'London' } }; moveTo(u, 'Paris'); return u.address.city === 'London' })()` },
      { id: 'copies-references-3', label: 'other details are kept', expr: `(() => { const r = moveTo({ name: 'Ada', address: { city: 'London', zip: 'N1' } }, 'Paris'); return r.name === 'Ada' && r.address.zip === 'N1' })()` },
    ],
    solution: `function moveTo(user, city) {
  return { ...user, address: { ...user.address, city } };
}`,
  },
}

export const objectsClasses = {
  id: 'objects-classes',
  title: 'Objects, this & classes',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'You have used objects to hold data. They can hold functions too, so data and the actions on it travel together. Classes are a template for making many such objects. You will meet them in browser features, libraries and older codebases.' },
    { t: 'h', text: 'Methods and this' },
    { t: 'p', text: 'A function stored on an object is called a method. Inside it, this means the object the method was called on.' },
    { t: 'code', lang: 'js', code: `const timer = {
  label: "Focus",
  minutes: 25,
  describe() {
    return \`\${this.label}: \${this.minutes} min\`;
  },
};
timer.describe();   // "Focus: 25 min"` },
    { t: 'p', text: 'To find out what this is, look at the call, not the definition. In timer.describe(), the object before the dot is this. Take the method off its object and the link is lost.' },
    { t: 'code', lang: 'js', code: `const describe = timer.describe;
describe();                              // TypeError or wrong output: no object before the dot

button.addEventListener("click", timer.describe);          // same problem
button.addEventListener("click", () => timer.describe());  // works` },
    { t: 'p', text: 'Arrow functions have no this of their own and use the one from the code around them. That makes them right for callbacks inside a method, and wrong as methods themselves.' },
    { t: 'h', text: 'Classes: a template for objects' },
    { t: 'code', lang: 'js', code: `class Account {
  #balance = 0;

  constructor(owner) {
    this.owner = owner;
  }

  deposit(amount) {
    if (amount <= 0) throw new Error("Deposit must be more than 0");
    this.#balance += amount;
  }

  get balance() {
    return this.#balance;
  }
}

const acc = new Account("Ada");
acc.deposit(50);
acc.balance;        // 50`, explain: [
      '#balance = 0 — the # makes it private: code outside the class cannot read or change it',
      'constructor(owner) — runs once for each new object and sets it up',
      'this.owner = owner — stores the value on the object being created',
      'get balance() — a getter: read it like a property, without brackets',
      'new Account("Ada") — makes an object from the template and runs the constructor',
    ]},
    { t: 'p', text: 'Because #balance is private, the only way to change it is deposit, and deposit checks the amount. The object protects its own rules.' },
    { t: 'h', text: 'Extending a class' },
    { t: 'code', lang: 'js', code: `class SavingsAccount extends Account {
  constructor(owner, rate) {
    super(owner);          // run Account's constructor first
    this.rate = rate;
  }
}` },
    { t: 'p', text: 'A SavingsAccount can do everything an Account can, plus its own extras. You will use extends for custom errors in a later lesson. Keep the chains short: one level is usually plenty.' },
    { t: 'tip', text: 'Do not reach for a class by default. Plain objects and functions are simpler for most page code. A class earns its place when you need many objects that each guard their own data.' },
  ],
  exercise: {
    task: 'Write a class Playlist. add(song) adds a song title, but ignores one that is already there. A getter called count gives the number of songs. Keep the songs in a private field.',
    hint: 'Start with #songs = [];. Inside add, use this.#songs.includes(song) to check first.',
    starter: `class Playlist {
  // a private list, an add method and a count getter
}`,
    tests: [
      { id: 'objects-classes-1', label: 'a new playlist has 0 songs', expr: `new Playlist().count === 0` },
      { id: 'objects-classes-2', label: 'adding two songs gives a count of 2', expr: `(() => { const p = new Playlist(); p.add('A'); p.add('B'); return p.count === 2 })()` },
      { id: 'objects-classes-3', label: 'the same song is not added twice', expr: `(() => { const p = new Playlist(); p.add('A'); p.add('A'); return p.count === 1 })()` },
      { id: 'objects-classes-4', label: 'two playlists do not share songs', expr: `(() => { const p = new Playlist(), q = new Playlist(); p.add('A'); return q.count === 0 })()` },
      { id: 'objects-classes-5', label: 'the songs are private', expr: `(() => { const p = new Playlist(); p.add('A'); return p.count === 1 && Object.keys(p).length === 0 })()` },
    ],
    solution: `class Playlist {
  #songs = [];

  add(song) {
    if (!this.#songs.includes(song)) this.#songs.push(song);
  }

  get count() {
    return this.#songs.length;
  }
}`,
  },
}
