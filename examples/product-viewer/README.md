# Product viewer

Look at a desk lamp from every side, choose its colours, and switch it on.

This is the finished example for the final project of the Three.js track. If you are a learner, build
your own version first and use this one to compare.

## What it does

- Loads a real 3D model, with progress, and a "Try again" button when the download fails
- Changes the shade and the metal, and updates the price
- Switches the light on and off, with a soft glow
- Keeps the choice in the address, so it can be shared
- Turns and zooms with buttons as well as by dragging, so it works from the keyboard
- Shows a photo when the browser has no 3D, and choosing still works
- Paints only when something changes, so it does not drain a battery

## Run it

```bash
npm install
npx playwright install chromium   # once, for the browser tests

npm run dev        # start the app
npm test           # unit tests
npm run test:e2e   # browser tests, desktop and phone size
npm run lint
npm run build
npm run model      # builds public/models/lamp.glb again
```

## Decisions

- **The rules know nothing about 3D.** `src/options.js` holds the options, the prices and the address.
  It can be tested without a graphics card.
- **Real form controls.** The options are radio buttons and a checkbox on the page, not shapes in the canvas.
  Keyboards and screen readers get them for free.
- **The photo comes first.** It is plain HTML, and it only goes away once the lamp is ready.
- **The wheel scrolls the page.** Zooming has buttons, so nobody gets stuck on the canvas.

## The model

`scripts/make-lamp.js` builds the lamp in code, so it has no licence to worry about. In your own project
you would export it from Blender or download one, and name the author if the licence asks for it.

## Next

A second product, and viewing the lamp on your own desk with a phone (WebXR).
