// JavaScript lessons: error messages, breakpoints and error handling.
export const readingErrors = {
  id: 'reading-errors',
  title: 'Reading error messages',
  minutes: 14,
  blocks: [
    { t: 'p', text: 'Beginners see red text and look away. Professionals read it, because it usually says what went wrong and on which line. Reading errors calmly will save you more time than any other skill in this course.' },
    { t: 'h', text: 'The parts of an error' },
    { t: 'code', lang: 'text', code: `Uncaught TypeError: Cannot read properties of undefined (reading 'name')
    at showUser (profile.js:12:24)
    at loadPage (main.js:8:3)
    at main.js:20:1`, explain: [
      'Uncaught — no code handled this error, so the script stopped here',
      'TypeError — the kind of error',
      'Cannot read properties of undefined — what happened',
      "(reading 'name') — the property you asked for",
      'at showUser (profile.js:12:24) — where it happened: file, line 12, character 24',
      'at loadPage (main.js:8:3) — who called showUser, and so on down the list',
    ]},
    { t: 'p', text: 'The lines starting with "at" are the stack trace. The top line is where it broke. The lines below show how the program got there. Start at the top and stop at the first file that you wrote.' },
    { t: 'p', text: 'Now say the message in plain words: "On line 12 I asked for .name on something that was undefined." The next question is not "how do I fix line 12?" but "why is that value undefined?". The real mistake is often a few steps earlier.' },
    { t: 'h', text: 'The errors you will meet most' },
    { t: 'list', items: [
      'ReferenceError: x is not defined. The name does not exist here. Look for a typo, a missing import or the wrong scope',
      'TypeError: Cannot read properties of undefined or null. The thing before the dot is missing',
      'TypeError: x is not a function. You called something that is not a function, often a misspelt method name',
      'TypeError: Assignment to constant variable. You reassigned a const',
      'SyntaxError: Unexpected token. The code cannot be read at all. Look for a missing bracket or quote just before that spot',
      'Failed to fetch. The request never got a reply. Look at the Network tab',
    ]},
    { t: 'code', lang: 'js', code: `const user = { name: "Ada" };

user.nmae.length;      // TypeError: user.nmae is undefined
user.shout();          // TypeError: user.shout is not a function
console.log(usr);      // ReferenceError: usr is not defined` },
    { t: 'h', text: 'A routine that works' },
    { t: 'list', items: [
      'Read the whole message, including the last word',
      'Open the file and line it names',
      'Log the value it complains about, just before that line',
      'Follow the value back to where it first went wrong',
      'Change one thing, then try again',
    ]},
    { t: 'tip', text: 'Searching the web helps. Copy the message without your own names, so "Cannot read properties of undefined (reading" instead of the full line with your file in it.' },
  ],
  exercise: {
    task: 'This program has three bugs, and each one gives a different error. Run it, read the message, fix one bug, and run it again until it prints "Ada has 2 courses" and "Total: 30".',
    hint: 'The first error is a ReferenceError. After you fix it, the next message will be about something that is not a function, and the last about something undefined.',
    starter: `const student = {
  name: "Ada",
  courses: [
    { title: "HTML", hours: 10 },
    { title: "CSS", hours: 20 },
  ],
};

function summary(person) {
  return \`\${persn.name} has \${person.courses.length} courses\`;
}

function totalHours(person) {
  return person.course.reduse((sum, c) => sum + c.hours, 0);
}

console.log(summary(student));
console.log(\`Total: \${totalHours(student)}\`);`,
    tests: [
      { id: 'reading-errors-1', label: 'summary works', expr: `summary({ name: 'Bo', courses: [{ hours: 1 }] }) === 'Bo has 1 courses'` },
      { id: 'reading-errors-2', label: 'totalHours works', expr: `totalHours({ courses: [{ hours: 4 }, { hours: 5 }] }) === 9` },
      { id: 'reading-errors-3', label: 'the program prints both lines', expr: `window.__logs.includes('Ada has 2 courses') && window.__logs.includes('Total: 30')` },
    ],
    solution: `const student = {
  name: "Ada",
  courses: [
    { title: "HTML", hours: 10 },
    { title: "CSS", hours: 20 },
  ],
};

function summary(person) {
  return \`\${person.name} has \${person.courses.length} courses\`;
}

function totalHours(person) {
  return person.courses.reduce((sum, c) => sum + c.hours, 0);
}

console.log(summary(student));
console.log(\`Total: \${totalHours(student)}\`);`,
  },
}

export const devtoolsBreakpoints = {
  id: 'devtools-breakpoints',
  title: 'Breakpoints in DevTools',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'console.log shows the values you thought to print. A breakpoint freezes the program in the middle of a line and lets you look at everything. When the reason for a bug is not obvious, this is the quicker way.' },
    { t: 'h', text: 'Better logging first' },
    { t: 'code', lang: 'js', code: `const user = { name: "Ada", xp: 150 };
const courses = [{ title: "HTML", hours: 6 }, { title: "CSS", hours: 10 }];

console.log({ user, courses });   // labels each value with its name
console.table(courses);           // a list of objects as a neat table
console.error("Save failed");     // red, with a stack trace` },
    { t: 'p', text: 'Putting the variables in curly braces prints their names, so you never have to wonder which undefined belongs to what.' },
    { t: 'h', text: 'Pausing the program' },
    { t: 'p', text: 'These steps are for Chrome and Edge. Firefox calls the panel Debugger, and Safari has you turn on its developer features in Settings first.' },
    { t: 'list', items: [
      'Open DevTools with F12, or Cmd + Option + I on a Mac, and choose Sources',
      'Press Ctrl + P, or Cmd + P, and type the name of your file',
      'Click the line number where you want to stop. A marker appears: that is a breakpoint',
      'Use the page until that line runs. Everything freezes just before it',
    ]},
    { t: 'p', text: 'You can also write the word debugger; in your code. The browser stops there if DevTools is open. Remove it before you commit.' },
    { t: 'h', text: 'Looking around' },
    { t: 'p', text: 'While the program is paused, hover over any variable to see its value. The Scope section lists everything the current function can see, including closures. The Call Stack shows how you got here, and clicking a line in it takes you to that function. The Console still works too, and can use the paused variables.' },
    { t: 'h', text: 'Moving forward' },
    { t: 'list', items: [
      'Step over runs the current line and stops at the next one',
      'Step into goes inside the function being called on this line',
      'Step out finishes the current function and stops where it was called',
      'Resume carries on until the next breakpoint',
    ]},
    { t: 'p', text: 'Before every step, predict what will change. The moment your prediction is wrong, you have found the bug or are one line away.' },
    { t: 'h', text: 'Breakpoints that wait for the right moment' },
    { t: 'p', text: 'Right-click a line number and choose the conditional breakpoint option. Type an expression such as item.price < 0 and the browser only stops when it is true, which beats clicking Resume 400 times. In the Breakpoints section you can also tick the box to pause on uncaught exceptions, which stops on the exact line that throws.' },
    { t: 'h', text: 'The other panels' },
    { t: 'list', items: [
      'Elements shows the live DOM and the CSS rules that apply to each element',
      'Network lists every request, its status code and the reply. Open it before you reload',
      'Application shows what is in localStorage and cookies',
    ]},
    { t: 'tip', text: 'When you ask a colleague for help, say what you expected, what happened, and what you saw at the breakpoint. Half the time you will find the answer while writing that down.' },
  ],
  exercise: {
    task: 'Average should be 20, but the code prints NaN. Put a breakpoint on the line inside the loop, or add debugger; there. Step through it and watch total. On which pass does it go wrong, and why? Then fix average.',
    hint: 'NaN means "not a number". Look at i on the last pass and compare it with the length of the array.',
    starter: `function average(numbers) {
  let total = 0;
  for (let i = 0; i <= numbers.length; i++) {
    total += numbers[i];
  }
  return total / numbers.length;
}

console.log(average([10, 20, 30]));`,
    tests: [
      { id: 'devtools-breakpoints-1', label: 'average([10, 20, 30]) is 20', expr: `average([10, 20, 30]) === 20` },
      { id: 'devtools-breakpoints-2', label: 'it works for one number', expr: `average([7]) === 7` },
    ],
    solution: `// On the last pass i is 3, but the last item is at 2.
// numbers[3] is undefined, and adding undefined gives NaN.
function average(numbers) {
  let total = 0;
  for (let i = 0; i < numbers.length; i++) {
    total += numbers[i];
  }
  return total / numbers.length;
}

console.log(average([10, 20, 30]));`,
  },
}

export const errorHandling = {
  id: 'error-handling',
  title: 'Throwing & handling errors',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Some failures are not bugs. The network drops, a file is damaged, a visitor types a letter where a number belongs. Good programs expect these moments. They stop early, say what happened, and leave the person a way forward.' },
    { t: 'h', text: 'try, catch and finally' },
    { t: 'code', lang: 'js', code: `function readSettings(text) {
  try {
    return JSON.parse(text);
  } catch (err) {
    console.error("Settings were damaged:", err.message);
    return { theme: "light" };
  }
}`, explain: [
      'try { … } — run this, and watch for an error',
      'catch (err) — runs only if something above threw; err.message has the description',
      'return { theme: "light" } — a sensible fallback, so the app keeps working',
    ]},
    { t: 'p', text: 'An error jumps straight out of the code that threw it, through every function that called it, until it finds a catch. A finally block runs in either case, which makes it the place to hide a loading spinner.' },
    { t: 'h', text: 'Throwing your own' },
    { t: 'p', text: 'If a function cannot do its job, throw. Returning null or -1 leaves the caller to notice, and often nobody does.' },
    { t: 'code', lang: 'js', code: `function withdraw(balance, amount) {
  if (!Number.isFinite(amount)) throw new TypeError("Amount must be a number");
  if (amount > balance) throw new Error("Not enough money in the account");
  return balance - amount;
}` },
    { t: 'p', text: 'These checks at the top are called guard clauses. They deal with bad input first, so the rest of the function can assume that everything is fine. Always throw an Error object, never plain text, because only an Error carries a stack trace.' },
    { t: 'h', text: 'Telling errors apart' },
    { t: 'p', text: 'Different problems need different replies. A small class gives an error a type you can check.' },
    { t: 'code', lang: 'js', code: `class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

async function onSubmit(data) {
  try {
    await saveJob(data);
  } catch (err) {
    if (err instanceof ValidationError) {
      showFieldError(err.field, err.message);
    } else {
      showMessage("Something went wrong. Your changes are still here.");
      throw err;
    }
  }
}`, explain: [
      'super(message) — runs the normal Error setup, which stores the message',
      'err instanceof ValidationError — is this the kind of error I know how to handle?',
      'throw err — passes unknown errors on, so they still show up in the console',
    ]},
    { t: 'h', text: 'Catch where you can help' },
    { t: 'p', text: 'An empty catch block is the worst of all worlds: the app is broken and nobody knows. Only catch an error where you can do something useful, such as show a message, use a fallback or try again. Otherwise let it travel up to someone who can.' },
    { t: 'p', text: 'Write messages for the reader. "Error 422" helps nobody. "Enter a date in the past" tells people what to do next.' },
    { t: 'tip', text: 'When you wrap an error in a new one, keep the original: new Error("Could not load jobs", { cause: err }).' },
  ],
  exercise: {
    task: `Write parseAge(text). It returns a whole number. For text that is not a whole number it throws an Error with the message "Enter your age as a whole number", and for anything below 0 or above 120 it throws "Enter an age between 0 and 120". Then write ageMessage(text), which returns "Age saved: 30", or the error's message if parseAge throws.`,
    hint: 'Number("") is 0, so check for empty text first with text.trim() === "". Number.isInteger does the other check.',
    starter: `function parseAge(text) {
  return Number(text);
}

function ageMessage(text) {
  return \`Age saved: \${parseAge(text)}\`;
}`,
    tests: [
      { id: 'error-handling-1', label: '"30" is saved', expr: `ageMessage('30') === 'Age saved: 30'` },
      { id: 'error-handling-2', label: 'letters give a helpful message', expr: `ageMessage('abc') === 'Enter your age as a whole number'` },
      { id: 'error-handling-3', label: 'empty text is not zero', expr: `ageMessage('  ') === 'Enter your age as a whole number'` },
      { id: 'error-handling-4', label: '200 is out of range', expr: `ageMessage('200') === 'Enter an age between 0 and 120'` },
      { id: 'error-handling-5', label: 'parseAge throws an Error object', expr: `(() => { try { parseAge('x'); return false } catch (e) { return e instanceof Error } })()` },
    ],
    solution: `function parseAge(text) {
  const age = Number(text);
  if (text.trim() === "" || !Number.isInteger(age)) {
    throw new Error("Enter your age as a whole number");
  }
  if (age < 0 || age > 120) throw new Error("Enter an age between 0 and 120");
  return age;
}

function ageMessage(text) {
  try {
    return \`Age saved: \${parseAge(text)}\`;
  } catch (err) {
    return err.message;
  }
}`,
  },
}
