# Platform Architecture — Phase 3 backend blueprint

Accounts and cloud-saved progress now exist, built on Supabase (see the README);
the rest of the site runs client-side (Phase 1 & 2). This document is the original
build-ready blueprint for the Phase 3 backend: accounts, cloud-saved progress,
and Git-verified lesson completion.

## System overview

```
Browser (React SPA)
  ├─ all compilation/linting/tests run in-browser (iframe sandbox / Web Workers)
  ├─ REST → api.immersive.dev (auth, progress snapshots)
  └─ WebSocket ← push-verification events
Backend (Node/Fastify or similar)
  ├─ PostgreSQL (source of truth) + Redis (sessions, webhook dedupe, pub/sub)
  ├─ GitHub OAuth (login) + GitHub REST API (fork template repos for students)
  └─ /api/webhooks/github-verify ← push events → queue → serverless Vitest run
       └─ result → Redis pub/sub → WebSocket → student's browser ("lesson verified ✓")
```

Design rule: the server never compiles or runs student sandbox code. Browsers do
that for free; the server only stores state and verifies pushed repos.

## PostgreSQL schema

```sql
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  github_id     BIGINT UNIQUE,                 -- null until they connect GitHub (Phase 3)
  github_login  TEXT,
  display_name  TEXT NOT NULL,
  email         TEXT UNIQUE NOT NULL,
  avatar_url    TEXT,
  xp            INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE courses (
  id         TEXT PRIMARY KEY,                 -- 'git', 'html', ...
  name       TEXT NOT NULL,
  position   INTEGER NOT NULL                  -- roadmap order
);

CREATE TABLE lessons (
  id          TEXT NOT NULL,                   -- 'first-repo'
  course_id   TEXT NOT NULL REFERENCES courses(id),
  module      TEXT NOT NULL,
  position    INTEGER NOT NULL,
  phase       SMALLINT NOT NULL DEFAULT 1,     -- 1 sandbox | 2 workspace | 3 local-repo
  content     JSONB NOT NULL,                  -- blocks/steps/tests (see JSON schema below)
  PRIMARY KEY (course_id, id)
);

CREATE TABLE lesson_progress (
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id    TEXT NOT NULL,
  lesson_id    TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'in_progress'
               CHECK (status IN ('in_progress','passed','verified')),  -- verified = via git push
  current_step SMALLINT NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, course_id, lesson_id),
  FOREIGN KEY (course_id, lesson_id) REFERENCES lessons(course_id, id)
);

-- multi-file editor snapshots (autosave; latest row per lesson wins)
CREATE TABLE file_snapshots (
  id         BIGSERIAL PRIMARY KEY,
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id  TEXT NOT NULL,
  lesson_id  TEXT NOT NULL,
  files      JSONB NOT NULL,                   -- { "index.html": "...", "main.js": "..." }
  saved_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON file_snapshots (user_id, course_id, lesson_id, saved_at DESC);

-- Phase 3: one row per student fork of a template repo
CREATE TABLE student_repos (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  template_slug  TEXT NOT NULL,                -- '05-react-vite-starter'
  repo_full_name TEXT NOT NULL UNIQUE,         -- 'student/immersive-react-starter'
  webhook_id     BIGINT,                       -- GitHub webhook registered on the fork
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- every push we verified (idempotent on delivery id from Redis dedupe)
CREATE TABLE push_verifications (
  id             BIGSERIAL PRIMARY KEY,
  student_repo_id UUID NOT NULL REFERENCES student_repos(id) ON DELETE CASCADE,
  commit_sha     TEXT NOT NULL,
  lesson_id      TEXT,                          -- inferred from changed paths
  test_status    TEXT NOT NULL CHECK (test_status IN ('queued','running','passed','failed')),
  test_output    TEXT,
  received_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_repo_id, commit_sha)
);
```

## GitHub verification flow

1. Student reaches a Phase-3 lesson → backend calls
   `POST /repos/{template}/generate` (template repos, not forks — cleaner history)
   into the student's account, registers a push webhook on it, stores `student_repos`.
2. Student clones, codes, `git push`.
3. GitHub → `POST /api/webhooks/github-verify` (HMAC-verified, deduped in Redis).
4. Job queue runs `npx vitest run` against the pushed SHA in an isolated worker
   (GitHub Actions on the template repo is the zero-infra variant: the Action runs
   the tests and POSTs results back instead).
5. Result row in `push_verifications`; `lesson_progress.status = 'verified'`;
   publish `{userId, lessonId, status}` on Redis pub/sub.
6. WebSocket gateway pushes it to the browser → the lesson node flips to ✓ live.

## Lesson step JSON schema (used by the sandbox runner today)

```json
{
  "id": "closures-1",
  "course_id": "javascript",
  "phase": 1,
  "title": "Level up: a function factory",
  "files": { "index.html": "<h1>Closures</h1>", "main.js": "// your code" },
  "steps": [
    {
      "title": "Build makeCounter",
      "text": "Write a function makeCounter() that returns a new function; each call of the returned function returns 1, then 2, then 3…",
      "snippet": { "file": "main.js", "code": "function makeCounter() {\n  let n = 0;\n  return () => ++n;\n}" },
      "tests": [
        { "id": "factory", "label": "makeCounter returns a function",
          "expr": "typeof makeCounter === 'function' && typeof makeCounter() === 'function'" },
        { "id": "closure", "label": "counters count independently",
          "expr": "(() => { const a = makeCounter(), b = makeCounter(); a(); a(); return a() === 3 && b() === 1 })()" }
      ]
    }
  ]
}
```

The client (`src/playground/sandbox.js`) injects `files` + `tests` into a
`sandbox="allow-scripts"` iframe; test expressions are evaluated there and results
are posted back with a run id. The same schema round-trips through
`lessons.content` unchanged when the backend arrives.

## Friendly error translation layer (client-side, planned)

Regex map from raw errors to human hints, applied before console output renders:

| Pattern | Shown to student |
|---|---|
| `Unexpected token '}'` | "There's an extra closing brace `}` — or a missing opening one just above." |
| `X is not defined` | "You're using `X` before creating it. Did you declare it with `let` or spell it the same way?" |
| `Cannot read properties of null (reading 'Y')` | "`querySelector` didn't find that element — check the selector matches your HTML." |
```
