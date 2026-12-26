# Immersive Learning

An interactive web-development learning platform: **Git, HTML, CSS, JavaScript, React (Vite), Tailwind, Three.js** — from absolute beginner to intermediate, plus an AI-assisted development workflow guide.

## Run it

```bash
npm install
npm run dev      # → http://localhost:5173
npm run build    # production build in dist/
npm test         # progress, XP and review rules
```

## What's inside

| Route | What it is |
|---|---|
| `/` | 3D landing page (drag the floating course cubes) |
| `/learn` | All courses in order, with the learner's progress and a button to carry on |
| `/learn/:courseId` | Opens the lesson the learner is up to. 7 course tracks, 80+ lessons with theory, code, exercises, and a quiz that completes the lesson and earns XP |
| `/playground` | Hands-on practice: guided missions, one-off challenges and blank projects, by track |
| `/playground/:id` | The workspace: task and checks, code editor or terminal, live preview with a console, the goal to compare with, and phone and tablet widths |
| `/quizzes` | Ready-made quizzes to play for fun, one question at a time. They pay no XP |
| `/review` | Quiz questions you missed, brought back three days later until you get them right |
| `/practice` | **Phase 3**: guide to keeping exercise solutions in your own Git repo, with links to every exercise |
| `/resources` | A cheat sheet, common problems, links and project briefs for each track, plus a glossary and one search across all of them. Data: `src/data/resources/` |
| `/ai` | AI × development workflow with copy-paste prompts |

Progress lives in `localStorage`, so no account is needed. `src/lib/progress.js` describes its shape,
and `src/lib/next.js` decides which lesson "Continue" opens.

Colors are the tokens at the top of `src/index.css`, once for the light theme and once for the dark one.
Every text color there has a contrast of at least 4.5 against `ink` and `panel`; keep that when changing one.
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
- Learners can edit their own saved progress, so don't rely on it alone for certificates.
XP comes only from checked work: 25 for each lesson whose quiz is passed and 10 for each
playground step or lesson exercise whose tests pass, once each.

Quiz questions live in `src/data/quizzes/<course>.js`, keyed by lesson id. The first
answer in each list is the correct one; the page shuffles them. Every lesson
needs a quiz, because passing it is the only way to complete the lesson (`npm test` checks this).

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

## Stack

Vite · React 19 · Tailwind CSS v4 · Three.js · react-router · @monaco-editor/react
