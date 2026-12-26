import { useId } from 'react'
import { cn } from '../lib/cn'

export function Field({ label, hint, error, className, ...props }) {
  const id = useId()
  const messageId = `${id}-message`
  const message = error ?? hint

  return (
    <div className={cn('grid gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className="h-10 rounded-control border border-field-line bg-surface px-3 text-base focus-ring placeholder:text-muted disabled:opacity-50 aria-invalid:border-danger"
        {...props}
      />
      {message && (
        <p id={messageId} className={cn('text-sm text-muted', error && 'text-danger')}>
          {message}
        </p>
      )}
    </div>
  )
}
