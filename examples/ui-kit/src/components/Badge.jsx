import { cva } from 'class-variance-authority'
import { cn } from '../lib/cn'

const badge = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
  {
    variants: {
      tone: {
        neutral: 'border-line text-muted',
        accent: 'border-accent text-accent',
        success: 'border-success text-success',
        danger: 'border-danger text-danger',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
)

export function Badge({ tone, className, ...props }) {
  return <span className={cn(badge({ tone }), className)} {...props} />
}
