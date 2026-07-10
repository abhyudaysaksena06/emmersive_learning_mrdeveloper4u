import { useMemo } from 'react'

const VOID_HINTS = { img: 'image', a: 'link', ul: 'list', li: 'item', h1: 'heading', p: 'text' }

function Node({ el, depth }) {
  const kids = Array.from(el.children)
  const cls = el.getAttribute('class')
  const id = el.getAttribute('id')
  const text = kids.length === 0 ? el.textContent.trim().slice(0, 28) : ''
  return (
    <div style={{ marginLeft: depth ? 14 : 0 }} className={depth ? 'border-l border-line pl-3' : ''}>
      <div className="my-1 inline-flex flex-wrap items-center gap-2 rounded-md border border-css/30 bg-css/10 px-2 py-1 font-mono text-[11px]">
        <span className="text-css">&lt;{el.tagName.toLowerCase()}&gt;</span>
        {id && <span className="text-js">#{id}</span>}
        {cls && <span className="text-react">.{cls.split(/\s+/).join(' .')}</span>}
        {text && <span className="text-fog">"{text}{el.textContent.trim().length > 28 ? '…' : ''}"</span>}
      </div>
      {kids.map((k, i) => <Node key={i} el={k} depth={depth + 1} />)}
    </div>
  )
}

// Live DOM tree: re-parses the learner's HTML on every keystroke so they see
// structure (parent/child nesting) instead of imagining it.
export default function DomTreeViz({ html }) {
  const body = useMemo(() => {
    try { return new DOMParser().parseFromString(html || '<body></body>', 'text/html').body }
    catch { return null }
  }, [html])

  if (!body || body.children.length === 0) {
    return <p className="p-4 font-mono text-xs text-fog">DOM tree appears here as you add elements to index.html…</p>
  }
  return (
    <div className="slim-scroll h-full overflow-auto p-3">
      <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-fog">live document tree</p>
      <div className="my-1 inline-block rounded-md border border-line bg-panel2 px-2 py-1 font-mono text-[11px] text-fog">&lt;body&gt;</div>
      {Array.from(body.children).map((el, i) => <Node key={i} el={el} depth={1} />)}
    </div>
  )
}
