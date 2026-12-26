# Team dashboard

See what a team is working on, who has too much to do, and what is late.

This is the finished example for the final project of the React track. If you are a learner, build your
own version first and use this one to compare.

## What it does

- An overview with the numbers, the overdue tasks and the open tasks per person
- A task list with search, filters and sorting, all kept in the address
- Changes a status at once, and puts it back if saving fails
- Add, edit and delete tasks, with a form that explains what to fix
- Loading, error and empty states everywhere
- Works from the keyboard, with a screen reader, and on a phone 360 pixels wide

There is no server. `src/api/db.ts` pretends to be one and keeps the data in your browser.

## Run it

```bash
npm install
npx playwright install chromium   # once, for the browser tests

npm run dev        # start the app
npm test           # unit and component tests
npm run test:e2e   # browser tests, desktop and phone size
npm run lint
npm run build
```

To see the error states, run `localStorage.setItem('team-dashboard-offline', '1')` in the browser console.
`localStorage.removeItem('team-dashboard-offline')` ends the outage.

## Decisions

- **Three homes for state.** Tasks live in TanStack Query, filters in the address, and half-typed text in
  the form. Nothing is stored twice.
- **The rules are plain functions.** `src/lib/tasks.ts` knows nothing about React, so its tests take
  milliseconds.
- **The whole list is loaded, then filtered in the browser.** That is instant for a few hundred tasks. With
  thousands, the filters would go into the query key and the server would do the work.
- **No component library.** The browser's own `<dialog>`, `<select>` and date field are accessible and free.

## Next

A real backend with sign-in, comments on tasks, and a warning before you leave a form with unsaved changes.
