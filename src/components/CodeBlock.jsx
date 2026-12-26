import { useEffect, useRef, useState } from 'react'
import { highlight } from '../lib/highlight.js'

// Editor-style code block with syntax colors, a copy button and an optional filename tab.
// The language comes from `lang`, or else from the file name.
export default function CodeBlock({ code, lang, file, label }) {
  const [copied, setCopied] = useState(false)
  const [scrolls, setScrolls] = useState(false)
  const preRef = useRef(null)
  const language = lang ?? file?.split('.').pop() ?? 'code'
  const html = highlight(code, language)
  const name = label ?? file ?? language

  // code wider than its box must be reachable with the keyboard to scroll it
  useEffect(() => {
    const pre = preRef.current
    const watch = new ResizeObserver(() => setScrolls(pre.scrollWidth > pre.clientWidth))
    watch.observe(pre)
    return () => watch.disconnect()
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* clipboard unavailable */ }
  }

  return (
    <div className="my-4 overflow-hidden rounded-lg border border-[#3a2f27] bg-code">
      <div className="flex items-center justify-between border-b border-[#3a2f27] bg-code2 pl-4 pr-2">
        <span className="font-mono text-xs text-[#a89a86]">
          {file && !label ? `📄 ${file}` : `// ${name}`}
        </span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? undefined : `Copy the ${name} code`}
          className="rounded px-2 py-2 font-mono text-xs text-[#a89a86] transition-colors hover:bg-[#3a2f27] hover:text-[#ddd5c5] focus-visible:outline-[#ddd5c5] focus-visible:-outline-offset-2"
        >
          <span role="status">{copied ? '✓ copied' : 'copy'}</span>
        </button>
      </div>
      <pre ref={preRef} {...(scrolls && { tabIndex: 0, role: 'group', 'aria-label': `${name} code` })}
        className="code-scroll overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-[#ddd5c5] focus-visible:outline-[#ddd5c5] focus-visible:-outline-offset-2 sm:text-sm sm:leading-relaxed">
        {html ? <code dangerouslySetInnerHTML={{ __html: html }} /> : <code>{code}</code>}
      </pre>
    </div>
  )
}
