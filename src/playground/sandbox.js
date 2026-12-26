// Builds the sandboxed iframe document from the learner's files and a test list.
// Console output and test results are posted back to the parent with a run id,
// so stale runs can't overwrite fresh results.
//
// Modes:
//   plain    — html + css + classic <script> (default)
//   tailwind — injects the Tailwind v4 browser CDN build
//   react    — injects React + ReactDOM UMD + Babel standalone; app.jsx runs as JSX
//   module   — main.js runs as an ES module with an import map for three.js
//
// Names declared in a module are invisible to other scripts, so module mode adds
// __scope(), an eval that runs inside the learner's module. Tests go through it
// and can use the learner's own scene, camera and so on by name.

import { guardCode, guardHtml } from './loopGuard.js'

const CDN = {
  tailwind: `<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"><\/script>`,
  react: `<script crossorigin src="https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.development.js"><\/script>
<script crossorigin src="https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.development.js"><\/script>
<script src="https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.4/babel.min.js"><\/script>`,
  module: `<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.185.1/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.185.1/examples/jsm/"}}<\/script>`,
}

export function buildSrcDoc({ files, tests, runId, mode = 'plain' }) {
  const html = guardHtml(files['index.html'] ?? '', 'index.html')
  const css = files['styles.css'] ?? ''
  const js = guardCode(files['main.js'] ?? '', { file: 'main.js', module: mode === 'module' })
  const jsx = guardCode(files['app.jsx'] ?? '', { file: 'app.jsx' })

  const testPayload = JSON.stringify(tests.map(t => ({ id: t.id, expr: t.expr })))
  // CDN modes need time to fetch/compile before tests can assert anything.
  const testDelay = mode === 'plain' ? 60 : 600
  // the first 3D frame can take seconds on a slow device without anything being wrong
  const guardLimit = mode === 'module' ? 5000 : 1000

  const userScript =
    mode === 'react' ? `<script type="text/babel" data-presets="react">\n${jsx}\n<\/script>` :
    mode === 'module' ? `<script type="module" onerror="console.error('Three.js could not be loaded. Check your internet connection, then run this again.')">window.__scope = (__code) => eval(__code);\n${js}\n<\/script>` :
    `<script>\n${js}\n<\/script>`

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
${CDN[mode] ?? ''}
<style>${css}<\/style>
<script>
  window.__logs = [];
  const RUN_ID = ${JSON.stringify(runId)};
  const send = (m) => parent.postMessage(Object.assign({ __sandbox: true, runId: RUN_ID }, m), '*');
  // A loop that logs can print thousands of lines a second: pass on 100 per second.
  let windowStart = 0, sent = 0;
  const hasRoom = () => {
    const now = performance.now();
    if (now - windowStart > 1000) { windowStart = now; sent = 0 }
    sent++;
    if (sent === 101) send({ type: 'console', level: 'warn', text: '… too much output, some lines are hidden' });
    return sent <= 100;
  };
  ['log','warn','error','info'].forEach(level => {
    const orig = console[level].bind(console);
    console[level] = (...args) => {
      if (!hasRoom()) return;
      const text = args.map(a => { try { return typeof a === 'object' ? JSON.stringify(a) : String(a) } catch { return String(a) } }).join(' ');
      window.__logs.push(text);
      send({ type: 'console', level, text });
      orig(...args);
    };
  });
  window.addEventListener('error', e => send({ type: 'console', level: 'error', text: e.message }));
  window.addEventListener('unhandledrejection', e => send({ type: 'console', level: 'error', text: 'Uncaught (in promise) ' + e.reason }));

  // For tests of things that take a moment: waits until check() is true.
  const __until = async (check, ms = 3000) => {
    const end = performance.now() + ms;
    while (performance.now() < end) {
      if (await check()) return true;
      await new Promise(r => setTimeout(r, 50));
    }
    return false;
  };

  // Called by every loop and function in the learner's code (see loopGuard.js).
  // The clock restarts whenever the browser gets control back, so timers,
  // animation frames and loops that await something are never cut off.
  const __guard = (() => {
    const LIMIT_MS = ${guardLimit};
    let started = 0, calls = 0;
    const channel = new MessageChannel();
    channel.port1.onmessage = () => { started = 0 };
    return (where) => {
      if (calls++ % 16) return;
      const now = performance.now();
      if (!started) { started = now; channel.port2.postMessage(0); return }
      if (now - started > LIMIT_MS) throw new Error('Stopped at ' + where + ': this code kept running for over ' + LIMIT_MS / 1000 + ' s without finishing. Check that your loop can end.');
    };
  })();
<\/script>
</head>
<body>
${html}
${userScript}
<script>
  window.addEventListener('load', () => setTimeout(async () => {
    const tests = ${testPayload};
    const results = [];
    for (const t of tests) {
      try {
        let v = (window.__scope ?? eval)(t.expr);
        if (v instanceof Promise) v = await v;
        results.push({ id: t.id, pass: !!v });
      } catch (err) {
        results.push({ id: t.id, pass: false, error: err.message });
      }
    }
    parent.postMessage({ __sandbox: true, runId: ${JSON.stringify(runId)}, type: 'tests', results }, '*');
  }, ${testDelay}));
<\/script>
</body>
</html>`
}
