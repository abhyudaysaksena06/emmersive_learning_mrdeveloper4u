// `text in backticks` renders as inline code
export default function Rich({ text }) {
  return text.split('`').map((part, i) => i % 2
    ? <code key={i} className="rounded bg-panel2 px-1.5 py-0.5 font-mono text-[0.85em]">{part}</code>
    : part)
}
