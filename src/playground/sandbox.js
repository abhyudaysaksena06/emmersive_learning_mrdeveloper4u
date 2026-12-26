// Builds the sandboxed iframe document from the learner's files and a test list.
// Console output and test results are posted back to the parent with a run id,
// so stale runs can't overwrite fresh results.
//
// Modes:
//   plain    — html + css + classic <script> (default)
//   tailwind — injects the Tailwind v4 browser CDN build
//   react    — React 19 with real imports; see react/runtime.jsx. The other script files can be
//              imported by app.jsx (or app.tsx), and its default export is shown
//   module   — main.js runs as an ES module with an import map for three.js

import { guardCode, guardHtml } from './loopGuard.js'

const CDN = {
  tailwind: `<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"><\/script>`,
  module: `<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}<\/script>`,
}

// "<" is escaped so that code containing a closing script tag stays inside the script
const inScript = (value) => JSON.stringify(value).replaceAll('<', '\\u003c')

function reactFiles(files) {
  const scripts = Object.fromEntries(Object.entries(files).filter(([name]) => /\.[jt]sx?$/.test(name)))
  return `${inScript(scripts)}, ${inScript('app.tsx' in files ? 'app.tsx' : 'app.jsx')}`
}

const defaultMode = (files) => ('app.jsx' in files || 'app.tsx' in files ? 'react' : 'plain')

// live: the preview runs while the learner types, so the checks must not move the focus
export function buildSrcDoc({ files, tests, runId, live = false, mode = defaultMode(files) }) {
  const html = guardHtml(files['index.html'] ?? '', 'index.html')
  const css = files['styles.css'] ?? ''
  const js = guardCode(files['main.js'] ?? '', { file: 'main.js', module: mode === 'module' })

  const testPayload = inScript(tests.map(t => ({ id: t.id, expr: t.expr })))
  // CDN modes need time to fetch/compile before tests can assert anything.
  const testDelay = mode === 'plain' || mode === 'react' ? 60 : 600

  const userScript =
    mode === 'react' ? `<script src="/sandbox/react.js"><\/script>\n<script>__sandboxReact.run(${reactFiles(files)}, ${live})<\/script>` :
    mode === 'module' ? `<script type="module">\n${js}\n<\/script>` :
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
      if (!window.__quiet && !hasRoom()) return;
      // React's warnings use placeholders: console.error('Each child…%s', …)
      if (typeof args[0] === 'string') {
        args = [args[0].replace(/%[sdifoOc]/g, (p) => args.length > 1 ? (p === '%c' ? (args.splice(1, 1), '') : String(args.splice(1, 1)[0])) : p), ...args.slice(1)];
      }
      const text = args.map(a => { try { return a instanceof Error ? String(a) : typeof a === 'object' ? JSON.stringify(a) : String(a) } catch { return String(a) } }).join(' ');
      window.__logs.push(text);
      if (window.__quiet) return;
      send({ type: 'console', level, text });
      orig(...args);
    };
  });
  // __quiet is set while React checks restart the app, which would repeat every message
  window.addEventListener('error', e => window.__quiet || send({ type: 'console', level: 'error', text: e.message }));
  // React reports errors this way; from our own script file they would read "Script error."
  window.reportError = (e) => console.error(String(e));
  window.addEventListener('unhandledrejection', e => window.__quiet || send({ type: 'console', level: 'error', text: 'Uncaught (in promise) ' + e.reason }));

  // Called by every loop and function in the learner's code (see loopGuard.js).
  // The clock restarts whenever the browser gets control back, so timers,
  // animation frames and loops that await something are never cut off.
  const __guard = (() => {
    const LIMIT_MS = 1000;
    let started = 0, calls = 0;
    const channel = new MessageChannel();
    channel.port1.onmessage = () => { started = 0 };
    return (where) => {
      if (calls++ % 16) return;
      const now = performance.now();
      if (!started) { started = now; channel.port2.postMessage(0); return }
      if (now - started > LIMIT_MS) throw new Error('Stopped at ' + where + ': this code kept running for over a second without finishing. Check that your loop can end.');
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
        await window.__sandboxReact?.beforeTest();
        let v = eval(t.expr);
        if (v instanceof Promise) v = await v;
        results.push({ id: t.id, pass: !!v });
      } catch (err) {
        results.push({ id: t.id, pass: false, error: err.message });
      }
    }
    await window.__sandboxReact?.afterTests();
    parent.postMessage({ __sandbox: true, runId: ${JSON.stringify(runId)}, type: 'tests', results }, '*');
  }, ${testDelay}));
<\/script>
</body>
</html>`
}
