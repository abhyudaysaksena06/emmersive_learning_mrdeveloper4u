import { useEffect, useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import { buildSrcDoc } from '../playground/sandbox.js'
import { STEP_XP } from '../lib/progress.js'
import { trackClasses } from '../lib/colors.js'
import TutorHint from './TutorHint.jsx'

const LANGS = { 'index.html': 'html', 'styles.css': 'css', 'main.js': 'javascript', 'app.jsx': 'javascript' }
const storeKey = (lessonKey) => `exercise-${lessonKey}`
const loadDraft = (lessonKey) => {
  try { return JSON.parse(localStorage.getItem(storeKey(lessonKey)))?.code } catch { return undefined }
}

// Editor and automatic checks for a lesson exercise that has `tests`.
// The code only runs when the learner asks, so saved code that hangs the page
// can't hang it again on the next visit.
export default function ExerciseRunner({ ex, lessonKey, color, isPassed, onPass }) {
  const file = ex.file ?? 'main.js'
  const [code, setCode] = useState(() => loadDraft(lessonKey) ?? ex.starter)
  const [srcDoc, setSrcDoc] = useState('')
  const [results, setResults] = useState(null)
  const [logs, setLogs] = useState([])
  const frameRef = useRef(null)
  const runId = useRef(0)
  const tc = trackClasses[color]

  useEffect(() => {
    const onMessage = (e) => {
      const d = e.data
      if (e.source !== frameRef.current?.contentWindow || d?.runId !== String(runId.current)) return
      if (d.type === 'console') setLogs(l => [...l.slice(-60), { level: d.level, text: d.text }])
      if (d.type === 'tests') {
        setResults(Object.fromEntries(d.results.map(r => [r.id, r.pass])))
        if (d.results.length && d.results.every(r => r.pass)) onPass()
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [onPass])

  const edit = (value = '') => {
    setCode(value)
    // savedAt lets account sync tell which device has the newer copy
    localStorage.setItem(storeKey(lessonKey), JSON.stringify({ code: value, savedAt: Date.now() }))
    window.dispatchEvent(new Event('draft-change'))
  }

  // a newer draft arrived from the learner's account
  useEffect(() => {
    const onSynced = () => setCode(loadDraft(lessonKey) ?? ex.starter)
    window.addEventListener('drafts-synced', onSynced)
    return () => window.removeEventListener('drafts-synced', onSynced)
  }, [lessonKey, ex.starter])

  const run = () => {
    runId.current += 1
    setLogs([])
    setResults(null)
    setSrcDoc(buildSrcDoc({
      files: { 'index.html': ex.html ?? '', [file]: code },
      tests: ex.tests, runId: String(runId.current), mode: ex.mode,
    }))
  }

  const getWork = () => ({
    task: ex.task,
    files: [...(ex.html && file !== 'index.html' ? [{ name: 'index.html (given, read only)', code: ex.html }] : []), { name: file, code }],
    checks: ex.tests.map(t => ({ label: t.label, pass: results?.[t.id] })),
    logs: logs.slice(-10).map(l => l.text),
  })

  const passedNow = results && ex.tests.every(t => results[t.id])
  // plain JavaScript exercises have nothing to look at, only console output
  const hasPreview = file !== 'main.js' || !!ex.html

  return (
    <div className="mt-5">
      {ex.html && file !== 'index.html' && (
        <details className="mb-3 text-sm">
          <summary className="cursor-pointer font-mono text-xs">the HTML you're working with</summary>
          <pre className="code-scroll mt-2 overflow-x-auto rounded-lg bg-code p-3 font-mono text-xs text-[#ddd5c5]">{ex.html}</pre>
        </details>
      )}
      <div className="overflow-hidden rounded-lg border border-[#3a2f27] bg-code">
        <p className="border-b border-[#3a2f27] bg-code2 px-4 py-2 font-mono text-xs text-[#ddd5c5]">📄 {file}</p>
        <Editor
          height="260px"
          path={`${lessonKey}/${file}`}
          language={LANGS[file]}
          value={code}
          onChange={edit}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: 'JetBrains Mono, monospace',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 12 },
            scrollbar: { alwaysConsumeMouseWheel: false },
            ariaLabel: `Exercise code, ${file}`,
          }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" onClick={run}
          className={`rounded-lg px-5 py-2.5 font-display font-semibold text-ink transition hover:scale-105 ${tc.bar}`}>
          ▶ Run & check
        </button>
        <span role="status" className="font-display font-semibold">
          {passedNow ? '✓ all checks passed!'
            : results ? 'Not there yet. Fix what is marked ✗ and run it again.'
            : isPassed ? `✓ passed · ${STEP_XP} XP earned` : `Pass every check to earn ${STEP_XP} XP`}
        </span>
      </div>

      <ul className="mt-4 space-y-1">
        {ex.tests.map(t => (
          <li key={t.id} className={`font-mono text-xs ${results && !results[t.id] ? 'font-bold text-accent' : ''}`}>
            {!results ? '○' : results[t.id] ? '✓' : '✗'} {t.label}
          </li>
        ))}
      </ul>

      <TutorHint key={lessonKey} getWork={getWork} passed={!!passedNow} written={ex.hint} />

      {srcDoc && (
        // the frame always exists while running, since the checks happen inside it
        <iframe ref={frameRef} title="Exercise preview" sandbox="allow-scripts" srcDoc={srcDoc}
          className={hasPreview ? 'mt-4 h-64 w-full rounded-lg border border-line bg-white' : 'h-0 w-full'} />
      )}
      {logs.length > 0 && (
        <div className="slim-scroll mt-4 max-h-48 overflow-y-auto rounded-lg border border-line bg-panel p-3 font-mono text-xs">
          <p className="mb-1">console output</p>
          {logs.map((l, i) => (
            <p key={i} className={`break-words ${l.level === 'error' ? 'text-accent' : ''}`}>› {l.text}</p>
          ))}
        </div>
      )}
    </div>
  )
}
