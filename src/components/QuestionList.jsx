import CodeBlock from './CodeBlock.jsx'

// `text in backticks` renders as inline code
export function Rich({ text }) {
  return text.split('`').map((part, i) => i % 2
    ? <code key={i} className="rounded bg-panel2 px-1.5 py-0.5 font-mono text-[0.85em]">{part}</code>
    : part)
}

// Multiple-choice questions, shared by the lesson quiz, the review page and the fun quizzes.
// `reveal` also shows the right answer to questions that were missed.
// `first` is the number of the first question. A question can show some `code`.
export default function QuestionList({ questions, options, picked, onPick, checked, reveal, renderNote, first = 1 }) {
  return questions.map((q, qi) => {
    const right = picked[qi] === q.a[0]
    return (
      <fieldset key={qi} className="mt-6 min-w-0">
        <legend className="font-semibold leading-relaxed">{qi + first}. <Rich text={q.q} /></legend>
        {q.code && <CodeBlock code={q.code} lang={q.lang} />}
        <div className="mt-3 space-y-2">
          {options[qi].map(option => {
            const chosen = picked[qi] === option
            const mark = !checked ? null
              : option === q.a[0] && (chosen || reveal) ? '✓'
              : chosen ? '✗' : null
            return (
              <label key={option}
                className={`flex items-start gap-3 rounded-lg border bg-panel px-4 py-3 text-sm leading-relaxed transition has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${chosen || mark ? 'border-paper/60' : 'border-line'} ${checked ? '' : 'cursor-pointer hover:bg-panel2'}`}>
                <input type="radio" name={`question-${qi}`} checked={chosen} disabled={checked}
                  onChange={() => onPick(qi, option)}
                  className="mt-1 shrink-0 accent-accent" />
                <span className="min-w-0 flex-1 break-words"><Rich text={option} /></span>
                {mark && (
                  <span className="shrink-0 font-mono text-xs font-bold">
                    {mark} {mark === '✓' ? 'correct' : 'not quite'}
                  </span>
                )}
              </label>
            )
          })}
        </div>
        {checked && (right || reveal) && (
          <p className="mt-3 text-sm leading-relaxed text-paper/90">💡 <Rich text={q.why} /></p>
        )}
        {renderNote?.(q, right)}
      </fieldset>
    )
  })
}
