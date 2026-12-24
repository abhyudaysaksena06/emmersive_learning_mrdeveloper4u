import { useId } from 'react'

export function Field({ label, note, ...input }) {
  const id = useId()
  return (
    <div className="mt-5">
      <label htmlFor={id} className="font-semibold">{label}</label>
      {note && <p id={`${id}-note`} className="mt-1 text-sm">{note}</p>}
      <input id={id} aria-describedby={note ? `${id}-note` : undefined} required {...input}
        className="mt-2 w-full rounded-lg border border-paper/60 bg-ink px-4 py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" />
    </div>
  )
}

export const ErrorText = ({ children }) => (
  <p role="alert" className={children ? 'mt-5 font-semibold' : undefined}>{children && <>✗ {children}</>}</p>
)
