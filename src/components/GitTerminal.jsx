import { useState, useRef, useEffect } from 'react'
import { closeEditor, fileStates, graphRows, headHash, history, openEditor, refNames, runCommand, subject } from '../playground/gitEngine.js'

const promptOf = (r) => `~${r.root === null ? '' : `/${r.root}${r.cwd ? `/${r.cwd.slice(0, -1)}` : ''}`}`
const branchOf = (r) => (!r.initialized ? '' : r.op ? `${r.head ?? r.op.branch}|${r.op.kind}` : r.head ?? 'detached')

// Simulated terminal: command history, ↑/↓ recall, several pasted lines at
// once, and a small text editor for the commands that open one.
export function Terminal({ repo, onRepo, intro, autoFocus = true }) {
  const [lines, setLines] = useState([{ out: intro ?? 'Git practice terminal — type "help" for commands.\nStart with the mission steps on the left.' }])
  const [input, setInput] = useState('')
  const [past, setPast] = useState([])
  const [pastIdx, setPastIdx] = useState(-1)
  const scrollRef = useRef(null)
  const inputRef = useRef(null)

  // scrolls only the terminal, never the page around it
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight }, [lines, repo.editor])

  const runLines = (commands) => {
    let r = repo
    let shown = lines
    for (const cmd of commands) {
      const at = promptOf(r), on = branchOf(r)
      const { repo: next, output, ok } = runCommand(r, cmd)
      r = next
      shown = output.includes('__CLEAR__') ? [] : [...shown.slice(-80), { at, on, cmd, out: output.join('\n'), ok }]
      if (r.editor) break
    }
    setLines(shown)
    setPast(p => [...p, ...commands])
    setPastIdx(-1)
    setInput('')
    onRepo(r)
  }

  const submit = (e) => {
    e.preventDefault()
    if (input.trim()) runLines([input.trim()])
  }

  const onPaste = (e) => {
    const commands = e.clipboardData.getData('text').split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#'))
    if (commands.length < 2) return
    e.preventDefault()
    runLines(commands)
  }

  const onKey = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const idx = pastIdx < 0 ? past.length - 1 : Math.max(0, pastIdx - 1)
      if (past[idx] !== undefined) { setPastIdx(idx); setInput(past[idx]) }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (pastIdx < 0) return
      const idx = pastIdx + 1
      if (idx >= past.length) { setPastIdx(-1); setInput('') }
      else { setPastIdx(idx); setInput(past[idx]) }
    }
  }

  const finishEditing = (text) => {
    const { repo: next, output, ok } = closeEditor(repo, text)
    if (output.length) setLines(l => [...l, { out: output.join('\n'), ok }])
    onRepo(next)
    if (!next.editor) requestAnimationFrame(() => inputRef.current?.focus())
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-code" onClick={() => { if (!repo.editor && !window.getSelection()?.toString()) inputRef.current?.focus() }}>
      <div className="border-b border-[#3a2f27] bg-code2 px-3 py-1.5 font-mono text-[11px] text-[#c4b8a3]">
        🖥 {promptOf(repo)} · simulated shell
      </div>
      {repo.editor ? (
        <TextEditor key={`${repo.editor.kind}-${repo.editor.path}-${headHash(repo)}`} editor={repo.editor} onDone={finishEditing}
          note={lines.at(-1)?.ok === false ? lines.at(-1).out : null} />
      ) : (
        <div ref={scrollRef} className="slim-scroll min-h-0 flex-1 overflow-y-auto p-3 font-mono text-[12.5px] leading-relaxed">
          <div role="log" aria-label="Terminal output">
            {lines.map((h, i) => (
              <div key={i} className="mb-1.5">
                {h.cmd && <p className="break-words text-accent2"><Prompt at={h.at} on={h.on} /> {h.cmd}</p>}
                {h.out && <pre className={`whitespace-pre-wrap break-words ${h.ok === false ? 'text-[#f0a58f]' : 'text-[#d6cebd]'}`}>{h.out}</pre>}
              </div>
            ))}
          </div>
          <form onSubmit={submit} className="flex flex-wrap items-center gap-x-2">
            <span className="text-accent2"><Prompt at={promptOf(repo)} on={branchOf(repo)} /></span>
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKey}
              onPaste={onPaste}
              className="min-w-40 flex-1 bg-transparent font-mono text-[12.5px] text-[#ddd5c5] outline-none"
              aria-label="Terminal command"
              placeholder={repo.initialized ? 'type a command' : 'try: git init'}
              autoFocus={autoFocus}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
          </form>
        </div>
      )}
    </div>
  )
}

function Prompt({ at, on }) {
  return <><span className="text-[#8fb8a8]">{at}</span>{on && <span className="text-[#c4b8a3]"> ({on})</span>} $</>
}

const EDITOR_HELP = {
  file: 'Edit the file, then save it.',
  commit: 'Git wants a commit message. The first line is the title.',
  reword: 'Change the commit message, then save.',
  rebase: 'Change the word before each commit, or move lines. Saving starts the rebase.',
}

function TextEditor({ editor, onDone, note }) {
  const [text, setText] = useState(editor.text)
  const onKey = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); onDone(text) }
    if (e.key === 'Escape') onDone(null)
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col p-3">
      <p className="font-mono text-[11px] text-[#c4b8a3]">📝 {editor.path} · {EDITOR_HELP[editor.kind]}</p>
      {note && <p role="alert" className="mt-1 whitespace-pre-wrap font-mono text-[11px] text-[#f0a58f]">{note}</p>}
      <textarea value={text} onChange={e => setText(e.target.value)} onKeyDown={onKey} autoFocus spellCheck={false} aria-label={`Contents of ${editor.path}`}
        className="slim-scroll mt-2 min-h-32 flex-1 resize-none rounded-lg border border-[#3a2f27] bg-code2 p-3 font-mono text-[12.5px] leading-relaxed text-[#ddd5c5]" />
      <div className="mt-2 flex gap-2 font-mono text-xs">
        <button type="button" onClick={() => onDone(text)} className="rounded-lg bg-react px-4 py-2 font-bold text-ink">save &amp; close</button>
        <button type="button" onClick={() => onDone(null)} className="rounded-lg border border-[#5b4d40] px-4 py-2 text-[#ddd5c5]">cancel</button>
      </div>
    </div>
  )
}

const LANE = 14, ROW = 26
const LANE_COLORS = ['var(--color-react)', 'var(--color-git)', 'var(--color-css)', 'var(--color-threejs)', 'var(--color-js)', 'var(--color-html)']
const laneColor = (i) => LANE_COLORS[i % LANE_COLORS.length]
const laneX = (i) => 8 + i * LANE

// The commits as a picture: newest on top, one column for each line of work.
function CommitGraph({ repo }) {
  const [showLost, setShowLost] = useState(false)
  const tips = [...new Set([headHash(repo), ...Object.values(repo.branches), ...Object.values(repo.tracking), ...Object.values(repo.tags).map(t => t.hash)].filter(Boolean))]
  const reachable = new Set(tips.flatMap(t => history(repo, t).map(c => c.hash)))
  const lost = [...new Set(repo.reflog.map(e => e.hash))].filter(h => h && !reachable.has(h) && repo.commits[h])
  const rows = graphRows(repo, showLost ? [...tips, ...lost] : tips).slice(0, 40)
  const lanes = Math.max(1, ...rows.map(r => Math.max(r.col + 1, r.open.length)))
  const width = laneX(lanes - 1) + 10
  if (!rows.length) return <p className="mt-1 text-fog">no commits yet: git commit adds the first one</p>
  return (
    <>
      <div className="relative mt-2" style={{ minHeight: rows.length * ROW }}>
        <svg width={width} height={rows.length * ROW} className="absolute left-0 top-0" aria-hidden="true">
          {rows.map((r, i) => {
            const y = i * ROW + ROW / 2
            const isLost = !reachable.has(r.commit.hash)
            return (
              <g key={r.commit.hash} fill="none" strokeWidth="2">
                {i > 0 && r.above.map(e => <path key={`a${e.from}`} d={`M${laneX(e.from)} ${y - ROW / 2} L${laneX(e.to)} ${y}`} stroke={laneColor(e.from)} />)}
                {r.above.filter(e => e.from !== r.col).map(e => <path key={`p${e.from}`} d={`M${laneX(e.from)} ${y} V${y + ROW / 2}`} stroke={laneColor(e.from)} />)}
                {r.parentCols.map((to, n) => <path key={`d${n}`} d={`M${laneX(r.col)} ${y} L${laneX(to)} ${y + ROW / 2}`} stroke={laneColor(n ? to : r.col)} />)}
                <circle cx={laneX(r.col)} cy={y} r="4.5" fill={isLost ? 'var(--color-panel)' : laneColor(r.col)} stroke={laneColor(r.col)} />
              </g>
            )
          })}
        </svg>
        <ul style={{ paddingLeft: width }}>
          {rows.map(({ commit: c }) => (
            <li key={c.hash} title={`${c.msg}\n${c.author}`} style={{ height: ROW }} className="flex items-center gap-1.5 overflow-hidden whitespace-nowrap">
              <span className="text-js">{c.hash}</span>
              {refNames(repo, c.hash).map(n => (
                <span key={n} className={`shrink-0 rounded border px-1 text-[10px] ${n.startsWith('HEAD') ? 'border-react/50 bg-react/15 font-bold' : n.startsWith('tag: ') ? 'border-js/50 bg-js/10' : repo.tracking[n] ? 'border-threejs/50 bg-threejs/10' : 'border-line bg-panel2'}`}>
                  {n.replace('tag: ', '🏷 ')}
                </span>
              ))}
              {!reachable.has(c.hash) && <span className="shrink-0 rounded border border-dashed border-line px-1 text-[10px]">only in reflog</span>}
              <span className="truncate text-paper/85">{subject(c)}</span>
            </li>
          ))}
        </ul>
      </div>
      {(lost.length > 0 || showLost) && (
        <label className="mt-2 flex items-center gap-2 text-fog">
          <input type="checkbox" checked={showLost} onChange={e => setShowLost(e.target.checked)} />
          show commits no branch points to ({lost.length})
        </label>
      )}
    </>
  )
}

function Panel({ title, tone, children }) {
  return (
    <section className={`mt-2 rounded-lg border p-2 ${tone}`}>
      <h4 className="text-[10px] uppercase tracking-widest text-paper/80">{title}</h4>
      {children}
    </section>
  )
}

const OP_TEXT = { merge: 'merge', rebase: 'rebase', 'cherry-pick': 'cherry-pick', revert: 'revert', stash: 'stash pop' }

// Live repo state: the "what did that command actually do?" X-ray.
// With onRepo, clicking a file opens it in the terminal's text editor.
export function RepoStateViz({ repo, onRepo }) {
  if (repo.root === null) {
    const names = Object.keys(repo.folders)
    return (
      <div className="slim-scroll h-full overflow-y-auto p-3 font-mono text-[11.5px]">
        <p className="text-[10px] uppercase tracking-widest text-fog">your home folder</p>
        {names.length === 0 && <p className="mt-3 text-fog">Empty. Make a project folder with mkdir, or clone one.</p>}
        {names.map(n => <p key={n} className="mt-2 text-paper">📁 {n}{repo.folders[n].initialized ? ' · a Git repository' : ''}</p>)}
      </div>
    )
  }
  const { untracked, modified, deleted, conflicts, ignored } = fileStates(repo)
  const files = [...new Set([...Object.keys(repo.files), ...deleted])].sort()
  const sites = Object.entries(repo.remotes).map(([name, url]) => [name, url, repo.server[url.replace(/^git@github\.com:/, 'https://github.com/').replace(/(\.git)?$/, '.git')]])
  const prs = sites.flatMap(([, , s]) => s?.prs ?? []).filter(p => p.state === 'open')
  return (
    <div className="slim-scroll h-full overflow-y-auto p-3 font-mono text-[11.5px]">
      <p className="text-[10px] uppercase tracking-widest text-fog">repository x-ray</p>

      {repo.op && (
        <p className="mt-2 rounded-lg border border-html/50 bg-html/10 p-2 text-paper">
          ⚠ {OP_TEXT[repo.op.kind]} in progress{conflicts.length ? ` · ${conflicts.length} file${conflicts.length === 1 ? '' : 's'} to fix` : ' · ready to finish'}
        </p>
      )}

      <Panel title="working directory" tone="border-css/30 bg-css/5">
        {files.length === 0 && <p className="mt-1 text-fog">no files yet: echo "hi" &gt; notes.txt</p>}
        {files.map(f => {
          const state = conflicts.includes(f) ? 'conflict' : deleted.includes(f) ? 'deleted' : !repo.initialized ? '' : ignored.includes(f) ? 'ignored' : untracked.includes(f) ? 'untracked' : modified.includes(f) ? 'modified' : ''
          return (
            <p key={f} className="mt-1 break-all text-paper/85">
              {onRepo && !deleted.includes(f)
                ? <button type="button" title={`Edit ${f}`} onClick={() => onRepo(openEditor(repo, f))} className="text-left underline decoration-dotted underline-offset-2 hover:decoration-solid">📄 {f}</button>
                : <>📄 {f}</>}
              {state && <span className={{ conflict: 'font-bold text-html', deleted: 'text-html', modified: 'text-js' }[state] ?? 'text-fog'}> · {state}</span>}
              {repo.staged.includes(f) && <span className="text-react"> · staged ✓</span>}
            </p>
          )
        })}
      </Panel>

      {!repo.initialized ? (
        <p className="mt-3 text-fog">Not a repository yet. git init creates the .git time machine.</p>
      ) : (
        <>
          <Panel title="staging area" tone="border-js/30 bg-js/5">
            {repo.staged.length === 0
              ? <p className="mt-1 text-fog">empty: git add moves changes here</p>
              : repo.staged.map(f => <p key={f} className="mt-1 break-all text-paper/85">🟨 {f}</p>)}
          </Panel>

          {repo.stash.length > 0 && (
            <Panel title="stash" tone="border-line">
              {repo.stash.map((s, i) => <p key={s.hash} className="mt-1 text-paper/85">📦 {i}: {s.msg}</p>)}
            </Panel>
          )}

          <Panel title={`history · ${repo.head === null ? 'HEAD is detached' : `you are on ${repo.head}`}`} tone="border-react/30 bg-react/5">
            <CommitGraph repo={repo} />
          </Panel>

          <Panel title="GitHub" tone="border-threejs/30 bg-threejs/5">
            {sites.length === 0 && <p className="mt-1 text-fog">not connected: git remote add origin &lt;url&gt;</p>}
            {sites.map(([name, url, s]) => (
              <div key={name} className="mt-1">
                <p className="break-all text-paper/85">☁ {name} · {url.replace(/^https:\/\//, '')}</p>
                {Object.entries(s?.branches ?? {}).map(([b, h]) => (
                  <p key={b} className="ml-3 text-fog">{b} at <span className="text-js">{h}</span>{repo.tracking[`${name}/${b}`] !== h && <span className="text-html"> · new to you: git fetch</span>}</p>
                ))}
                {Object.keys(s?.branches ?? {}).length === 0 && <p className="ml-3 text-fog">nothing pushed yet</p>}
              </div>
            ))}
            {prs.map(p => <p key={p.n} className="mt-1 text-paper/85">🔀 pull request #{p.n} · {p.title}</p>)}
          </Panel>
        </>
      )}
    </div>
  )
}
