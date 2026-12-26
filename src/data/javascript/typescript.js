// JavaScript lessons: TypeScript.
export const tsBasics = {
  id: 'ts-basics',
  title: 'Types for values, functions & objects',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Many JavaScript bugs come down to one thing: a value was not what you thought it was. TypeScript is JavaScript with labels that say what each value is. A checker reads the labels and tells you about mistakes before the code runs, in your editor, as you type.' },
    { t: 'p', text: 'In a review of 3,575 frontend job adverts in December 2026, 46% mentioned TypeScript, so this module is worth your time.' },
    { t: 'h', text: 'The idea in one example' },
    { t: 'code', lang: 'ts', code: `function total(price: number, quantity: number): number {
  return price * quantity;
}

total(5, 3);      // 15
total("5", 3);    // error in your editor, before you run anything`, explain: [
      'price: number — the label: this parameter must be a number',
      '): number { — the function promises to return a number',
      'total("5", 3) — text is not a number, so the checker complains',
    ]},
    { t: 'p', text: 'Browsers do not understand these labels. A tool such as Vite removes them and leaves plain JavaScript. The types are there for you and your team, and they are gone when the code runs.' },
    { t: 'h', text: 'Let it work things out' },
    { t: 'code', lang: 'ts', code: `let count = 0;                  // TypeScript knows this is a number
const name = "Ada";             // and that this is text
const tags: string[] = [];      // an empty list needs a hint` },
    { t: 'p', text: 'Do not label everything. Label function parameters, empty lists, and data that comes from outside. TypeScript works out the rest.' },
    { t: 'h', text: 'Describing objects' },
    { t: 'code', lang: 'ts', code: `type Job = {
  id: string;
  company: string;
  salary?: number;
  readonly createdAt: string;
};

function describe(job: Job): string {
  return \`\${job.company}: \${job.salary?.toLocaleString() ?? "not given"}\`;
}`, explain: [
      'type Job = { … } — gives a shape a name, so you can use it everywhere',
      'salary?: number — optional: it may be missing, so you must handle that',
      'readonly createdAt — can be read but not changed',
    ]},
    { t: 'p', text: 'Now your editor completes job.com to job.company and underlines job.compny. If you rename a property, every place that used the old name is marked. That is why teams love it.' },
    { t: 'p', text: 'You will also see interface Job { … }. For describing objects, the two are nearly the same. Follow whichever your project already uses.' },
    { t: 'h', text: 'Functions as values' },
    { t: 'code', lang: 'ts', code: `type Filter = (job: Job) => boolean;

function keep(jobs: Job[], test: Filter): Job[] {
  return jobs.filter(test);
}`, explain: [
      '(job: Job) => boolean — the type of a function that takes a Job and returns true or false',
      'jobs: Job[] — a list in which every item is a Job',
    ]},
    { t: 'h', text: 'Two escape hatches to avoid' },
    { t: 'p', text: 'any switches the checker off for a value, and the trouble spreads to everything that value touches. as Job says "trust me", and TypeScript does, even when you are wrong. When you feel the urge to use one, the next lesson has a better answer.' },
    { t: 'tip', text: 'Try it with nothing to install at typescriptlang.org/play. Paste some of your own JavaScript and see what it finds.' },
    { t: 'h', text: 'The code for the exercise' },
    { t: 'code', lang: 'ts', code: `function longCourses(courses, minHours) {
  return courses.filter(c => c.hours >= minHours);
}

function label(course) {
  return \`\${course.title} by \${course.teacher.toUpperCase()}\`;
}

longCourses([{ title: "CSS", hours: "ten" }], 5);` },
  ],
  exercise: {
    task: 'Add types to this code. Make a type called Course with a title (text), hours (number) and an optional teacher (text). Label the parameters and return types so that the last line shows an error.',
    hint: 'An optional property has a ? before the colon. A list of courses is Course[].',
    solution: `type Course = {
  title: string;
  hours: number;
  teacher?: string;
};

function longCourses(courses: Course[], minHours: number): Course[] {
  return courses.filter(c => c.hours >= minHours);
}

// TypeScript also found a real bug here: teacher can be missing
function label(course: Course): string {
  return \`\${course.title} by \${course.teacher?.toUpperCase() ?? "unknown"}\`;
}

// error: Type 'string' is not assignable to type 'number'
longCourses([{ title: "CSS", hours: "ten" }], 5);`,
  },
}

export const tsUnionsApi = {
  id: 'ts-unions-api',
  title: 'Unions & data from an API',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Real values are rarely "a string, any string". A status is one of four words. A page is loading, broken or ready. TypeScript can describe exactly that, and then check that you handled every case.' },
    { t: 'h', text: 'One of several' },
    { t: 'code', lang: 'ts', code: `type Status = "applied" | "interview" | "offer" | "rejected";

let status: Status = "applied";
status = "intervew";      // error: a typo, caught at once` },
    { t: 'p', text: 'The | reads as "or". This is called a union. Your editor also suggests the four words as you type.' },
    { t: 'h', text: 'Narrowing: check, then use' },
    { t: 'code', lang: 'ts', code: `function show(value: string | number | null): string {
  if (value === null) return "nothing";
  if (typeof value === "number") return value.toFixed(2);
  return value.toUpperCase();
}`, explain: [
      'string | number | null — could be any of the three, so you can only do what works for all',
      'value === null — after this line, TypeScript knows that it is not null',
      'typeof value === "number" — inside here it is a number, so toFixed is allowed',
      'value.toUpperCase() — only text is left, so this is safe',
    ]},
    { t: 'p', text: 'You write normal checks, and TypeScript follows along. This is called narrowing.' },
    { t: 'h', text: 'States that cannot contradict' },
    { t: 'p', text: 'Remember the state object from the request lesson? As a union, it becomes watertight.' },
    { t: 'code', lang: 'ts', code: `type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; jobs: string[] };

function text(state: State): string {
  switch (state.kind) {
    case "loading": return "Loading…";
    case "error": return state.message;
    case "ready": return \`\${state.jobs.length} jobs\`;
  }
}`, explain: [
      'state.message — allowed only in the "error" case, because only that shape has it',
      '): string { — if you add a fourth kind and forget its case, this line becomes an error',
    ]},
    { t: 'h', text: 'Data from outside' },
    { t: 'p', text: 'Types disappear when the code runs, so they cannot check what a server really sends. This looks safe and is not:' },
    { t: 'code', lang: 'ts', code: `const jobs = (await res.json()) as Job[];   // a promise that nobody checks` },
    { t: 'p', text: 'If the server sends something else, the error appears far away, in code that did nothing wrong. Treat outside data as unknown. TypeScript will not let you use an unknown value until you have checked it.' },
    { t: 'code', lang: 'ts', code: `type Job = { id: string; company: string };

function isJob(value: unknown): value is Job {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.id === "string" && typeof v.company === "string";
}

async function getJobs(): Promise<Job[]> {
  const res = await fetch("/api/jobs");
  const data: unknown = await res.json();
  if (!Array.isArray(data)) throw new Error("Expected a list");
  return data.filter(isJob);
}`, explain: [
      'value: unknown — it could be anything, so you have to check first',
      'value is Job — if this returns true, TypeScript treats the value as a Job from then on',
      'Record<string, unknown> — an object with text keys and values we have not checked yet',
      'Promise<Job[]> — an async function returns a promise, and this says what will be inside',
      'data.filter(isJob) — keeps the good items, and the result is typed as Job[]',
    ]},
    { t: 'p', text: 'On larger projects, a library such as Zod writes these checks for you from one description.' },
    { t: 'h', text: 'Generics in one minute' },
    { t: 'p', text: 'The part in angle brackets is a blank to fill in: Promise<Job[]> is "a promise of jobs". You can leave a blank in your own functions too.' },
    { t: 'code', lang: 'ts', code: `function first<T>(items: T[]): T | undefined {
  return items[0];
}
first([1, 2]);        // number | undefined
first(["a", "b"]);    // string | undefined` },
    { t: 'tip', text: 'unknown is the honest version of any. Both accept everything, but unknown makes you check before you use it.' },
  ],
  exercise: {
    task: 'Payments arrive from an API as unknown data. A payment has an id (text), an amount (number) and a status, which is "paid" or "failed". Write the Payment type, a function isPayment(value: unknown) that checks all three, and statusText(payment), which uses a switch.',
    hint: 'Copy the shape of isJob. For the status, check v.status === "paid" || v.status === "failed".',
    solution: `type Payment = {
  id: string;
  amount: number;
  status: "paid" | "failed";
};

function isPayment(value: unknown): value is Payment {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.amount === "number" &&
    (v.status === "paid" || v.status === "failed")
  );
}

function statusText(payment: Payment): string {
  switch (payment.status) {
    case "paid": return \`Paid \${payment.amount}\`;
    case "failed": return "Payment failed";
  }
}`,
  },
}

export const tsConvert = {
  id: 'ts-convert',
  title: 'Converting a project to TypeScript',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'Most teams did not start with TypeScript. They moved to it one file at a time, while the app kept working. You will do the same with your to-do app, and it is a task that you may well be given in a first job.' },
    { t: 'h', text: 'Step 1: turn on the checker' },
    { t: 'code', lang: 'bash', code: `npm install -D typescript
npx tsc --init` },
    { t: 'p', text: 'This creates tsconfig.json, the settings file. In a Vite project, copy the tsconfig.json from a new vanilla-ts project instead, because it is already set up to work with Vite. These are the settings that matter most:' },
    { t: 'code', lang: 'json', code: `{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "allowJs": true
  },
  "include": ["src"]
}`, explain: [
      '"strict" — turns on the checks that find real bugs, such as values that may be null',
      '"noEmit" — only check; Vite builds the files',
      '"allowJs" — lets .js and .ts files live side by side while you convert',
    ]},
    { t: 'p', text: 'Vite removes the types but does not check them, so nothing stops you from running code with errors. Change the build script to "tsc && vite build", and the build stops when a type is wrong.' },
    { t: 'h', text: 'Step 2: start at the edges' },
    { t: 'p', text: 'Rename the files that import nothing of yours first: small helpers and storage. Change .js to .ts, fix what turns red, run the app, commit. Then move on to the files that use them. One file per commit keeps each step easy to review and easy to undo.' },
    { t: 'h', text: 'Step 3: the errors you will see' },
    { t: 'p', text: 'Page code gives the same few errors again and again.' },
    { t: 'code', lang: 'ts', code: `const input = document.querySelector<HTMLInputElement>("#new-task");
input.value;     // error: 'input' is possibly 'null'

if (!input) throw new Error("Missing #new-task");
input.value;     // fine: we know that it exists`, explain: [
      'querySelector<HTMLInputElement> — says which kind of element to expect, so .value is allowed',
      "possibly 'null' — there may be no such element; the check covers it and gives a clear message",
    ]},
    { t: 'code', lang: 'ts', code: `type Todo = { text: string; done: boolean };

function load(): Todo[] {
  const saved: unknown = JSON.parse(localStorage.getItem("todos") ?? "[]");
  return Array.isArray(saved) ? saved.filter(isTodo) : [];
}

list.addEventListener("click", (e) => {
  if (!(e.target instanceof Element)) return;
  const button = e.target.closest("button");
});`, explain: [
      '?? "[]" — getItem may give null, and JSON.parse needs text',
      'saved.filter(isTodo) — saved data is outside data, so check it, as you did with the API',
      'e.target instanceof Element — only elements have closest, so make sure first',
    ]},
    { t: 'h', text: 'Read long errors from the end' },
    { t: 'p', text: 'Type errors can run over several lines. The first line is the general complaint, and the last one is usually the exact property that does not match. Start there.' },
    { t: 'h', text: 'Avoid the shortcuts' },
    { t: 'p', text: 'An exclamation mark after a value, as in input!.value, says "this is never null". as any says "stop checking". Both make the red line go away and leave the bug. If you must use one while converting, write a comment that says why, and come back to it.' },
    { t: 'tip', text: 'If the checker complains about code that works, ask when it would not work. An empty list? A missing element? It has often found the case you forgot.' },
    { t: 'h', text: 'The code for the exercise' },
    { t: 'code', lang: 'ts', code: `export function load() {
  return JSON.parse(localStorage.getItem("todos")) ?? [];
}

export function save(todos) {
  localStorage.setItem("todos", JSON.stringify(todos));
}` },
  ],
  exercise: {
    task: 'Convert this storage file from JavaScript to TypeScript with strict turned on. Write a Todo type and an isTodo check, and make sure that damaged data gives an empty list.',
    hint: 'JSON.parse returns any, so store its result in a variable labelled unknown. Then check that it is an array and filter it with isTodo.',
    solution: `export type Todo = { text: string; done: boolean };

function isTodo(value: unknown): value is Todo {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.text === "string" && typeof v.done === "boolean";
}

export function load(): Todo[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem("todos") ?? "[]");
    return Array.isArray(saved) ? saved.filter(isTodo) : [];
  } catch {
    return [];
  }
}

export function save(todos: Todo[]): void {
  localStorage.setItem("todos", JSON.stringify(todos));
}`,
  },
}
