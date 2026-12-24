import { useState, useRef, useEffect } from 'react'
import { runCommand, fileStates } from '../playground/gitEngine.js'

// Simulated terminal (center pane) — command history, ↑/↓ recall.
export function Terminal({ repo, onRepo }) {
  const [history, setHistory] = useState([{ out: 'Git practice terminal — type "help" for commands.\nStart with the mission steps on the left.' }])
  const [input, setInput] = useState('')
  const [cmdHistory, setCmdHistory] = useState([])
  const [histIdx, setHistIdx] = useState(-1)
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }) }, [history])

  const submit = (e) => {
    e.preventDefault()
    const line = input.trim()
    if (!line) return
    const { repo: next, output } = runCommand(repo, line)
    if (output[0] === '__CLEAR__') setHistory([])
    else setHistory(h => [...h.slice(-80), { cmd: line, out: output.join('\n') }])
    onRepo(next)
    setCmdHistory(c => [...c, line])
    setHistIdx(-1)
    setInput('')
  }

  const onKey = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const idx = histIdx < 0 ? cmdHistory.length - 1 : Math.max(0, histIdx - 1)
      if (cmdHistory[idx] !== undefined) { setHistIdx(idx); setInput(cmdHistory[idx]) }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const idx = histIdx + 1
      if (idx >= cmdHistory.length) { setHistIdx(-1); setInput('') }
      else { setHistIdx(idx); setInput(cmdHistory[idx]) }
    }
  }

  return (
    <div className="flex h-full flex-col bg-code" onClick={() => inputRef.current?.focus()}>
      <div className="border-b border-[#3a2f27] bg-code2 px-3 py-1.5 font-mono text-[11px] text-[#8a7d6b]">
        🖥 ~/practice-repo — simulated shell
      </div>
      <div className="slim-scroll min-h-0 flex-1 overflow-y-auto p-3 font-mono text-[12.5px] leading-relaxed">
        {history.map((h, i) => (
          <div key={i} className="mb-1.5">
            {h.cmd && <p className="text-accent2">$ {h.cmd}</p>}
            {h.out && <pre className="whitespace-pre-wrap text-[#d6cebd]">{h.out}</pre>}
          </div>
        ))}
        <form onSubmit={submit} className="flex items-center gap-2">
          <span className="text-accent2">$</span>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
            className="min-w-0 flex-1 bg-transparent font-mono text-[12.5px] text-[#ddd5c5] outline-none"
            placeholder='try: git init'
            autoFocus
            spellCheck={false}
          />
        </form>
        <div ref={endRef} />
      </div>
    </div>
  )
}

// Live repo state (right pane) — the "what did that command actually do?" X-ray.
export function RepoStateViz({ repo }) {
  const { untracked, modified, conflicts } = fileStates(repo)
  return (
    <div className="slim-scroll h-full overflow-y-auto p-3 font-mono text-[11.5px]">
      <p className="text-[10px] uppercase tracking-widest text-fog">repository x-ray</p>

      {!repo.initialized ? (
        <p className="mt-3 text-fog">No repository yet — <span className="text-git">git init</span> creates the .git time machine.</p>
      ) : (
        <>
          <div className="mt-3 rounded-lg border border-git/30 bg-git/5 p-2">
            <p className="text-[10px] uppercase tracking-widest text-git">HEAD → branch</p>
            <p className="mt-1 text-paper">{repo.head}</p>
          </div>

          <div className="mt-2 rounded-lg border border-css/30 bg-css/5 p-2">
            <p className="text-[10px] uppercase tracking-widest text-css">working directory</p>
            {Object.keys(repo.files).length === 0 && <p className="mt-1 text-fog/60">no files — create one: echo "hi" &gt; notes.txt</p>}
            {Object.keys(repo.files).map(f => (
              <p key={f} className="mt-1 text-paper/85">
                📄 {f}{' '}
                {conflicts.includes(f) && <span className="text-html">· conflict</span>}
                {untracked.includes(f) && <span className="text-fog">· untracked</span>}
                {modified.includes(f) && <span className="text-js">· modified</span>}
                {repo.staged.includes(f) && <span className="text-react"> · staged ✓</span>}
              </p>
            ))}
          </div>

          <div className="mt-2 rounded-lg border border-js/30 bg-js/5 p-2">
            <p className="text-[10px] uppercase tracking-widest text-js">staging area</p>
            {repo.staged.length === 0
              ? <p className="mt-1 text-fog/60">empty — git add moves files here</p>
              : repo.staged.map(f => <p key={f} className="mt-1 text-paper/85">🟨 {f}</p>)}
          </div>

          <div className="mt-2 rounded-lg border border-threejs/30 bg-threejs/5 p-2">
            <p className="text-[10px] uppercase tracking-widest text-threejs">remote (origin)</p>
            {!repo.remote
              ? <p className="mt-1 text-fog/60">not connected — git remote add origin &lt;url&gt;</p>
              : <>
                  <p className="mt-1 break-all text-paper/85">☁ {repo.remote}</p>
                  {Object.entries(repo.pushed).map(([b, n]) => (
                    <p key={b} className="mt-0.5 text-fog">↑ {b}: {n} commit{n === 1 ? '' : 's'} pushed</p>
                  ))}
                  {Object.keys(repo.pushed).length === 0 && <p className="mt-0.5 text-fog/60">nothing pushed yet</p>}
                </>}
          </div>

          <div className="mt-2 rounded-lg border border-react/30 bg-react/5 p-2">
            <p className="text-[10px] uppercase tracking-widest text-react">branches & commits</p>
            {Object.entries(repo.branches).map(([name, commits]) => (
              <div key={name} className="mt-1.5">
                <p className={name === repo.head ? 'text-react' : 'text-paper/70'}>
                  {name === repo.head ? '★' : '○'} {name} <span className="text-fog">({commits.length} commit{commits.length === 1 ? '' : 's'})</span>
                </p>
                <div className="ml-3 border-l border-line pl-2">
                  {[...commits].reverse().slice(0, 4).map(c => (
                    <p key={c.hash} className="text-fog">● <span className="text-js">{c.hash}</span> {c.msg}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
