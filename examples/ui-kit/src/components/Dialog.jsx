import { useEffect, useId, useRef } from 'react'
import { cn } from '../lib/cn'

export function Dialog({ open, onClose, title, className, children }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      className={cn(
        'm-auto w-[calc(100%-2rem)] max-w-md rounded-card border border-line bg-surface p-6 text-ink opacity-0 shadow-xl transition-all transition-discrete duration-200 backdrop:bg-black/50 open:opacity-100 motion-safe:translate-y-2 motion-safe:open:translate-y-0 starting:open:opacity-0 motion-safe:starting:open:translate-y-2',
        className,
      )}
    >
      <h2 id={titleId} className="text-lg font-semibold">
        {title}
      </h2>
      {children}
    </dialog>
  )
}
