// Builds the sandboxed iframe document from the learner's files and a test list.
// Console output and test results are posted back to the parent with a run id,
// so stale runs can't overwrite fresh results.
//
// Modes:
//   plain    — html + css + classic <script> (default)
//   tailwind — injects the Tailwind v4 browser CDN build
//   react    — injects React + ReactDOM UMD + Babel standalone; app.jsx runs as JSX
//   module   — main.js runs as an ES module with an import map for three.js

const CDN = {
  tailwind: `<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"><\/script>`,
  react: `<script crossorigin src="https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.development.js"><\/script>
<script crossorigin src="https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.development.js"><\/script>
<script src="https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.4/babel.min.js"><\/script>`,
  module: `<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}<\/script>`,
}

export function buildSrcDoc({ files, tests, runId, mode = 'plain' }) {
  const html = files['index.html'] ?? ''
  const css = files['styles.css'] ?? ''
  const js = files['main.js'] ?? ''
  const jsx = files['app.jsx'] ?? ''

  const testPayload = JSON.stringify(tests.map(t => ({ id: t.id, expr: t.expr })))
  // CDN modes need time to fetch/compile before tests can assert anything.
  const testDelay = mode === 'plain' ? 60 : 600

  const userScript =
    mode === 'react' ? `<script type="text/babel" data-presets="react">\n${jsx}\n<\/script>` :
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
  ['log','warn','error','info'].forEach(level => {
    const orig = console[level].bind(console);
    console[level] = (...args) => {
      const text = args.map(a => { try { return typeof a === 'object' ? JSON.stringify(a) : String(a) } catch { return String(a) } }).join(' ');
      window.__logs.push(text);
      send({ type: 'console', level, text });
      orig(...args);
    };
  });
  window.addEventListener('error', e => send({ type: 'console', level: 'error', text: e.message }));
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
        let v = eval(t.expr);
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
