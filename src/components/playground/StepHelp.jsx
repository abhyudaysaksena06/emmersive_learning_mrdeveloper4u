import { useState } from 'react'
import TutorHint from '../TutorHint.jsx'
import Solution from './Solution.jsx'
import WithCode from './WithCode.jsx'
import { button } from './styles.js'

// Help for one step, from least to most: a hint, how to start, then the full solution.
// Give it a key per step, so opened help doesn't carry over.
export default function StepHelp({ step, files, passed, usedSolution, getWork, onInsert, onReveal, onUse }) {
  const [asking, setAsking] = useState(false)
  const [open, setOpen] = useState(usedSolution && !passed)
  const [hinted, setHinted] = useState(false)
  const { snippet, solution, cmd } = step

  const reveal = () => { onReveal(); setAsking(false); setOpen(true) }

  return (
    <div className="mt-4 text-[13px] leading-relaxed">
      {getWork ? (
        <TutorHint getWork={getWork} passed={passed} written={step.hint} offerWritten />
      ) : !passed && step.hint && (hinted
        ? <p className="rounded-lg border border-line bg-panel p-3"><strong>Hint.</strong> <WithCode>{step.hint}</WithCode></p>
        : <button type="button" onClick={() => setHinted(true)} className={button}>show a hint</button>)}

      {!passed && snippet && (
        <details className="mt-3 rounded-lg border border-line bg-panel p-3">
          <summary className="cursor-pointer font-mono text-xs">show me how to start</summary>
          <pre className="code-scroll mt-2 overflow-x-auto rounded bg-code p-3 font-mono text-xs leading-relaxed text-[#d6cebd]">{snippet.code.trim()}</pre>
          <button type="button" onClick={onInsert} className={`${button} mt-2`}>add this to {snippet.file}</button>
        </details>
      )}

      {(solution || cmd) && (
        <div className="mt-3">
          {open ? (
            <>
              <p className="font-bold">{passed ? 'One way to do it' : 'The solution'}</p>
              {solution
                ? <Solution solution={solution} files={files} onUse={passed || !onUse ? null : () => { setOpen(false); onUse() }} />
                : <pre className="code-scroll mt-2 overflow-x-auto rounded-lg bg-code p-3 font-mono text-xs leading-relaxed text-[#d6cebd]">{cmd}</pre>}
              {!passed && <p className="mt-3">Read it until you can say what each new line does. Then close it and type it yourself: that is what makes it stick.</p>}
              <button type="button" onClick={() => setOpen(false)} className={`${button} mt-2`}>close it</button>
            </>
          ) : passed ? (
            <button type="button" onClick={() => setOpen(true)} className={button}>compare with another way to do it</button>
          ) : asking ? (
            <div className="rounded-lg border border-line bg-panel p-3">
              <p>A few more minutes of trying teaches more than reading the answer. Still stuck?</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" onClick={() => setAsking(false)} className={button}>keep trying</button>
                <button type="button" onClick={reveal} className={button}>show the solution</button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => (usedSolution ? setOpen(true) : setAsking(true))} className={button}>I'm stuck, show the solution</button>
          )}
        </div>
      )}
    </div>
  )
}
