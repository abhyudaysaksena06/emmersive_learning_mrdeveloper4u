# Immersive Learning

An interactive web-development learning platform: **Git, HTML, CSS, JavaScript, React (Vite), Tailwind, Three.js** — from absolute beginner to intermediate, plus an AI-assisted development workflow guide.

## Run it

```bash
npm install
npm run dev      # → http://localhost:5173
npm run build    # production build in dist/
```

## What's inside

| Route | What it is |
|---|---|
| `/` | 3D landing page (drag the floating course cubes) |
| `/learn/:courseId` | 7 course tracks, 50+ lessons with theory, code, exercises, XP |
| `/playground` | **Phase 1 sandbox**: 3-pane workspace — mission steps · Monaco editor · live sandboxed preview with console, DOM-tree and event-loop visualizers. Steps unlock only when auto-checked tests pass. |
| `/practice` | **Phase 3**: guide to keeping exercise solutions in your own Git repo, with links to every exercise |
| `/ai` | AI × development workflow with copy-paste prompts |

Progress and XP live in `localStorage` — no account needed.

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

## Stack

Vite · React 19 · Tailwind CSS v4 · Three.js · react-router · @monaco-editor/react
