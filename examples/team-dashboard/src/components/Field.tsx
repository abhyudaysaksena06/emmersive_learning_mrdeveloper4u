import { useId, type ReactNode } from 'react'

type FieldProps = {
  label: string
  error?: string
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby': string }) => ReactNode
}

export function Field({ label, error, children }: FieldProps) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': `${id}-error` })}
      <p className="error" id={`${id}-error`}>{error}</p>
    </div>
  )
}
