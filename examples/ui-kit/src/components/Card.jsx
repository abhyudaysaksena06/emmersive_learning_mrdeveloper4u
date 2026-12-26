import { cn } from '../lib/cn'

export function Card({ className, ...props }) {
  return (
    <div
      className={cn('@container rounded-card border border-line bg-surface p-6', className)}
      {...props}
    />
  )
}

export function CardTitle({ as: Heading = 'h3', className, ...props }) {
  return <Heading className={cn('text-lg font-semibold text-balance', className)} {...props} />
}

// Side by side when the card is wide enough, whatever the screen size
export function CardRow({ className, ...props }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 @sm:flex-row @sm:items-center @sm:justify-between',
        className,
      )}
      {...props}
    />
  )
}
