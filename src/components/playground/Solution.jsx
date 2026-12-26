import { markNewLines } from '../../playground/lineDiff.js'
import { button } from './styles.js'

// The finished code, with the lines the learner doesn't have marked.
export default function Solution({ solution, files, onUse }) {
  const parts = Object.entries(solution).map(([name, code]) => ({ name, lines: markNewLines(code, files[name] ?? '') }))
    .filter(p => p.lines.some(l => l.isNew))
  return (
    <div>
      {parts.length === 0 && <p className="text-[13px]">Your code already has every line of this solution.</p>}
      {parts.map(({ name, lines }) => (
        <figure key={name} className="mt-2 overflow-hidden rounded-lg border border-[#3a2f27] bg-code">
          <figcaption className="border-b border-[#3a2f27] bg-code2 px-3 py-1.5 font-mono text-xs text-[#ddd5c5]">
            {name} · lines with + are not in your code
          </figcaption>
          <pre className="code-scroll max-h-96 overflow-auto py-2 font-mono text-xs leading-relaxed text-[#d6cebd]">
            {lines.map((l, i) => (
              <span key={i} className={`block w-max min-w-full px-3 ${l.isNew ? 'bg-[#4a3a22] text-white' : ''}`}>{l.isNew ? '+ ' : '  '}{l.text || ' '}</span>
            ))}
          </pre>
        </figure>
      ))}
      {onUse && parts.length > 0 && <button type="button" onClick={onUse} className={`${button} mt-3`}>put this in my editor</button>}
    </div>
  )
}
