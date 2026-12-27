// Builds the sandboxed iframe document from the learner's files and a test list.
// Console output and test results are posted back to the parent with a run id,
// so stale runs can't overwrite fresh results.
//
// Modes:
//   plain    — html + css + classic <script> (default)
//   tailwind — adds the Tailwind v4 browser build
//   react    — React 19 with real imports; see react/runtime.jsx. The other script files can be
//              imported by app.jsx (or app.tsx), and its default export is shown
//   program  — plain JavaScript or TypeScript in the same runtime as react: real imports, storage
//              that works, an address bar, and answers from `server` instead of the network.
//              `entry` is the file the learner writes. main.js or main.ts starts the page if
//              there is one; test files for Vitest and Playwright run as tests
//   module   — main.js runs as an ES module with an import map for three.js
//
// Names declared in a module are invisible to other scripts, so module mode adds
// __scope(), an eval that runs inside the learner's module. Tests go through it
// and can use the learner's own scene, camera and so on by name.
//
// `npm run build:sandbox` puts the libraries in public/sandbox.
//
// A test is { id, label, expr }. It passes when expr is truthy or, when the test has an
// `equals` key, when expr gives that value; then the learner also sees what it gave instead.
// expr may use atWidth(px) to try the page at another width (playground only).

import { guardCode, guardHtml } from './loopGuard.js'
import { inspect } from './inspect.js'

const LIBRARY = {
  tailwind: `<script src="/sandbox/tailwind.js"><\/script>`,
  module: `<script type="importmap">{"imports":{"three":"/sandbox/three/three.module.js","three/addons/":"/sandbox/three/addons/"}}<\/script>`,
}

// "<" is escaped so that code containing a closing script tag stays inside the script
const inScript = (value) => JSON.stringify(value).replaceAll('<', '\\u003c')

function runtimeCall({ files, entry, live, mode, server }) {
  const scripts = Object.fromEntries(Object.entries(files).filter(([name]) => /\.([jt]sx?|json)$/.test(name)))
  const options = mode === 'program' ? { live, program: true, server } : { live }
  return `__sandboxReact.run(${inScript(scripts)}, ${inScript(entry)}, ${inScript(options)})`
}

// a closing tag inside a string would end the learner's script early
const keepInside = (js) => js.replace(/<\/(script)/gi, '<\\/$1')

// The learner's other files are already part of the page. Their tags would fetch them from this
// site, which answers with its own page: checks cannot read that as a stylesheet, and as a script
// it is an error. These attributes keep the tags in place without loading anything.
const skipOwnFiles = (html) => html
  .replace(/<link\b(?=[^>]*\shref=["']?(\.?\/)?styles\.css\b)/gi, '<link disabled')
  .replace(/<script\b(?=[^>]*\ssrc=["']?(\.?\/)?main\.js\b)/gi, '<script nomodule')

const defaultMode = (files) => ('app.jsx' in files || 'app.tsx' in files ? 'react' : 'plain')

// live: the preview runs while the learner types, so the checks must not move the focus
export function buildSrcDoc({
  files, tests, runId, live = false, mode = defaultMode(files), server,
  entry = 'app.tsx' in files ? 'app.tsx' : 'app.jsx',
}) {
  const usesRuntime = mode === 'react' || mode === 'program'
  const given = skipOwnFiles(guardHtml(files['index.html'] ?? '', 'index.html'))
  // the runtime puts the page back to this between checks
  const html = mode === 'program' ? `<div id="root" style="display:contents">${given}</div>` : given
  const css = files['styles.css'] ?? ''
  const js = guardCode(files['main.js'] ?? '', { file: 'main.js', module: mode === 'module' })

  const testPayload = inScript(tests.map(({ id, expr, equals }) => ({ id, expr, equals })))
  // Tailwind and Three.js need a moment to compile or draw before tests can assert anything.
  const testDelay = mode === 'plain' || usesRuntime ? 60 : 600

  // the first 3D frame can take seconds on a slow device without anything being wrong
  const guardLimit = mode === 'module' ? 5000 : 1000

  const userScript =
    usesRuntime ? `<script src="/sandbox/react.js"><\/script>\n<script>${runtimeCall({ files, entry, live, mode, server })}<\/script>` :
    mode === 'module' ? `<script type="module" onerror="console.error('Three.js could not be loaded. Check your internet connection, then run this again.')">window.__scope = (__code) => eval(__code);\n${keepInside(js)}\n<\/script>` :
    `<script>\n${keepInside(js)}\n<\/script>`

  const page = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
${LIBRARY[mode] ?? ''}
<style>${css}<\/style>
<script>
// kept inside a function, so that learners can use any variable name they like
(() => {
  window.__logs = [];
  const RUN_ID = ${JSON.stringify(runId)};
  const PLACES = __PLACES__;
  ${inspect}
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
      const failed = args.find(a => a instanceof Error);
      send({ type: 'console', level, text: args.map(a => typeof a === 'string' ? a : inspect(a)).join(' '), ...(level === 'error' && placeOf(failed ?? args[0])) });
      orig(...args);
    };
  });
  // Pop-ups are blocked in the frame, so show their text instead of nothing.
  window.alert = (text) => window.__quiet || send({ type: 'console', level: 'info', text: 'alert: ' + text });

  // __quiet is set while React checks restart the app, which would repeat every message
  window.addEventListener('error', e => window.__quiet || send({ type: 'console', level: 'error', text: e.message, ...placeOf(e.error, e.lineno) }));
  // React reports errors this way; from our own script file they would read "Script error."
  window.reportError = (e) => console.error(e);
  window.addEventListener('unhandledrejection', e => window.__quiet || send({ type: 'console', level: 'error', text: 'Uncaught (in promise) ' + e.reason, ...placeOf(e.reason) }));

  // code typed into the console
  window.addEventListener('message', async (e) => {
    if (e.source !== parent || typeof e.data?.__evaluate !== 'string') return;
    try {
      const value = await (window.__scope ?? eval)(e.data.__evaluate);
      send({ type: 'console', level: 'result', text: inspect(value, 1) });
    } catch (err) { send({ type: 'console', level: 'error', text: String(err) }) }
  });

  // The page as it is now, including what the learner's script added.
  const sendTree = () => {
    const copy = document.body.cloneNode(true);
    copy.querySelectorAll('script, style').forEach(el => el.remove());
    send({ type: 'tree', html: copy.innerHTML.slice(0, 40000) });
  };
  window.addEventListener('load', () => {
    let waiting = 0;
    sendTree();
    new MutationObserver(() => {
      if (!waiting) waiting = setTimeout(() => { waiting = 0; sendTree() }, 250);
    }).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
  });

  // Asks the page around the frame for another width, then waits until it has arrived.
  window.atWidth = (width) => new Promise((resolve) => {
    const done = () => { clearTimeout(limit); window.removeEventListener('resize', done); requestAnimationFrame(() => setTimeout(resolve, 30)) };
    const limit = setTimeout(done, innerWidth === width ? 0 : 800);
    window.addEventListener('resize', done);
    send({ type: 'width', width });
  });

  // For tests of things that take a moment: waits until check() is true.
  window.__until = async (check, ms = 3000) => {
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
  window.__guard = (() => {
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
  window.__compare = { inspect, same };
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
    const { inspect, same } = window.__compare;
    for (const t of tests) {
      try {
        await window.__sandboxReact?.beforeTest();
        let v = (window.__scope ?? eval)(t.expr);
        if (v instanceof Promise) v = await v;
        results.push('equals' in t
          ? { id: t.id, pass: same(v, t.equals), got: inspect(v, 1), wanted: inspect(t.equals, 1) }
          : { id: t.id, pass: !!v });
      } catch (err) {
        results.push({ id: t.id, pass: false, error: err?.message ?? String(err) });
      }
    }
    await window.__sandboxReact?.afterTests();
    parent.postMessage({ __sandbox: true, runId: ${JSON.stringify(runId)}, type: 'tests', results }, '*');
  }, ${testDelay}));
<\/script>
</body>
</html>`

  // Browsers count lines from the top of the whole document, so note where each file starts.
  const lineOf = (text) => (text.trim() ? page.slice(0, page.indexOf(text)).split('\n').length : 0)
  const places = [
    { file: 'main.js', from: usesRuntime ? 0 : lineOf(userScript) + 1, lines: js.split('\n').length },
    { file: 'index.html', from: lineOf(html), lines: html.split('\n').length },
  ].filter(p => p.from)
  return page.replace('__PLACES__', () => JSON.stringify(places))
}
