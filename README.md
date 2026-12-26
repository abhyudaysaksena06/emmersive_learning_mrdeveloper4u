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
| `/learn/:courseId` | 7 course tracks, 120+ lessons with theory, code, exercises, and a quiz that completes the lesson and earns XP |
| `/playground` | **Phase 1 sandbox**: 3-pane workspace — mission steps · Monaco editor · live sandboxed preview with console, DOM-tree and event-loop visualizers. Steps unlock only when auto-checked tests pass. |
| `/review` | Quiz questions you missed, brought back three days later until you get them right |
| `/practice` | **Phase 3**: guide to keeping exercise solutions in your own Git repo, with links to every exercise |
| `/ai` | AI × development workflow with copy-paste prompts |

Progress lives in `localStorage`, so no account is needed. `src/lib/progress.js` describes its shape.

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

An exercise with `starter` and `tests` gets an editor and automatic checks on the lesson page.
For HTML and CSS these live in `src/data/checks/<course>.js`; the test format is the one
`src/playground/missions.js` uses. Exercises without `tests` pay no XP.

## The three learning phases

1. **Sandbox** (`/playground`) — zero setup, micro-steps, auto-graded in the browser.
2. **Workspace** (`/learn/*`) — full courses with multi-file projects.
3. **Local repo** (`/practice`) — real Git workflow in the learner's own repo.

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

## The Git track

Git lessons, the terminal missions and their checks run on a simulator, so nothing touches the learner's computer:

- `src/playground/git/` is the simulator, including a pretend GitHub with issues, pull requests and `gh`. `src/playground/gitEngine.js` is its entry.
- A lesson exercise with `sim` (built with the helpers in `scenario.js`) gets a terminal, a commit graph and checks. `npm test` solves every one with its own solution.
- `examples/team-glossary/` is the finished final project. The lessons quote its files, so change both together.
- `public/practice/git-gym.sh` builds ten broken repositories for practising with real Git.

## Stack

Vite · React 19 · Tailwind CSS v4 · Three.js · react-router · @monaco-editor/react
