import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { stepKey } from '../playground/missions.js'
import { LEVELS, PROJECT_KINDS, findItem, kindOfMode, newProjectId, nextItem } from '../playground/catalog.js'
import { deleteProject, freshState, loadState, saveState } from '../playground/saves.js'
import { buildSrcDoc } from '../playground/sandbox.js'
import { downloadPage, downloadReact } from '../playground/download.js'
import { useSandbox } from '../playground/useSandbox.js'
import { courseMap } from '../data/outline.js'
import { STEP_XP, loadProgress, recordSteps } from '../lib/progress.js'
import { usePageTitle } from '../lib/usePage.js'
import { countOnce } from '../lib/usage.js'
import { useAccount } from '../lib/account.js'
import DomTreeViz from '../components/DomTreeViz.jsx'
import EventLoopViz from '../components/EventLoopViz.jsx'
import { Terminal, RepoStateViz } from '../components/GitTerminal.jsx'
import Checks from '../components/playground/Checks.jsx'
import CodeEditor from '../components/playground/CodeEditor.jsx'
import Console from '../components/playground/Console.jsx'
import Preview from '../components/playground/Preview.jsx'
import StepHelp from '../components/playground/StepHelp.jsx'
import WithCode from '../components/playground/WithCode.jsx'
import { button, mainButton } from '../components/playground/styles.js'

const NO_TESTS = []
const NEW_FILE = /^[A-Za-z](\w|-)*\.(jsx|js|css)$/

const tabClass = (on) => `px-3 py-2 font-mono text-xs transition ${on ? 'bg-panel font-bold text-js' : 'hover:bg-panel'}`

// A divider between two panes, for the mouse and the arrow keys.
function Divider({ label, value, onDrag, onStep }) {
  return (
    <div role="separator" aria-orientation="vertical" aria-label={label} aria-valuenow={Math.round(value)} tabIndex={0}
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId) }}
      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) onDrag(e.clientX) }}
      onKeyDown={(e) => { const step = { ArrowLeft: -3, ArrowRight: 3 }[e.key]; if (step) { e.preventDefault(); onStep(step) } }}
      className="hidden w-2 shrink-0 cursor-col-resize bg-line/50 transition hover:bg-js/50 focus-visible:bg-js lg:block" />
  )
}

export default function PlaygroundWorkspace() {
  const { itemId } = useParams()
  const item = useMemo(() => findItem(itemId), [itemId])
  if (!item) return <Navigate to="/playground" replace />
  return <Workspace key={item.id} item={item} />
}

function Workspace({ item }) {
  const navigate = useNavigate()
  const { user } = useAccount()
  const [state, setState] = useState(() => loadState(item))
  const [undo, setUndo] = useState(null)      // the state before a big replacement
  const [asked, setAsked] = useState(false)   // pressed "Check my code" on this step
  const [progress, setProgress] = useState(loadProgress)
  const [activeFile, setActiveFile] = useState(() => item.steps[state.step]?.tests && Object.keys(item.steps[state.step].solution ?? {}).at(-1) || Object.keys(state.files)[0])
  const [jumpTo, setJumpTo] = useState(null)
  const [pane, setPane] = useState('task')    // which pane a phone shows
  const [infoTab, setInfoTab] = useState('console')
  const [adding, setAdding] = useState(false)
  const [widths, setWidths] = useState({ left: 27, center: 40 })
  const [downloaded, setDownloaded] = useState(false)
  const panesRef = useRef(null)
  const editorRef = useRef(null)
  const track = courseMap[item.track]
  usePageTitle(item.kind === 'project' ? state.name || item.heading : item.title)

  const isTerminal = item.type === 'terminal'
  const isProject = item.kind === 'project'
  const step = item.steps[state.step]
  const { files } = state
  const tests = step?.tests ?? NO_TESTS

  const box = useSandbox({ item, files, tests: isTerminal ? NO_TESTS : tests, enabled: !isTerminal })
  const { setResults } = box

  const persist = useCallback((next) => { setState(next); saveState(item.id, next) }, [item.id])

  // a newer copy arrived from the learner's account
  useEffect(() => {
    const onSynced = () => { setState(loadState(item)); setResults({}); setProgress(loadProgress()) }
    window.addEventListener('drafts-synced', onSynced)
    return () => window.removeEventListener('drafts-synced', onSynced)
  }, [item, setResults])

  // ── terminal missions: the checks look at the repository after every command ──
  const repoResults = useMemo(
    () => (isTerminal && step ? Object.fromEntries(step.tests.map(t => [t.id, { pass: !!t.check(state.repo) }])) : null),
    [isTerminal, step, state.repo])
  const results = repoResults ?? box.results
  const onRepo = (repo) => persist({ ...state, repo })

  // something that happens in the repository when a step opens, such as a teammate's push
  useEffect(() => {
    if (!step?.event || state.events?.[stepKey(item, step)]) return
    persist({ ...state, repo: step.event(state.repo), events: { ...state.events, [stepKey(item, step)]: true } })
  }, [item, step, state, persist])

  // ── progress ──
  const allPass = tests.length > 0 && tests.every(t => results[t.id]?.pass)
  const isLast = state.step === item.steps.length - 1
  const finished = allPass && isLast
  const helped = !!step && !!state.helped[stepKey(item, step)]

  // Pay each checked step once. Earlier steps are included because they only
  // unlock by passing, so work saved before steps paid XP is credited too.
  useEffect(() => {
    if (!item.steps.length) return
    const passed = item.steps.slice(0, allPass ? state.step + 1 : state.step)
    setProgress(recordSteps(passed.map(s => stepKey(item, s))))
  }, [item, state.step, allPass])

  // Which step people stop at. Only the step on screen counts, so work that
  // arrives from the learner's account isn't counted again on a new device.
  const countKey = step && stepKey(item, step)
  useEffect(() => { if (countKey) countOnce('step_opened', countKey) }, [countKey])
  useEffect(() => { if (countKey && allPass) countOnce('step_passed', countKey) }, [allPass, countKey])

  const goToStep = (next) => {
    persist({ ...state, step: next })
    setResults({})
    setAsked(false)
    setUndo(null)
    setPane('task')
    const wanted = Object.keys(item.steps[next].solution ?? {}).at(-1) ?? item.steps[next].snippet?.file
    if (wanted in files) setActiveFile(wanted)
  }

  const check = () => { setAsked(true); setPane(p => (p === 'code' ? 'task' : p)); box.run() }

  const replace = (next, note) => {
    setUndo({ state, note })
    persist(next)
    if (!(activeFile in next.files)) setActiveFile(Object.keys(next.files)[0])
  }
  const startOver = () => { replace(freshState(item), 'Started over.'); setResults({}); setAsked(false) }
  const undoReplace = () => { persist(undo.state); setUndo(null) }

  const insertStart = () => {
    const { file, code, replace: whole, replaces } = step.snippet
    const now = files[file] ?? ''
    const next = whole ? code
      : now.includes(code.trim()) ? now
      : replaces?.test(now) ? now.replace(replaces, () => code.trim())
      : now + (now === '' || now.endsWith('\n') ? '' : '\n') + code
    replace({ ...state, files: { ...files, [file]: next } }, `Added to ${file}.`)
    setActiveFile(file)
    setPane('code')
  }
  const revealSolution = () => {
    if (!progress.steps[stepKey(item, step)]) persist({ ...state, helped: { ...state.helped, [stepKey(item, step)]: true } })
  }
  const insertSolution = () => {
    replace({ ...state, files: { ...files, ...step.solution } }, 'Replaced your code with the solution.')
    setPane('code')
  }

  const jump = (place) => {
    if (!(place.file in files)) return
    setActiveFile(place.file)
    setJumpTo({ line: place.line })
    setPane('code')
  }

  const keepBuilding = () => {
    const id = newProjectId(kindOfMode(item.mode))
    saveState(id, { files, step: 0, name: `${item.title} (my version)` })
    navigate(`/playground/${id}`)
  }

  const download = () => {
    const name = state.name || item.title || 'my-project'
    if (item.mode !== 'react') return downloadPage(files, item.mode, name)
    downloadReact(files, name)
    setDownloaded(true)
  }

  const addFile = (e) => {
    e.preventDefault()
    const name = new FormData(e.currentTarget).get('name').trim()
    if (!NEW_FILE.test(name) || name in files) return
    const component = name.replace(/\.\w+$/, '')
    persist({ ...state, files: { ...files, [name]: name.endsWith('.jsx') ? `export default function ${component}() {\n  return <p>${component}</p>;\n}\n` : '' } })
    setActiveFile(name)
    setAdding(false)
  }
  const removeFile = (name) => {
    const rest = Object.fromEntries(Object.entries(files).filter(([f]) => f !== name))
    replace({ ...state, files: rest }, `Removed ${name}.`)
  }

  const getWork = () => ({
    task: `${step.title}\n${step.text}`,
    files: Object.entries(files).map(([name, code]) => ({ name, code })),
    checks: tests.map(t => ({ label: t.label, pass: results[t.id]?.pass })),
    logs: box.logs.slice(-10).map(l => l.text),
  })

  // plain JavaScript tasks have nothing to look at, so the console gets the room
  const hasPage = (item.mode ?? 'plain') !== 'plain' || 'index.html' in files

  // What the finished step looks like, for tasks with something to see.
  const goal = useMemo(() => {
    if (!step?.solution || step.noGoal) return null
    if (!hasPage) return null
    return buildSrcDoc({ files: { ...item.files, ...step.solution }, tests: [], runId: 'goal', mode: item.mode, live: true })
  }, [item, step, hasPage])

  const next = finished || isProject ? nextItem(item, progress.steps) : null
  // the browser's own message about a mistake is left out when it is already explained
  const broken = box.problems.find(p => /\.jsx?$/.test(p.file))
  const logs = broken ? box.logs.filter(l => !/^(Uncaught SyntaxError|Syntax error)/.test(l.text)) : box.logs
  const errorCount = box.problems.length + logs.filter(l => l.level === 'error').length

  const widen = {
    left: (change) => setWidths(w => ({ ...w, left: Math.min(45, Math.max(15, change(w.left))) })),
    center: (change) => setWidths(w => ({ ...w, center: Math.min(65, Math.max(20, change(w.center))) })),
  }
  const percent = (x) => { const r = panesRef.current.getBoundingClientRect(); return ((x - r.left) / r.width) * 100 }

  const PANES = isTerminal ? [['task', 'Task'], ['code', 'Terminal'], ['result', 'Repository']] : [['task', isProject ? 'Ideas' : 'Task'], ['code', 'Code'], ['result', 'Preview']]
  const paneClass = (id) => (pane === id ? 'flex' : 'hidden lg:flex')

  return (
    <div className="mx-auto flex h-[calc(100dvh-3.5rem)] min-h-[32rem] max-w-[1700px] flex-col px-3 pb-3 pt-3 lg:h-[calc(100vh-4rem)] lg:px-4" style={{ '--left': `${widths.left}%`, '--center': `${widths.center}%` }}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
          <Link to="/playground" className="font-mono text-xs text-accent underline">← all tasks</Link>
          {isProject
            ? <input value={state.name ?? ''} onChange={e => persist({ ...state, name: e.target.value })} aria-label="Project name" placeholder="Name your project" maxLength={60}
                className="w-72 min-w-0 max-w-full rounded border border-transparent bg-transparent px-1 font-display text-lg font-bold hover:border-line focus:border-js" />
            : <h1 className="font-display text-lg font-bold">{item.heading}</h1>}
          <span className="font-mono text-xs">{track.name}{item.level ? ` · ${LEVELS[item.level]}` : ''}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isTerminal && <button type="button" onClick={download} className={button}>download</button>}
          <button type="button" onClick={startOver} className={button}>start over</button>
        </div>
      </div>

      {downloaded && (
        <p role="status" className="mt-2 flex items-center gap-3 rounded-lg border border-line bg-panel px-3 py-2 text-sm">
          <span>Your project is in a zip file. Unzip it, open a terminal in its folder, and run <code>npm install</code> and then <code>npm run dev</code>. You need Node.js for this.</span>
          <button type="button" onClick={() => setDownloaded(false)} className="font-bold text-accent underline">OK</button>
        </p>
      )}

      {undo && (
        <p role="status" className="mt-2 flex items-center gap-3 rounded-lg border border-js/40 bg-js/10 px-3 py-2 text-sm">
          {undo.note} <button type="button" onClick={undoReplace} className="font-bold text-accent underline">Undo</button>
        </p>
      )}

      {/* phones show one pane at a time */}
      <div role="group" aria-label="Show" className="mt-2 grid grid-cols-3 overflow-hidden rounded-lg border border-line bg-panel2 lg:hidden">
        {PANES.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={pane === id} onClick={() => setPane(id)} className={`${tabClass(pane === id)} min-h-11 text-sm`}>
            {label}{id === 'result' && errorCount > 0 ? ` (${errorCount})` : ''}
          </button>
        ))}
      </div>

      <div ref={panesRef} className="mt-3 min-h-0 flex-1 lg:flex">
        {/* ── the task ── */}
        <section aria-label={PANES[0][1]} className={`${paneClass('task')} h-full min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-panel lg:w-(--left) lg:shrink-0 lg:rounded-r-none`}>
          <div className="slim-scroll min-h-0 flex-1 overflow-y-auto p-4">
            {isProject ? (
              <>
                <h2 className="font-display text-lg font-bold">Build anything</h2>
                <p className="mt-2 text-sm leading-relaxed">No task and no checks here. If you want a push, pick one of these:</p>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
                  {PROJECT_KINDS[item.projectKind].ideas.map(i => <li key={i}>{i}</li>)}
                </ul>
                <button type="button" onClick={() => { deleteProject(item.id); navigate('/playground') }} className={`${button} mt-6`}>delete this project</button>
              </>
            ) : (
              <>
                {item.kind === 'mission' && <p className="mb-4 text-sm leading-relaxed">{item.blurb}</p>}
                <ol className="space-y-2">
                  {item.steps.map((s, i) => {
                    const paid = progress.steps[stepKey(item, s)]
                    if (i !== state.step) return (
                      <li key={i} className={`rounded-lg border border-line px-3 py-2 text-sm ${i > state.step ? 'opacity-75' : ''}`}>
                        {i < state.step
                          ? <button type="button" onClick={() => goToStep(i)} className="w-full text-left hover:text-accent"><span aria-hidden="true">✓ </span>{s.title}<span className="sr-only"> (done, open it again)</span></button>
                          : paid
                            ? <button type="button" onClick={() => goToStep(i)} className="w-full text-left hover:text-accent"><span aria-hidden="true">✓ </span>{s.title}</button>
                            : <><span aria-hidden="true">🔒 </span>{s.title}</>}
                      </li>
                    )
                    return (
                      <li key={i} aria-current="step" className={item.steps.length > 1 ? 'rounded-lg border border-js/40 bg-js/5 p-3' : ''}>
                        <p className="font-mono text-xs">
                          {item.steps.length > 1 && `step ${i + 1} of ${item.steps.length} · `}{paid ? `${STEP_XP} XP earned` : `+${STEP_XP} XP`}
                        </p>
                        <h2 className="mt-1 font-display text-lg font-bold">{s.title}</h2>
                        <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed"><WithCode>{s.text}</WithCode></p>
                        <Checks tests={s.tests} results={results} asked={asked && !isTerminal} broken={broken} />
                        <StepHelp key={stepKey(item, s)} step={s} files={files} passed={allPass} usedSolution={helped}
                          getWork={isTerminal ? null : getWork}
                          onInsert={insertStart} onReveal={revealSolution} onUse={isTerminal ? null : insertSolution} />
                        {item.lesson && (
                          <p className="mt-4 text-[13px]">Need the idea again? Read <Link to={`/learn/${item.lesson}`} className="text-accent underline">the lesson</Link>.</p>
                        )}
                      </li>
                    )
                  })}
                </ol>
              </>
            )}
          </div>

          {!isProject && (
            <div className="hidden border-t border-line p-3 lg:block">
              <StepBar {...{ isTerminal, allPass, finished, checking: box.checking, asked, helped, next, item }}
                onCheck={check} onNext={() => goToStep(state.step + 1)} onAgain={startOver} onKeep={keepBuilding} />
            </div>
          )}
        </section>

        <Divider label="Width of the task" value={widths.left} onDrag={x => widen.left(() => percent(x))} onStep={s => widen.left(v => v + s)} />

        {/* ── the code or the terminal ── */}
        <section aria-label={PANES[1][1]} className={`${paneClass('code')} h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#3a2f27] bg-code lg:w-(--center) lg:shrink-0 lg:rounded-none`}>
          {isTerminal ? <Terminal repo={state.repo} onRepo={onRepo} /> : (
            <>
              <div className="flex items-stretch border-b border-[#3a2f27] bg-code2 font-mono text-xs text-[#ddd5c5]">
                <div role="group" aria-label="Files" className="code-scroll flex min-w-0 flex-1 overflow-x-auto">
                  {Object.keys(files).map(name => (
                    <button key={name} type="button" aria-pressed={name === activeFile} onClick={() => { setActiveFile(name); setJumpTo(null) }}
                      className={`shrink-0 border-r border-[#3a2f27] px-3 py-2.5 ${name === activeFile ? 'bg-code font-bold text-white' : 'hover:text-white'}`}>
                      {name}{box.problems.some(p => p.file === name) && <span className="text-[#e8c37a]" title="has a mistake"> ●</span>}
                    </button>
                  ))}
                  {isProject && item.mode === 'react' && !adding && <button type="button" onClick={() => setAdding(true)} className="shrink-0 px-3 hover:text-white">+ file</button>}
                </div>
                {isProject && !(activeFile in item.files) && <button type="button" onClick={() => removeFile(activeFile)} className="shrink-0 px-3 hover:text-white">remove</button>}
                <button type="button" onClick={() => editorRef.current?.tidy()} className="hidden shrink-0 px-3 hover:text-white lg:block" title="Fix the spacing of this file">tidy up</button>
              </div>
              {adding && (
                <form onSubmit={addFile} className="flex items-center gap-2 border-b border-[#3a2f27] bg-code2 p-2 font-mono text-xs text-[#ddd5c5]">
                  <input name="name" autoFocus required pattern={NEW_FILE.source} title="A name such as Button.jsx, ending in .jsx, .js or .css" placeholder="Button.jsx" aria-label="Name of the new file"
                    className="min-w-0 flex-1 rounded bg-code px-2 py-1.5 outline-none" />
                  <button type="submit" className="px-2 hover:text-white">add</button>
                  <button type="button" onClick={() => setAdding(false)} className="px-2 hover:text-white">cancel</button>
                </form>
              )}
              <div className="min-h-0 flex-1">
                <CodeEditor id={item.id} file={activeFile} value={files[activeFile] ?? ''} problems={box.problems} jumpTo={jumpTo}
                  onChange={code => persist({ ...state, files: { ...files, [activeFile]: code } })}
                  onCheck={isProject ? box.run : check} onReady={api => { editorRef.current = api }} />
              </div>
            </>
          )}
        </section>

        <Divider label="Width of the code" value={widths.center} onDrag={x => widen.center(() => percent(x) - widths.left)} onStep={s => widen.center(v => v + s)} />

        {/* ── the result ── */}
        <section aria-label={PANES[2][1]} className={`${paneClass('result')} h-full min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-line bg-panel lg:rounded-l-none`}>
          {isTerminal ? <RepoStateViz repo={state.repo} onRepo={onRepo} /> : (
            <>
              <div className={hasPage ? 'min-h-0 flex-[3]' : 'h-0 overflow-hidden'}>
                <Preview doc={box.docs?.preview} goal={goal} frameRef={box.previewRef} onReload={box.run}
                  message={box.paused
                    ? 'Paused, because the last run never finished. There is probably a loop that never ends. Fix it, then run your code again.'
                    : 'Your page appears here as you type.'} />
              </div>
              <div role="group" aria-label="Tools" className="flex border-y border-line bg-panel2">
                {[['console', `console${errorCount ? ` (${errorCount})` : ''}`], ['tree', 'page tree'], ...(item.track === 'javascript' ? [['loop', 'event loop']] : [])].map(([id, label]) => (
                  <button key={id} type="button" aria-pressed={infoTab === id} onClick={() => setInfoTab(id)} className={tabClass(infoTab === id)}>{label}</button>
                ))}
              </div>
              <div className="min-h-0 flex-[2] overflow-hidden">
                {infoTab === 'console' && <Console logs={logs} problems={box.problems} onJump={jump} onEvaluate={box.evaluate} onClear={box.clearLogs} />}
                {infoTab === 'tree' && <DomTreeViz html={box.tree} />}
                {infoTab === 'loop' && <EventLoopViz />}
              </div>
            </>
          )}
        </section>
      </div>

      {/* on phones the main action stays in reach */}
      {!isProject && (
        <div className="pt-3 lg:hidden">
          <StepBar {...{ isTerminal, allPass, finished, checking: box.checking, asked, helped, next, item }}
            onCheck={check} onNext={() => goToStep(state.step + 1)} onAgain={startOver} onKeep={keepBuilding} />
        </div>
      )}

      <p className="mt-2 hidden text-center font-mono text-xs lg:block">
        saved {user ? 'to your account' : 'in this browser'} as you type{!isTerminal && ' · Ctrl or ⌘ + Enter runs your code'}
      </p>

      {/* The checks run here. It has to count as visible, or the browser slows its timers down. */}
      {!isTerminal && box.docs && (
        <div aria-hidden="true" inert className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-0">
          <iframe ref={box.checkerRef} title="Checks" tabIndex={-1} sandbox="allow-scripts allow-forms" srcDoc={box.docs.checker}
            style={{ width: box.checkerWidth, height: 768 }} />
        </div>
      )}
    </div>
  )
}

// The one next thing to do: check, go on, or pick what comes after.
function StepBar({ isTerminal, allPass, finished, checking, asked, helped, next, item, onCheck, onNext, onAgain, onKeep }) {
  if (finished) return (
    <div>
      <p role="status" className="font-display font-bold text-good">
        ✓ {item.kind === 'mission' ? 'Mission complete!' : 'Solved!'}
        {helped && <span className="font-body text-sm font-normal text-paper"> You had the solution open, so try it once more from memory.</span>}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {next && !helped && <Link to={`/playground/${next.id}`} className={mainButton}>Next: {next.title}</Link>}
        <button type="button" onClick={onAgain} className={helped ? mainButton : button}>do it again</button>
        {helped && next && <Link to={`/playground/${next.id}`} className={button}>next: {next.title}</Link>}
        {!isTerminal && <button type="button" onClick={onKeep} className={`${button} hidden lg:block`}>keep building on this</button>}
      </div>
    </div>
  )
  if (allPass) return (
    <>
      <p role="status" className="sr-only">All checks pass.</p>
      <button type="button" onClick={onNext} className={`${mainButton} w-full`}>✓ All checks pass. Next step →</button>
    </>
  )
  if (isTerminal) return <p className="text-center text-sm">Your work is checked after every command.</p>
  return (
    <>
      <p role="status" className="sr-only">{asked && !checking ? 'Not there yet. The list of checks says what is missing.' : ''}</p>
      <button type="button" onClick={onCheck} className={`${mainButton} w-full`}>{checking && asked ? 'Checking…' : '▶ Check my code'}</button>
    </>
  )
}
