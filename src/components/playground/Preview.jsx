import { useEffect, useRef, useState } from 'react'

const WIDTHS = [['full', null], ['tablet', 768], ['phone', 375]]
const tab = (on) => `rounded px-2 py-1 font-mono text-xs transition ${on ? 'bg-panel font-bold text-js' : 'hover:bg-panel'}`

// The learner's page, at any width, next to the goal when the task has one.
export default function Preview({ doc, goal, frameRef, message, onReload }) {
  const [width, setWidth] = useState(null)
  const [view, setView] = useState('yours') // yours | goal | both
  const [room, setRoom] = useState({ width: 0, height: 0 })
  const areaRef = useRef(null)
  const boxRef = useRef(null)

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setRoom({ width: entry.contentRect.width, height: entry.contentRect.height }))
    watch.observe(areaRef.current)
    return () => watch.disconnect()
  }, [])

  // a tablet is wider than most panes, so it is shown smaller
  const scale = width ? Math.min(1, room.width / width) : 1
  const size = width
    ? { width, height: room.height / scale, transform: `scale(${scale})`, transformOrigin: 'top left', left: (room.width - width * scale) / 2 }
    : { width: '100%', height: '100%' }
  const shown = goal ? view : 'yours'

  return (
    <div ref={boxRef} className="flex h-full flex-col bg-panel2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-2 py-1">
        {goal && (
          <div role="group" aria-label="What to show: your page, the goal, or both on top of each other" className="flex">
            {[['yours', 'yours'], ['goal', 'goal'], ['both', 'overlay']].map(([id, label]) => (
              <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className={tab(view === id)}>{label}</button>
            ))}
          </div>
        )}
        <div role="group" aria-label="Screen width" className="ml-auto flex">
          {WIDTHS.map(([label, w]) => (
            <button key={label} type="button" aria-pressed={width === w} onClick={() => setWidth(w)} className={tab(width === w)}>{label}</button>
          ))}
          <button type="button" onClick={onReload} className={tab(false)} aria-label="Run the page again">↻</button>
          <button type="button" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : boxRef.current.requestFullscreen?.())}
            className={tab(false)} aria-label="Full screen, on or off">⤢</button>
        </div>
      </div>
      <div ref={areaRef} className="relative min-h-0 flex-1 overflow-hidden">
        {goal && shown !== 'yours' && (
          <iframe title="Goal" sandbox="allow-scripts allow-forms" srcDoc={goal} style={size} className="absolute top-0 bg-white" />
        )}
        {doc ? (
          // stays loaded while the goal is shown, so nothing the learner did is lost
          <iframe ref={frameRef} title="Your page" sandbox="allow-scripts allow-forms" srcDoc={doc} style={size}
            className={`absolute top-0 bg-white ${shown === 'goal' ? 'invisible' : ''} ${shown === 'both' ? 'opacity-50' : ''}`} />
        ) : (
          <p className="p-6 text-center text-sm">{message}</p>
        )}
      </div>
    </div>
  )
}
