# Job application tracker

Keep track of the jobs you have applied for: what, where, when, and what happened next.

This is the finished example for the final project of the JavaScript track. If you are a learner, build
your own version first and use this one to compare.

## What it does

- Add, edit and delete applications, checked by a form that explains what to fix
- Search, filter by status and sort, all kept in the address bar
- Loads sample data on the first visit, with loading, error and empty states
- Saves your changes in the browser
- Works from the keyboard and on a phone 360 pixels wide

## Run it

```bash
npm install
npx playwright install chromium   # once, for the browser tests

npm run dev        # start the app
npm test           # unit tests
npm run test:e2e   # browser tests, desktop and phone size
npm run lint
npm run build
```

## Decisions

- **The rules are plain functions.** `src/list.ts` and `src/validate.ts` never touch the page, so they
  can be tested in milliseconds.
- **Outside data is checked.** The API and saved data both go through `parseApplications`, because types
  are gone when the code runs.
- **No `innerHTML`.** Company names and notes are always added as text.

## Next

Reminders for applications with no reply, and a backend so the list follows you between devices.
