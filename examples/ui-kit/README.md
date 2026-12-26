# UI kit

Eight React components with a light and a dark theme, built with Tailwind CSS v4.

This is the finished example for the final project of the Tailwind track. If you are a learner, build
your own version first and use this one to compare.

## What is in it

- Button, Badge, Card, Alert, Field, Switch, Tabs and Dialog
- One set of colour tokens, so no component mentions a colour or a theme by name
- A theme switch that remembers the choice and does not flash on load
- Keyboard support, tested, and no axe violations in either theme

## Run it

```bash
npm install
npx playwright install chromium   # once, for the browser tests

npm run dev        # the showcase page
npm test           # unit tests
npm run test:e2e   # browser tests, desktop and phone size
npm run lint
npm run format
npm run build
```

## Use a component

```jsx
<Button variant="danger" size="sm" className="w-full" onClick={remove}>
  Delete
</Button>
```

`className` always wins over the component's own classes, because `src/lib/cn.js` removes the ones it
conflicts with.

## Decisions

- **Colours are named after their job.** `bg-surface` is white in one theme and dark in the other, so
  components need no `dark:` classes.
- **Native elements first.** The dialog is a `<dialog>`, which brings the focus handling with it.
- **Cards measure themselves.** `CardRow` uses a container query, so it works in a narrow column too.

## Next

A Select and a Toast component, and a third theme with extra high contrast.
