import { useState, useEffect, useRef, useCallback } from 'react'
import Editor from '@monaco-editor/react'
import { missions, stepKey } from '../playground/missions.js'
import { STEP_XP, loadProgress, recordSteps } from '../lib/progress.js'
import { buildSrcDoc } from '../playground/sandbox.js'
import { initialRepo, upgradeRepo } from '../playground/gitEngine.js'
import DomTreeViz from '../components/DomTreeViz.jsx'
import EventLoopViz from '../components/EventLoopViz.jsx'
import TutorHint from '../components/TutorHint.jsx'
import { useAccount } from '../lib/account.js'
import { Terminal, RepoStateViz } from '../components/GitTerminal.jsx'

const LANGS = { html: 'html', css: 'css', js: 'javascript', jsx: 'javascript' }
const langOf = (name) => LANGS[name.split('.').pop()] ?? 'plaintext'

const storeKey = (id) => `playground-${id}`
function loadMissionState(mission) {
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey(mission.id)))
    if (saved?.files || saved?.repo) return { ...saved, repo: upgradeRepo(saved.repo ?? initialRepo()) }
  } catch { /* fresh start */ }
  return { files: { ...mission.files }, step: 0, repo: initialRepo() }
}

// Set while a run is in progress. If it is still there when a mission opens, the
// last run never finished (it froze the tab), so the saved code must not start
// again by itself. The name must not start with "playground-": account sync
// copies those keys, and this one is only about this browser.
const runningKey = (id) => `running-playground-${id}`
const lastRunFroze = (id) => localStorage.getItem(runningKey(id)) !== null

export default function PlaygroundPage() {
  const [mission, setMission] = useState(missions[0])
  const [state, setState] = useState(() => loadMissionState(missions[0]))
  const [activeFile, setActiveFile] = useState(Object.keys(missions[0].files)[0])
  const [results, setResults] = useState({})
  const [logs, setLogs] = useState([])
  const [srcDoc, setSrcDoc] = useState('')
  const [vizTab, setVizTab] = useState('console')
  const [celebrate, setCelebrate] = useState(false)
  const [paused, setPaused] = useState(() => lastRunFroze(missions[0].id))
  const [paidSteps, setPaidSteps] = useState(() => loadProgress().steps)
  const runIdRef = useRef(0)
  const runningRef = useRef(null)   // mission id of the run in progress

  // pane widths (%) — draggable on lg+
  const [widths, setWidths] = useState({ left: 25, center: 45 })
  const containerRef = useRef(null)
  const dragRef = useRef(null)

  const step = mission.steps[state.step]
  const files = state.files
  const isTerminal = mission.type === 'terminal'

  const { user } = useAccount()

  // savedAt lets account sync tell which device has the newer copy
  const persist = useCallback((change) => {
    const next = { ...change, savedAt: Date.now() }
    setState(next)
    localStorage.setItem(storeKey(mission.id), JSON.stringify(next))
    window.dispatchEvent(new Event('draft-change'))
  }, [mission.id])

  const endRun = useCallback(() => {
    if (runningRef.current) localStorage.removeItem(runningKey(runningRef.current))
    runningRef.current = null
  }, [])

  // leaving normally is not a freeze
  useEffect(() => {
    window.addEventListener('pagehide', endRun)
    return () => { window.removeEventListener('pagehide', endRun); endRun() }
  }, [endRun])

  const switchMission = (m) => {
    endRun()
    setMission(m)
    setPaused(lastRunFroze(m.id))
    const s = loadMissionState(m)
    setState(s)
    setActiveFile(Object.keys(m.files)[0])
    setResults({}); setLogs([]); setSrcDoc(''); setVizTab('console')
  }

  // a newer copy of this mission arrived from the learner's account
  useEffect(() => {
    const onSynced = () => { setState(loadMissionState(mission)); setResults({}) }
    window.addEventListener('drafts-synced', onSynced)
    return () => window.removeEventListener('drafts-synced', onSynced)
  }, [mission])

  const run = useCallback(() => {
    const runId = ++runIdRef.current
    setPaused(false)
    setLogs([])
    setResults({})
    runningRef.current = mission.id
    localStorage.setItem(runningKey(mission.id), '1')
    setSrcDoc(buildSrcDoc({ files, tests: step.tests, runId: String(runId), mode: mission.mode }))
  }, [files, step, mission.id, mission.mode])

  // sandbox messages (code missions)
  useEffect(() => {
    const onMsg = (e) => {
      const d = e.data
      if (!d?.__sandbox || d.runId !== String(runIdRef.current)) return
      if (d.type === 'console') setLogs(l => [...l.slice(-60), { level: d.level, text: d.text }])
      if (d.type === 'tests') {
        endRun()
        const map = Object.fromEntries(d.results.map(r => [r.id, r]))
        setResults(map)
        if (step.tests.every(t => map[t.id]?.pass)) {
          setCelebrate(true)
          setTimeout(() => setCelebrate(false), 1800)
        }
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [step, endRun])

  // real-time preview: re-run ~1s after the learner stops typing
  useEffect(() => {
    if (isTerminal || paused) return
    const t = setTimeout(run, 900)
    return () => clearTimeout(t)
  }, [files, isTerminal, paused, run])

  // terminal missions: check repo state after every command
  const onRepo = (repo) => {
    persist({ ...state, repo })
    const map = Object.fromEntries(step.tests.map(t => [t.id, { pass: !!t.check(repo) }]))
    setResults(map)
    if (step.tests.every(t => map[t.id].pass)) {
      setCelebrate(true)
      setTimeout(() => setCelebrate(false), 1500)
    }
  }
  // re-evaluate checks when arriving at a terminal step (state may already pass)
  useEffect(() => {
    if (!isTerminal) return
    const map = Object.fromEntries(step.tests.map(t => [t.id, { pass: !!t.check(state.repo) }]))
    setResults(map)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.step, mission.id])

  const allPass = step.tests.length > 0 && step.tests.every(t => results[t.id]?.pass)
  const isLastStep = state.step === mission.steps.length - 1

  // Pay each checked step once. Earlier steps are included because they only
  // unlock by passing, so work saved before steps paid XP is credited too.
  useEffect(() => {
    const passed = mission.steps.slice(0, allPass ? state.step + 1 : state.step)
    setPaidSteps(recordSteps(passed.map(s => stepKey(mission, s))).steps)
  }, [mission, state.step, allPass])

  const nextStep = () => {
    if (!allPass || isLastStep) return
    persist({ ...state, step: state.step + 1 })
    setResults({})
  }

  const insertSnippet = () => {
    if (!step.snippet) return
    const { file, code, replace, replaces } = step.snippet
    const current = files[file]
    let nextContent
    if (replace) nextContent = code
    else if (current.includes(code.trim())) nextContent = current   // already inserted
    else if (replaces?.test(current)) nextContent = current.replace(replaces, () => code.trim())
    else nextContent = current + (current.endsWith('\n') ? '' : '\n') + code
    const next = { ...state, files: { ...files, [file]: nextContent } }
    persist(next)
    setActiveFile(file)
  }

  const onEdit = (value) => {
    persist({ ...state, files: { ...files, [activeFile]: value ?? '' } })
  }

  const getWork = () => ({
    task: `${step.title}\n${step.text}`,
    files: Object.entries(files).map(([name, code]) => ({ name, code })),
    checks: step.tests.map(t => ({ label: t.label, pass: results[t.id]?.pass })),
    logs: logs.slice(-10).map(l => l.text),
  })

  const resetMission = () => {
    localStorage.removeItem(runningKey(mission.id))
    // saved rather than removed, so the reset reaches the learner's other devices
    persist({ files: { ...mission.files }, step: 0, repo: initialRepo() })
    switchMission(mission)
  }

  // drag handles
  const startDrag = (which) => (e) => { dragRef.current = which; e.preventDefault() }
  useEffect(() => {
    const move = (e) => {
      if (!dragRef.current || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const pct = ((e.clientX - rect.left) / rect.width) * 100
      setWidths(w => dragRef.current === 'left'
        ? { ...w, left: Math.min(40, Math.max(15, pct)) }
        : { ...w, center: Math.min(65, Math.max(25, pct - w.left)) })
    }
    const up = () => { dragRef.current = null }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
  }, [])

  return (
    <div className="mx-auto max-w-[1700px] px-4 py-6">
      {/* mission switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {missions.map(m => (
            <button key={m.id} onClick={() => switchMission(m)}
              className={`rounded-lg border px-3 py-2 font-mono text-xs transition ${m.id === mission.id ? 'border-js/50 bg-js/10 text-js' : 'border-line bg-panel text-fog hover:bg-panel2'}`}>
              {m.title}
            </button>
          ))}
        </div>
        <button onClick={resetMission} className="rounded-lg border border-line px-3 py-2 font-mono text-xs text-fog transition hover:bg-panel2">
          ↺ reset mission
        </button>
      </div>

      <div ref={containerRef} className="mt-4 flex flex-col gap-3 lg:h-[calc(100vh-11rem)] lg:flex-row lg:gap-0">
        {/* ── LEFT: mission & micro-steps ── */}
        <section style={{ flexBasis: `${widths.left}%` }} className="slim-scroll min-h-64 shrink-0 grow-0 overflow-y-auto rounded-xl border border-line bg-panel lg:rounded-r-none">
          <div className="border-b border-line p-4">
            <h1 className="font-display text-lg font-bold">{mission.heading}</h1>
            <p className="mt-1 text-xs text-fog">{mission.blurb}</p>
          </div>
          <ol className="p-3">
            {mission.steps.map((s, i) => {
              const done = i < state.step
              const active = i === state.step
              const locked = i > state.step
              return (
                <li key={i} className={`mb-2 rounded-lg border p-3 ${active ? 'border-js/40 bg-js/5' : 'border-line'} ${locked ? 'opacity-45' : ''}`}>
                  <p className="font-mono text-[11px] text-fog">
                    {done ? '✓' : locked ? '🔒' : '▶'} step {i + 1}/{mission.steps.length} · {paidSteps[stepKey(mission, s)] ? `${STEP_XP} XP earned` : `+${STEP_XP} XP`}
                  </p>
                  <p className={`mt-1 font-display text-sm font-bold ${active ? 'text-js' : ''}`}>{s.title}</p>
                  {active && (
                    <>
                      <p className="mt-2 text-[13px] leading-relaxed text-paper/90">{s.text}</p>
                      {s.snippet && !isTerminal && (
                        <button onClick={insertSnippet}
                          className="mt-3 w-full rounded-lg border border-js/30 bg-ink/40 p-2 text-left font-mono text-[11px] text-paper/80 transition hover:border-js/60 hover:bg-ink/70"
                          title="Click to put this in the editor">
                          <span className="text-js">+ click to {s.snippet.replace ? 'replace the code in' : 'insert into'} {s.snippet.file}</span>
                          <pre className="code-scroll mt-1 overflow-x-auto whitespace-pre text-[10px] leading-relaxed opacity-80">{s.snippet.code.trim()}</pre>
                        </button>
                      )}
                      {s.cmd && isTerminal && (
                        <div className="mt-3 rounded-lg border border-git/30 bg-ink/40 p-2 font-mono text-[11px]">
                          <span className="text-git">commands you'll need:</span>
                          <pre className="code-scroll mt-1 overflow-x-auto whitespace-pre text-[11px] leading-relaxed text-paper/80">{s.cmd}</pre>
                        </div>
                      )}
                      <div className="mt-3 space-y-1">
                        {s.tests.map(t => {
                          const r = results[t.id]
                          return (
                            <p key={t.id} className={`font-mono text-[11px] ${r ? (r.pass ? 'text-react' : 'text-html') : 'text-fog'}`}>
                              {r ? (r.pass ? '✓' : '✗') : '○'} {t.label}
                            </p>
                          )
                        })}
                      </div>
                      {!isTerminal && <TutorHint key={stepKey(mission, s)} getWork={getWork} passed={allPass} written={s.hint} offerWritten />}
                    </>
                  )}
                </li>
              )
            })}
          </ol>
          <div className="sticky bottom-0 border-t border-line bg-panel p-3">
            {allPass && !isLastStep && (
              <button onClick={nextStep} className="w-full rounded-lg bg-react px-4 py-2.5 font-display text-sm font-bold text-ink transition hover:scale-[1.02]">
                ✓ passed — next step →
              </button>
            )}
            {allPass && isLastStep && (
              <p className="rounded-lg border border-react/40 bg-react/10 p-3 text-center font-display text-sm font-bold text-react">
                🏆 Mission complete!
              </p>
            )}
            {!allPass && !isTerminal && (
              <button onClick={run} className="w-full rounded-lg bg-js px-4 py-2.5 font-display text-sm font-bold text-ink transition hover:scale-[1.02]">
                ▶ Run & check
              </button>
            )}
            {!allPass && isTerminal && (
              <p className="text-center font-mono text-[11px] text-fog">checks run after every command ⌨️</p>
            )}
          </div>
        </section>

        <div onPointerDown={startDrag('left')} className="hidden w-1.5 cursor-col-resize bg-line/50 transition hover:bg-js/50 lg:block" />

        {/* ── CENTER: editor or terminal ── */}
        <section style={{ flexBasis: `${widths.center}%` }} className="flex min-h-80 shrink-0 grow-0 flex-col overflow-hidden rounded-xl border border-[#3a2f27] bg-code lg:rounded-none lg:border-x-0">
          {isTerminal ? (
            <Terminal repo={state.repo} onRepo={onRepo} />
          ) : (
            <>
              <div className="flex border-b border-[#3a2f27] bg-code2">
                {Object.keys(files).map(name => (
                  <button key={name} onClick={() => setActiveFile(name)}
                    className={`border-r border-[#3a2f27] px-4 py-2 font-mono text-xs transition ${name === activeFile ? 'bg-code text-[#ddd5c5]' : 'text-[#8a7d6b] hover:text-[#ddd5c5]'}`}>
                    📄 {name}
                  </button>
                ))}
              </div>
              <div className="min-h-0 flex-1">
                <Editor
                  height="100%"
                  path={`${mission.id}/${activeFile}`}
                  language={langOf(activeFile ?? '')}
                  value={files[activeFile] ?? ''}
                  onChange={onEdit}
                  theme="vs-dark"
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    fontFamily: 'JetBrains Mono, monospace',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    padding: { top: 12 },
                  }}
                />
              </div>
            </>
          )}
        </section>

        <div onPointerDown={startDrag('center')} className="hidden w-1.5 cursor-col-resize bg-line/50 transition hover:bg-js/50 lg:block" />

        {/* ── RIGHT: sandbox + visualizers, or repo x-ray ── */}
        <section style={{ flexBasis: `${100 - widths.left - widths.center}%` }} className="relative flex min-h-96 min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-line bg-panel lg:rounded-l-none">
          {celebrate && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-ink/60">
              <p className="floaty font-display text-2xl font-bold text-react drop-shadow-lg">✓ all checks passed!</p>
            </div>
          )}
          {isTerminal ? (
            <RepoStateViz repo={state.repo} />
          ) : (
            <>
              <div className="min-h-0 flex-[3] bg-white">
                {srcDoc
                  ? <iframe title="sandbox" sandbox="allow-scripts allow-forms" srcDoc={srcDoc} className="h-full w-full" />
                  : <div className="flex h-full items-center justify-center bg-panel2 p-6 text-center font-mono text-xs text-fog">
                      {paused
                        ? 'preview paused: the last run never finished, probably because of a loop that never ends. Fix your code, then press Run & check.'
                        : 'live preview loads as you type…'}
                    </div>}
              </div>
              <div className="flex border-y border-line bg-panel2">
                {['console', 'dom tree', 'event loop'].map(tab => (
                  <button key={tab} onClick={() => setVizTab(tab)}
                    className={`px-3 py-1.5 font-mono text-[11px] transition ${vizTab === tab ? 'bg-panel text-js' : 'text-fog hover:text-paper'}`}>
                    {tab}
                  </button>
                ))}
              </div>
              <div className="min-h-0 flex-[2] overflow-hidden bg-ink/40">
                {vizTab === 'console' ? (
                  <div className="slim-scroll h-full overflow-y-auto p-3 font-mono text-[12px]">
                    <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-fog">console output</p>
                    {logs.length === 0 && <p className="text-fog/50">// console.log output lands here</p>}
                    {logs.map((l, i) => (
                      <p key={i} className={l.level === 'error' ? 'text-html' : l.level === 'warn' ? 'text-js' : 'text-paper/85'}>
                        <span className="text-fog">›</span> {l.text}
                      </p>
                    ))}
                  </div>
                ) : vizTab === 'dom tree' ? (
                  <DomTreeViz html={files['index.html']} />
                ) : (
                  <EventLoopViz />
                )}
              </div>
            </>
          )}
        </section>
      </div>

      <p className="mt-3 text-center font-mono text-[11px] text-fog">
        phase 1 of 3 · sandbox mode — no installs needed · your work autosaves {user ? 'to your account' : 'in this browser'} · drag the dividers to resize
        {(mission.mode === 'tailwind' || mission.mode === 'react' || mission.mode === 'module') && ' · this mission loads libraries from a CDN (internet required)'}
      </p>
    </div>
  )
}
