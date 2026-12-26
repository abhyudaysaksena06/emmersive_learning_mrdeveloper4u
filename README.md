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
| `/practice` | **Phase 3**: guide to keeping exercise solutions in your own Git repo, with links to every exercise |
| `/pricing`, `/support`, `/privacy`, `/terms`, `/refunds` | What is for sale, help and policies |
| `/certificate/:id` | Public page for checking a certificate |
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

XP comes only from checked work: 25 for each lesson whose quiz is passed and 10 for each
playground step or lesson exercise whose tests pass, once each.

Quiz questions live in `src/data/quizzes/<course>.js`, keyed by lesson id. The first
answer in each list is the correct one; the page shuffles them. Every lesson
needs a quiz, because passing it is the only way to complete the lesson (`npm test` checks this).

An exercise with `starter` and `tests` gets an editor and automatic checks on the lesson page.
For HTML and CSS these live in `src/data/checks/<course>.js`; the test format is the one
`src/playground/missions.js` uses. Exercises without `tests` pay no XP.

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
