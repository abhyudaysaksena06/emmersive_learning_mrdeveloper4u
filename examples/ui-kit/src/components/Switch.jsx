import { cn } from '../lib/cn'

export function Switch({ checked, onChange, label, className }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'group inline-flex items-center gap-3 rounded-control text-sm focus-ring',
        className,
      )}
    >
      <span className="flex h-6 w-11 items-center rounded-full border border-field-line bg-canvas p-0.5 transition-colors group-aria-checked:border-accent group-aria-checked:bg-accent">
        <span className="size-4 rounded-full bg-field-line transition-transform group-aria-checked:translate-x-5 group-aria-checked:bg-on-accent motion-reduce:transition-none" />
      </span>
      {label}
    </button>
  )
}
