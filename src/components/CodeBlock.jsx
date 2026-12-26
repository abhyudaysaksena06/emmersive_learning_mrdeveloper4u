import { useState } from 'react'

// Editor-style code block with copy button and optional filename tab.
export default function CodeBlock({ code, lang = 'code', file }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* clipboard unavailable */ }
  }

  return (
    <div className="my-4 overflow-hidden rounded-lg border border-[#3a2f27] bg-code">
      <div className="flex items-center justify-between border-b border-[#3a2f27] bg-code2 px-3 py-1.5">
        <span className="font-mono text-[11px] text-[#8a7d6b]">
          {file ? `📄 ${file}` : `// ${lang}`}
        </span>
        <button
          type="button"
          onClick={copy}
          className="rounded px-2 py-0.5 font-mono text-[11px] text-[#8a7d6b] transition-colors hover:bg-[#3a2f27] hover:text-[#ddd5c5]"
        >
          {copied ? '✓ copied' : 'copy'}
        </button>
      </div>
      <pre className="code-scroll overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-[#d6cebd]">
        <code>{code}</code>
      </pre>
    </div>
  )
}
