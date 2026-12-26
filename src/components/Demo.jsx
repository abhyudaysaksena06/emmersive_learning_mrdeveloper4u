import { useState } from 'react'
import { buildSrcDoc } from '../playground/sandbox.js'
import { trackClasses } from '../lib/colors.js'
import CodeBlock from './CodeBlock.jsx'

// A live 3D scene inside a lesson. It only runs while the learner wants it to,
// because every running scene keeps the graphics card busy.
export default function Demo({ title, text, code, color }) {
  const [running, setRunning] = useState(false)
  return (
    <div className="my-4">
      <div className="overflow-hidden rounded-lg border border-[#3a2f27] bg-code">
        <p className="border-b border-[#3a2f27] bg-code2 px-4 py-2 font-mono text-xs text-[#ddd5c5]">🎛 live demo · {title}</p>
        {running
          ? <iframe title={`Live demo: ${title}`} sandbox="allow-scripts" className="h-96 w-full"
              srcDoc={buildSrcDoc({ files: { 'index.html': DEMO_HTML, 'main.js': code }, tests: [], runId: 'demo', mode: 'module' })} />
          : <p className="p-4 text-sm leading-relaxed text-[#ddd5c5]">{text}</p>}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" onClick={() => setRunning(v => !v)}
          className={`rounded-lg px-5 py-2.5 font-display font-semibold text-ink transition hover:scale-105 ${trackClasses[color].bar}`}>
          {running ? '■ Stop the demo' : '▶ Start the demo'}
        </button>
        {running && <p className="text-sm">{text}</p>}
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-mono text-xs">the code behind this demo</summary>
        <CodeBlock code={code} lang="js" />
      </details>
    </div>
  )
}

const DEMO_HTML = '<style>body { margin: 0; overflow: hidden; background: #0b0d14 }</style>'
