// Runs the learner's code in two separate frames. The preview only shows the
// page. The checker runs the same code with the tests, which click buttons and empty lists,
// so none of that ends up in the learner's preview or console.
import { useCallback, useEffect, useRef, useState } from 'react'
import { buildSrcDoc } from './sandbox.js'
import { diagnose } from './diagnose.js'
import { guardCode } from './loopGuard.js'

const TYPING_PAUSE = 700
export const CHECKER_WIDTH = 1024

// Set while a run is in progress. If it is still there when an item opens, the last run
// never finished (it froze the tab), so the saved code must not start again by itself.
// The name must not start with "playground-": account sync copies those keys, and this
// one is only about this browser.
const runningKey = (id) => `running-playground-${id}`

export function useSandbox({ item, files, tests, enabled }) {
  const [docs, setDocs] = useState(null) // { preview, checker }
  const [results, setResults] = useState({})
  const [logs, setLogs] = useState([])
  const [tree, setTree] = useState('')
  const [problems, setProblems] = useState([])
  const [checking, setChecking] = useState(false)
  const [checkerWidth, setCheckerWidth] = useState(CHECKER_WIDTH)
  const [paused, setPaused] = useState(() => localStorage.getItem(runningKey(item.id)) !== null)
  const previewRef = useRef(null)
  const checkerRef = useRef(null)
  const runId = useRef(0)
  const waiting = useRef(new Set())

  const endRun = useCallback(() => {
    waiting.current.clear()
    localStorage.removeItem(runningKey(item.id))
  }, [item.id])

  // leaving normally is not a freeze
  useEffect(() => {
    const leave = () => { if (waiting.current.size) endRun() }
    window.addEventListener('pagehide', leave)
    return () => { window.removeEventListener('pagehide', leave); leave() }
  }, [endRun])

  const run = useCallback(() => {
    const id = String(++runId.current)
    setPaused(false)
    setLogs([])
    setChecking(true)
    setCheckerWidth(CHECKER_WIDTH)
    setProblems(diagnose(files, item.mode))
    waiting.current = new Set(['preview', 'checker'])
    localStorage.setItem(runningKey(item.id), '1')
    const doc = (list) => buildSrcDoc({ files, tests: list, runId: id, mode: item.mode, live: true })
    setDocs({ preview: doc([]), checker: doc(tests) })
  }, [files, tests, item.id, item.mode])

  useEffect(() => {
    if (!enabled || paused) return
    const t = setTimeout(run, TYPING_PAUSE)
    return () => clearTimeout(t)
  }, [enabled, paused, run])

  useEffect(() => {
    const onMessage = (e) => {
      const d = e.data
      if (!d?.__sandbox || d.runId !== String(runId.current)) return
      const from = e.source === previewRef.current?.contentWindow ? 'preview'
        : e.source === checkerRef.current?.contentWindow ? 'checker' : null
      if (!from) return
      if (d.type === 'tests') {
        waiting.current.delete(from)
        if (!waiting.current.size) endRun()
        if (from === 'checker') {
          setResults(Object.fromEntries(d.results.map(r => [r.id, r])))
          setChecking(false)
        }
      }
      if (from === 'checker' && d.type === 'width') setCheckerWidth(d.width)
      if (from === 'preview' && d.type === 'tree') setTree(d.html)
      if (from === 'preview' && d.type === 'console') setLogs(l => [...l.slice(-199), d])
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [endRun])

  // runs a line typed into the console, inside the preview
  const evaluate = (code) => {
    setLogs(l => [...l.slice(-199), { level: 'input', text: code }])
    previewRef.current?.contentWindow?.postMessage({ __evaluate: guardCode(code, { file: 'the console,' }) }, '*')
  }

  const forget = () => { setResults({}); setLogs([]) }

  return { docs, results, setResults, logs, clearLogs: () => setLogs([]), tree, problems, checking, checkerWidth, paused, previewRef, checkerRef, run, evaluate, forget }
}
