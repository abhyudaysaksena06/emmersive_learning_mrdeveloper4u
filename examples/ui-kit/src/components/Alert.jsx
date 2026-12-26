import { cva } from 'class-variance-authority'
import { cn } from '../lib/cn'

const alert = cva('rounded-control border border-l-4 border-line bg-surface p-4 text-sm', {
  variants: {
    tone: {
      info: 'border-l-accent',
      success: 'border-l-success',
      danger: 'border-l-danger',
    },
  },
  defaultVariants: { tone: 'info' },
})

export function Alert({ tone, title, className, children, ...props }) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn(alert({ tone }), className)}
      {...props}
    >
      <p className="font-semibold">{title}</p>
      <div className="mt-1 text-muted">{children}</div>
    </div>
  )
}
