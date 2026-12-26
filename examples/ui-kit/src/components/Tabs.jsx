import { useId, useRef, useState } from 'react'

// items: [{ id, label, content }]
export function Tabs({ label, items, className }) {
  const [active, setActive] = useState(items[0].id)
  const baseId = useId()
  const tabs = useRef({})

  const onKeyDown = (event) => {
    const index = items.findIndex((item) => item.id === active)
    const next = {
      ArrowRight: (index + 1) % items.length,
      ArrowLeft: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setActive(items[next].id)
    tabs.current[items[next].id].focus()
  }

  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex gap-1 overflow-x-auto border-b border-line p-1"
      >
        {items.map((item) => (
          <button
            key={item.id}
            ref={(element) => {
              tabs.current[item.id] = element
            }}
            type="button"
            role="tab"
            id={`${baseId}-${item.id}-tab`}
            aria-controls={`${baseId}-${item.id}-panel`}
            aria-selected={item.id === active}
            tabIndex={item.id === active ? 0 : -1}
            onClick={() => setActive(item.id)}
            className="shrink-0 rounded-control px-3 py-2 text-sm font-medium text-muted focus-ring hover:text-ink aria-selected:bg-ink/10 aria-selected:text-ink"
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={`${baseId}-${item.id}-panel`}
          aria-labelledby={`${baseId}-${item.id}-tab`}
          hidden={item.id !== active}
          tabIndex={0}
          className="rounded-control p-4 text-sm focus-ring"
        >
          {item.content}
        </div>
      ))}
    </div>
  )
}
