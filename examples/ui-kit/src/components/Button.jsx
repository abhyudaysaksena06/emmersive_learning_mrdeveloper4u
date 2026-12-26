import { cva } from 'class-variance-authority'
import { cn } from '../lib/cn'

const button = cva(
  'inline-flex items-center justify-center gap-2 rounded-control font-semibold focus-ring transition-colors disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-on-accent hover:bg-accent-hover',
        secondary: 'border border-field-line bg-surface text-ink hover:bg-canvas',
        ghost: 'text-ink hover:bg-ink/10',
        danger: 'bg-danger text-on-danger hover:bg-danger-hover',
      },
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export function Button({ variant, size, className, type = 'button', ...props }) {
  return <button type={type} className={cn(button({ variant, size }), className)} {...props} />
}
