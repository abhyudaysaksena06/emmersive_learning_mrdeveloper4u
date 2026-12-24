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
| `/learn/:courseId` | 7 course tracks, 50+ lessons with theory, code, exercises, and a quiz that completes the lesson and earns XP |
| `/playground` | **Phase 1 sandbox**: 3-pane workspace — mission steps · Monaco editor · live sandboxed preview with console, DOM-tree and event-loop visualizers. Steps unlock only when auto-checked tests pass. |
| `/review` | Quiz questions you missed, brought back three days later until you get them right |
| `/practice` | **Phase 3**: clone-the-repo exercise templates guide |
| `/ai` | AI × development workflow with copy-paste prompts |

Progress lives in `localStorage` — no account needed. `src/lib/progress.js` describes its shape.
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
3. **Local repo** (`/practice`) — real Git workflow against the companion exercises repo.

## Companion exercises repo (action needed)

`src/pages/PracticePage.jsx` points at a placeholder URL. Create a GitHub repo
(e.g. `immersive-learning-exercises`) with folders `01-git-playground` …
`07-threejs-scenes` (a `solutions` branch for answers), then replace
`REPO_URL` at the top of that file.

## Backend roadmap

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full Phase-3 backend blueprint:
PostgreSQL schema, GitHub OAuth + webhook verification flow, WebSocket progress
notifications, and the lesson JSON schema.

## Stack

Vite · React 19 · Tailwind CSS v4 · Three.js · react-router · @monaco-editor/react
