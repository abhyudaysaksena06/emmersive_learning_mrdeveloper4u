# Immersive Learning

An interactive web-development learning platform: **Git, HTML, CSS, JavaScript, React (Vite), Tailwind, Three.js** — from absolute beginner to intermediate, plus an AI-assisted development workflow guide.

## Run it

```bash
npm install
npm run dev      # → http://localhost:5173
npm run build    # production build in dist/
npm test         # progress, XP and review rules
npm run check-links  # opens every outside link in the resources
```

## What's inside

| Route | What it is |
|---|---|
| `/` | 3D landing page (drag the floating course cubes) |
| `/learn` | All courses in order, with the learner's progress and a button to carry on |
| `/learn/:courseId` | Opens the lesson the learner is up to. 7 course tracks, 290 lessons with theory, code, exercises, and a quiz that completes the lesson and earns XP |
| `/playground` | Hands-on practice: guided missions, one-off challenges and blank projects, by track |
| `/playground/:id` | The workspace: task and checks, code editor or terminal, live preview with a console, the goal to compare with, and phone and tablet widths |
| `/quizzes` | Ready-made quizzes to play for fun, one question at a time. They pay no XP |
| `/review` | Quiz questions you missed, brought back three days later until you get them right |
| `/practice` | **Phase 3**: guide to keeping exercise solutions in your own Git repo, with links to every exercise |
| `/resources` | A cheat sheet, common problems, links and project briefs for each track, plus a glossary and one search across all of them. Data: `src/data/resources/` |
| `/pricing`, `/support`, `/privacy`, `/terms`, `/refunds` | What is for sale, help and policies |
| `/certificate/:id` | Public page for checking a certificate |
| `/ai` | AI × development workflow with copy-paste prompts |

Progress lives in `localStorage`, so no account is needed. `src/lib/progress.js` describes its shape,
and `src/lib/next.js` decides which lesson "Continue" opens.

Colors are the tokens at the top of `src/index.css`, once for the light theme and once for the dark one.
Every text color there has a contrast of at least 4.5 against `ink` and `panel`; keep that when changing one.
Pages that only list courses import `src/data/outline.js`, which the build ships without the lesson
content. A lesson page loads its own course with `src/data/load.js`. Importing `src/data/index.js` pulls in
every lesson, about 600 KB, so use it only where all the content is needed.
In lesson text, `` `backticks` `` show as inline code, and code blocks get their syntax colors from `lang` or the file name.

## Accounts

Learners who sign in at `/account` get their progress and code drafts on every device.
Accounts use Supabase; `src/lib/sync.js` merges this browser's copy with the account's.

- The project URL and public key are in `src/lib/supabase.js`. To use another project, set
  `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY`, and run the files in `supabase/migrations`.
- In Supabase, set the Site URL to the live address and allow `<address>/account` as a redirect.
- Supabase's built-in email only reaches members of your Supabase team. Connect an email
  service (custom SMTP) before other people can sign up with an email address.
- GitHub and Google buttons appear once that provider is switched on in Supabase.

XP comes only from checked work: 25 for each lesson whose quiz is passed and 10 for each
playground step or lesson exercise whose tests pass, once each.

Quiz questions live in `src/data/quizzes/<course>.js`, keyed by lesson id. The first
answer in each list is the correct one; the page shuffles them. Every lesson
needs a quiz, because passing it is the only way to complete the lesson (`npm test` checks this).
Give it one to three "Go deeper" links too, under `lessons` in `src/data/resources/<course>.js`. `npm run check-links`
fails if one of the pages is gone. GitHub runs it every Monday and on pull requests that change the resources.

Fun quizzes live in `src/data/fun/`. They only save a best score, so they never complete a lesson
or add to the review.

An exercise with `starter` and `tests` gets an editor and automatic checks on the lesson page.
For HTML and CSS these live in `src/data/checks/<course>.js`; the test format is the one
`src/playground/missions.js` uses. Exercises without `tests` pay no XP.

## AI tutor

Signed-in learners can ask for a hint on their own code, in playground missions (not Git) and in
lesson exercises that have automatic checks. Hints get more direct each time but never contain the answer.
It runs on Groq's free plan, so it costs nothing.

- `supabase/functions/tutor` asks the model for the hint. `hint.js` holds the instructions and the
  check that throws away any hint containing code the learner has not written.
- It needs a free key from console.groq.com, saved as `GROQ_API_KEY` in Supabase under
  Edge Functions > Secrets. Never put the key in this repository or in a `VITE_` variable.
- The free plan allows about 100 requests a day for the whole site. When it runs out, or without a
  key, learners get the task's written hint instead: `hint` in `missions.js` or on the lesson's exercise.
- Optional secrets: `TUTOR_MODEL` (default `openai/gpt-oss-120b`), `TUTOR_DAILY_HINTS` per learner
  (default 10) and `TUTOR_MONTHLY_HINTS` for the whole site (default 3000).
- The learner's code, the task and console output go to Groq; their name and email do not.
  We store only when each hint was given.
- After changing the function, deploy it with `supabase functions deploy tutor`.

## Selling

`supabase/functions/_shared/plan.js` holds the price, the free tracks, the refund period and the
seller's public details. While `onSale` is false, every track is open and nobody can pay. The Help
links in the footer appear once the seller's details are filled in.

To start selling:

1. Fill in `plan.js`, and have a lawyer read `src/data/policies.js`.
2. In Razorpay, turn on automatic capture, and add a webhook to
   `https://<project>.supabase.co/functions/v1/pay-webhook` for `payment.captured` and `refund.processed`.
3. In Supabase, add these secrets: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
   and `SITE_URL` (the live address, without a slash at the end).
4. Run the files in `supabase/migrations`, then `npx supabase functions deploy`.
5. With Razorpay's test keys and `onSale` set to true, deploy the functions, run the site on your own
   computer, and buy and refund once. Then switch to the live keys and deploy the site.

After any change to `plan.js`, deploy both. If the two disagree on the price, payment is refused.
Refund from the Razorpay dashboard; a full refund ends the learner's access.

- **Certificates** are issued by a function that checks the purchase and the lessons in the learner's
  account. Learners can edit that saved progress, so a determined one could still cheat.
- **The lock on paid tracks is in the site only.** All lessons are in the public JavaScript, and in this
  repository while it is public. Someone who knows where to look can read them without paying.
- **Reports**: open these in the Supabase Table Editor. Visits are counted as anonymous daily totals,
  and only on the built site (not `npm run dev`).
  - `report_lessons`: for each lesson, last 30 days, how many people opened it, passed the exercise,
    opened the solution, failed the quiz and completed it.
  - `report_playground`: how many people reached and passed each playground step.
  - `report_sales`: checkouts, payments and refunds by day.

## Testing with learners

`supabase/reports/tester-journeys.sql` shows how far each person in a test group got and what they
started but never passed. Run it in the Supabase SQL Editor, and only for people who agreed to it.
Type their email addresses there. Never save them in this repository, because it is public.
A `code` block may carry `demo: { html?, css?, height, phone? }` to show its result below the code in a
frame without scripts. `html` and `css` default to the block's own code; `phone` is the height on narrow
screens. An `img` block shows a picture from `public/`.

## The three learning phases

1. **Sandbox** (`/playground`) — zero setup, micro-steps, auto-graded in the browser.
2. **Workspace** (`/learn/*`) — full courses with multi-file projects.
3. **Local repo** (`/practice`) — real Git workflow in the learner's own repo.

## How the playground works

- `src/playground/catalog.js` lists everything that can be opened. Missions are in `missions.js` and the
  files it imports, challenges in `src/playground/challenges/<track>.js`; both files describe their fields.
- Help comes in steps: the `hint`, then `snippet` (a way to start), then `solution`. A solution holds whole
  files. It is also what learners see as the goal, so it has to look right as well as pass.
- The learner's code runs twice: in the preview, and in a hidden frame where the checks click and type
  (`useSandbox.js`). That keeps the checks out of the learner's preview and console.
- `diagnose.js` explains mistakes in plain words, including the HTML and CSS ones that browsers skip in silence.
- `npm run build:sandbox` puts React, Tailwind and Three.js in `public/sandbox`, so missions need no CDN. Only the
  code editor (Monaco) still comes from one; without it, and on phones, learners get a simpler editor.
- After changing a task, run `npm run build && node scripts/check-playground.mjs`. It opens a browser and
  proves that every solution passes its checks and that the starting code does not.

## How the playground stays safe

Learner code runs in a sandboxed iframe. `src/playground/loopGuard.js` adds a check to
every loop and function, so code that runs for over a second without finishing is stopped
with a message instead of freezing the tab. If a run still never finishes, the mission
opens paused next time.

## Backend roadmap

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full Phase-3 backend blueprint:
PostgreSQL schema, GitHub OAuth + webhook verification flow, WebSocket progress
notifications, and the lesson JSON schema.

## The JavaScript final project

`examples/job-tracker/` is the finished job application tracker that the JavaScript track ends in: a
separate Vite and TypeScript app with its own tests. The project lessons quote its code, and `npm test`
fails if the two drift apart, so change both together.

## The React final project

`examples/team-dashboard/` works the same way for the React track: a Vite, React and TypeScript app with
unit, component and browser tests. `src/data/react.test.js` checks that its lessons show the same code.

## How React exercises run

React code in the lessons and the playground runs on React 19 from this site, not from a CDN.
`npm run build:sandbox` bundles React, React Router, TanStack Query, Zustand and Testing Library into
`public/sandbox/react.js`; `dev` and `build` do it for you. To offer another package, add it in
`src/playground/react/runtime.jsx`. That file also explains the `$` helpers that React checks can use,
such as `$.click('Save')` and `$.sees('Saved')`.
## The HTML and CSS final projects

`examples/club-site/` is the three-page website the HTML track ends in, and `examples/landing-page/` the
landing page the CSS track ends in. Their lessons quote these files too, and `npm test` checks that they match.
## The Three.js track

`src/data/threejs/` holds one file per module. A lesson can contain a `demo` block, a live 3D scene that
starts when the learner presses the button. Checks run inside the learner's own module, so they can use
`scene` or `camera` by name, and `__until(check)` waits for something that takes a few frames.

`examples/product-viewer/` is the finished final project, a 3D product page with its own tests. The project
lessons quote its code, and `npm test` fails if the two drift apart, so change both together.
## The Tailwind final project

`examples/ui-kit/` is the finished component kit that the Tailwind track ends in: a separate Vite and React
app with its own tests. Its project lessons quote it in the same way, and `npm test` checks them too.

Tailwind exercises and missions use `src/data/tailwind/check.js`, which can ask what an element looks like
at another width, in dark mode, on hover or on focus.
## The Git track

Git lessons, the terminal missions and their checks run on a simulator, so nothing touches the learner's computer:

- `src/playground/git/` is the simulator, including a pretend GitHub with issues, pull requests and `gh`. `src/playground/gitEngine.js` is its entry.
- A lesson exercise with `sim` (built with the helpers in `scenario.js`) gets a terminal, a commit graph and checks. `npm test` solves every one with its own solution.
- `examples/team-glossary/` is the finished final project. The lessons quote its files, so change both together.
- `public/practice/git-gym.sh` builds ten broken repositories for practising with real Git.

## Stack

Vite · React 19 · Tailwind CSS v4 · Three.js · react-router · @monaco-editor/react
