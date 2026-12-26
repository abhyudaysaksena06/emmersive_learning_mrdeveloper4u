// JavaScript lessons: npm, Vite, linting, unit tests and browser tests.
import { todoFiles } from './essentials.js'

export const npmViteLinting = {
  id: 'npm-vite-linting',
  title: 'npm, Vite & linting',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'On a team, everyone needs the same tools, the same versions and the same way to start the project. In JavaScript, three things do that work: npm installs code, Vite runs and builds the project, and a linter spots mistakes while you type.' },
    { t: 'p', text: 'You need Node.js for all of them. Install the LTS version from nodejs.org, then check it in a terminal with node -v.' },
    { t: 'h', text: 'Starting a project' },
    { t: 'code', lang: 'bash', code: `npm create vite@latest my-app -- --template vanilla
cd my-app
npm install
npm run dev`, explain: [
      'npm create vite@latest my-app — makes a new folder with a small working project',
      '--template vanilla — plain JavaScript; vanilla-ts gives you TypeScript',
      'npm install — downloads everything that the project needs',
      'npm run dev — starts a local server that refreshes the page when you save',
    ]},
    { t: 'h', text: "package.json: the project's ID card" },
    { t: 'code', lang: 'json', code: `{
  "name": "my-app",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint ."
  },
  "dependencies": { "date-fns": "^4.1.0" },
  "devDependencies": { "vite": "^8.0.0" }
}`, explain: [
      '"scripts" — short names for commands; npm run lint runs eslint .',
      '"dependencies" — code that your finished app uses',
      '"devDependencies" — tools you need only while working; add them with npm install -D',
      '"^4.1.0" — this version or a newer one, as long as it still starts with 4',
    ]},
    { t: 'p', text: 'A version has three numbers: major, minor and patch. A new major version may break your code, a minor one adds features, and a patch fixes bugs.' },
    { t: 'list', items: [
      'package-lock.json records the exact version of everything. Commit it, so that everyone gets the same code',
      'node_modules is the downloaded code. Never commit it, because npm install rebuilds it',
      'npm ci installs exactly what the lock file says. Automated checks use it',
    ]},
    { t: 'h', text: 'Build for real visitors' },
    { t: 'p', text: 'npm run build creates a dist folder with small, combined files that are ready to publish. npm run preview lets you try that version on your machine. Check it before you publish, because a few problems show up only in the built version.' },
    { t: 'h', text: 'Linting and formatting' },
    { t: 'p', text: 'A linter reads your code without running it and points out likely mistakes: a variable that is never used, a comparison that is always false, a missing await. ESLint is the one you will meet most often in jobs, and Oxlint is a much faster newer one.' },
    { t: 'code', lang: 'bash', code: `npm init @eslint/config@latest
npx eslint .` },
    { t: 'p', text: 'A formatter such as Prettier handles spacing and quotes, so nobody argues about them in a review. Turn on "format on save" in your editor and forget about it.' },
    { t: 'h', text: 'Now on your own computer' },
    { t: 'p', text: 'Create a plain Vite project and move your to-do app into it: the HTML into index.html and the code into src/main.js, with <script type="module" src="/src/main.js"> to connect them. Add ESLint, run it and fix what it reports. Then run npm run build and npm run preview, and try the finished version. The later lessons use this project.' },
    { t: 'tip', text: 'Before you install a package, look at its page on npmjs.com. Was it updated this year? Do many people use it? Could you write it yourself in ten lines? Every package is code that you now depend on.' },
  ],
  exercise: {
    task: 'A teammate made this package.json by hand, and it has four problems. Repair it. npm run build should build with Vite and npm run lint should run ESLint. Tools that are needed only while working belong in devDependencies. date-fns has to accept newer versions, but only while they start with 4. The project uses import, so it needs the right type. Keep the versions as they are.',
    hint: 'Compare it with the file in this lesson, key by key. Vite and ESLint are tools; date-fns is code that your visitors run. A small character in front of a version decides how much newer it may be.',
    mode: 'program',
    file: 'package.json',
    starter: `{
  "name": "todo-app",
  "version": "0.1.0",
  "scripts": {
    "dev": "vite",
    "build": "vite"
  },
  "dependencies": {
    "date-fns": "4.1.0",
    "vite": "^8.0.0",
    "eslint": "^10.0.0"
  }
}
`,
    tests: [
      { id: 'npm-vite-linting-1', label: 'it is valid JSON, and the name and dev script are unchanged', expr: `(() => { const p = JSON.parse($.source); return p.name === 'todo-app' && p.scripts.dev === 'vite' })()` },
      { id: 'npm-vite-linting-2', label: 'npm run build and npm run lint run the right commands', expr: `(() => { const { scripts } = JSON.parse($.source); return scripts.build === 'vite build' && /^eslint( \\.)?$/.test(scripts.lint) })()` },
      { id: 'npm-vite-linting-3', label: 'the tools are in devDependencies, and only there', expr: `(() => { const p = JSON.parse($.source); return p.devDependencies.vite === '^8.0.0' && p.devDependencies.eslint === '^10.0.0' && Object.keys(p.dependencies).join() === 'date-fns' })()` },
      { id: 'npm-vite-linting-4', label: 'date-fns may be newer, but has to start with 4', expr: `JSON.parse($.source).dependencies['date-fns']`, equals: '^4.1.0' },
      { id: 'npm-vite-linting-5', label: 'the project is marked as using modules', expr: `JSON.parse($.source).type`, equals: 'module' },
    ],
    solution: `{
  "name": "todo-app",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint ."
  },
  "dependencies": {
    "date-fns": "^4.1.0"
  },
  "devDependencies": {
    "vite": "^8.0.0",
    "eslint": "^10.0.0"
  }
}`,
  },
}

export const unitTests = {
  id: 'unit-tests',
  title: 'Unit tests',
  minutes: 18,
  blocks: [
    { t: 'p', text: 'You change one line on Friday and something else breaks without a sound. Tests are small programs that check your code for you, in seconds, every time. They also let you improve old code without fear.' },
    { t: 'h', text: 'Your first test' },
    { t: 'p', text: 'Vitest works with Vite projects without any setup. Install it with npm install -D vitest and add "test": "vitest" to your scripts.' },
    { t: 'code', file: 'price.js', code: `export function discount(total) {
  if (total >= 100) return total * 0.9;
  return total;
}` },
    { t: 'code', file: 'price.test.js', code: `import { describe, expect, it } from "vitest";
import { discount } from "./price.js";

describe("discount", () => {
  it("takes 10% off from 100 upwards", () => {
    expect(discount(200)).toBe(180);
  });

  it("starts at exactly 100", () => {
    expect(discount(100)).toBe(90);
  });

  it("leaves smaller totals alone", () => {
    expect(discount(99)).toBe(99);
  });
});`, explain: [
      'describe("discount", …) — groups the tests for one thing',
      'it("takes 10% off…") — one test, named as a sentence that says what should happen',
      'expect(discount(200)) — the value you really got',
      '.toBe(180) — the value you wanted; the test fails if they differ',
    ]},
    { t: 'p', text: 'Run npm test and leave it open. It runs again each time you save.' },
    { t: 'h', text: 'Which check to use' },
    { t: 'list', items: [
      'toBe uses ===, so it suits numbers, text and booleans',
      'toEqual compares the contents of objects and arrays',
      'toBeCloseTo is for decimals, because 0.1 + 0.2 is not exactly 0.3',
      'toThrow checks that a function throws. Wrap the call: expect(() => parse("x")).toThrow("Invalid")',
    ]},
    { t: 'h', text: 'What to test' },
    { t: 'p', text: 'Bugs live at the edges. For a rule that starts at 100, test 99, 100 and 200. For a list, test an empty one, one item and several. For text, test empty text and text with spaces.' },
    { t: 'p', text: 'Test what a function promises, not how it does it. If you can rewrite the inside and the tests still pass, they are good tests. If every small change breaks them, they check the wrong thing.' },
    { t: 'h', text: 'Making code easy to test' },
    { t: 'p', text: 'Functions that take values in and return a value are the easiest to test. Keep your rules in functions like that, away from the page, the clock and the network. When a function needs one of those, pass it in.' },
    { t: 'code', lang: 'js', code: `const isOverdue = (due, today) => due < today;    // easy: you choose today

async function loadUser(id, get = fetch) { /* … */ }   // easy: pass a fake get` },
    { t: 'p', text: 'When you find a bug, write a test that fails because of it, and only then fix it. That bug can never come back unnoticed.' },
    { t: 'tip', text: 'A test that has never failed proves nothing. Break the code on purpose once and watch the test go red.' },
  ],
  exercise: {
    task: 'Shipping costs 5 for orders below 50 and is free from 50 upwards. An empty order, with a total of 0, also costs 0. Write a real test file for shipping(total), with at least three tests. Your tests have to pass on the correct version, and then the checker puts bugs into shipping.js to see if you catch them.',
    hint: 'Pick the edges: 0, a small order, 49, 50 and a large order. Give each rule its own test with a sentence as its name.',
    mode: 'program',
    file: 'shipping.test.js',
    files: {
      'shipping.js': `export function shipping(total) {
  if (total === 0) return 0;
  if (total >= 50) return 0;
  return 5;
}`,
    },
    starter: `import { describe, expect, it } from "vitest";
import { shipping } from "./shipping.js";

describe("shipping", () => {
  it("costs 5 for a small order", () => {
    expect(shipping(20)).toBe(5);
  });
});
`,
    tests: [
      { id: 'unit-tests-1', label: 'you have at least three tests, and they pass on the correct version', expr: `$.testsPass(3)` },
      { id: 'unit-tests-2', label: 'catches a version that charges at exactly 50', expr: `$.testsCatch('shipping.js', 'total >= 50', 'total > 50')` },
      { id: 'unit-tests-3', label: 'catches a version that charges for an empty order', expr: `$.testsCatch('shipping.js', 'if (total === 0) return 0;', '')` },
      { id: 'unit-tests-4', label: 'catches a version that is never free for large orders', expr: `$.testsCatch('shipping.js', 'total >= 50', 'total === 50')` },
      { id: 'unit-tests-5', label: 'catches a version that is free a little too early', expr: `$.testsCatch('shipping.js', 'total >= 50', 'total >= 49')` },
    ],
    solution: `import { describe, expect, it } from "vitest";
import { shipping } from "./shipping.js";

describe("shipping", () => {
  it("costs 5 for orders below 50", () => {
    expect(shipping(1)).toBe(5);
    expect(shipping(49)).toBe(5);
  });

  it("is free from exactly 50 upwards", () => {
    expect(shipping(50)).toBe(0);
    expect(shipping(200)).toBe(0);
  });

  it("costs nothing for an empty order", () => {
    expect(shipping(0)).toBe(0);
  });
});`,
  },
}

export const browserTests = {
  id: 'browser-tests',
  title: 'Browser tests',
  minutes: 16,
  blocks: [
    { t: 'p', text: 'Unit tests check the parts. They cannot tell you that the button is covered by a banner or that the form was never connected. A browser test opens your real app, clicks and types like a person, and looks at the result.' },
    { t: 'h', text: 'Setting up Playwright' },
    { t: 'code', lang: 'bash', code: `npm init playwright@latest
npx playwright test` },
    { t: 'p', text: 'The first command creates a config file and downloads the browsers. In the config, webServer can start your app before the tests run.' },
    { t: 'h', text: 'A test reads like a story' },
    { t: 'code', file: 'todo.spec.js', code: `import { expect, test } from "@playwright/test";

test("a new task survives a reload", async ({ page }) => {
  await page.goto("http://localhost:5173");

  await page.getByLabel("New task").fill("Learn testing");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page.getByRole("listitem")).toContainText("Learn testing");

  await page.reload();
  await expect(page.getByText("Learn testing")).toBeVisible();
});`, explain: [
      'async ({ page }) — each test gets its own fresh browser page, with empty storage',
      'getByLabel("New task") — finds the field by its label, as a person would',
      'getByRole("button", { name: "Add" }) — finds a real button with that name',
      'await expect(…).toContainText(…) — keeps checking for a few seconds until it is true',
      'page.reload() — proves that the task was really saved',
    ]},
    { t: 'h', text: 'Find things the way people do' },
    { t: 'p', text: 'Look for roles, labels and text, not for classes such as .btn-2. Classes change whenever the design does, but "the Add button" stays. There is a bonus too: if getByRole cannot find your button, a screen reader probably cannot either.' },
    { t: 'h', text: 'Do not wait by the clock' },
    { t: 'p', text: 'A fixed pause of two seconds is too long on a good day and too short on a bad one. Tests that sometimes fail for no reason are called flaky, and people soon ignore them. Use await expect(…), which waits exactly as long as it needs.' },
    { t: 'h', text: 'How many of each' },
    { t: 'p', text: 'Browser tests are slower, so write a few for the journeys that matter most: sign up, add something, pay. Cover the many small rules with unit tests, which run in milliseconds.' },
    { t: 'h', text: 'Faking the network' },
    { t: 'code', lang: 'js', code: `await page.route("**/api/jobs", route => route.fulfill({ status: 500 }));
await page.goto("http://localhost:5173");
await expect(page.getByText("Could not load")).toBeVisible();`, explain: [
      'page.route(…) — catches matching requests before they leave the browser',
      'route.fulfill({ status: 500 }) — replies with a server error, so you can test your error state',
    ]},
    { t: 'h', text: 'Let a robot run them' },
    { t: 'p', text: 'A service such as GitHub Actions can run your linter and tests for every pull request. That is called continuous integration, or CI. A red cross then stops broken code before it reaches the main branch. You will set this up in the final project.' },
    { t: 'h', text: 'Now on your own computer' },
    { t: 'p', text: 'When your tests pass in the exercise, put the same file in the e2e folder of your Vite project and run it in a real browser with npx playwright test. Set baseURL in the config to the address of your app, so that page.goto("/") opens it.' },
    { t: 'tip', text: 'Watch a test run with npx playwright test --ui. You can step through it and see the page at every moment.' },
  ],
  exercise: {
    task: 'Write browser tests for the to-do app from your mini-project. One test adds two tasks, deletes the first one, and checks that only the second one is left, also after a reload. Another ticks a task and checks that the page says "0 left". They run here in a small copy of Playwright, and the checker then breaks the app to see if you notice.',
    hint: 'Find a row with getByRole("listitem") and filter it with hasText. toHaveCount checks how many there are. The Delete button is named after its task. Check again after the reload.',
    mode: 'program',
    file: 'todo.spec.js',
    html: todoFiles['index.html'],
    files: { 'main.js': todoFiles['main.js'] },
    starter: `import { expect, test } from "@playwright/test";

test("a new task appears in the list", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("New task").fill("First");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page.getByRole("listitem")).toContainText("First");
});
`,
    tests: [
      { id: 'browser-tests-1', label: 'you have at least two tests, and they pass on the working app', expr: `$.testsPass(2)` },
      { id: 'browser-tests-2', label: 'they notice when Delete does nothing', expr: `$.testsCatch('main.js', 't !== todo', 'true')` },
      { id: 'browser-tests-3', label: 'they notice when Delete removes every task', expr: `$.testsCatch('main.js', 't !== todo', 'false')` },
      { id: 'browser-tests-4', label: 'they notice when deleting is forgotten after a reload', expr: `$.testsCatch('main.js', "todos = todos.filter(t => t !== todo);\\n      save();", 'todos = todos.filter(t => t !== todo);')` },
      { id: 'browser-tests-5', label: 'they notice when finished tasks are still counted', expr: `$.testsCatch('main.js', 'todos.filter(t => !t.done).length', 'todos.length')` },
    ],
    solution: `import { expect, test } from "@playwright/test";

async function add(page, task) {
  await page.getByLabel("New task").fill(task);
  await page.getByRole("button", { name: "Add" }).click();
}

test("deleting a task keeps the others", async ({ page }) => {
  await page.goto("/");
  await add(page, "First");
  await add(page, "Second");

  const first = page.getByRole("listitem").filter({ hasText: "First" });
  await first.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(page.getByRole("listitem")).toContainText("Second");

  await page.reload();
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(page.getByRole("listitem")).toContainText("Second");
});

test("a finished task no longer counts", async ({ page }) => {
  await page.goto("/");
  await add(page, "Learn testing");
  await expect(page.getByText("1 left")).toBeVisible();

  await page.getByRole("checkbox", { name: "Learn testing" }).check();
  await expect(page.getByText("0 left")).toBeVisible();
});`,
  },
}
