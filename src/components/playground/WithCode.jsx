// Task texts and hints put code in backticks; everything else is plain text.
export default function WithCode({ children }) {
  return children.split('`').map((part, i) =>
    i % 2 ? <code key={i} className="rounded bg-panel2 px-1 font-mono text-[0.9em]">{part}</code> : part)
}
