import { useRef, useState, type SubmitEvent } from 'react'
import { useSaveTask } from '../api/queries'
import { validateTask, type TaskErrors } from '../lib/tasks'
import { STATUS_LABELS, STATUSES, type Member, type Status, type Task, type TaskInput } from '../types'
import { Field } from './Field'

const EMPTY: TaskInput = { title: '', notes: '', status: 'todo', memberId: '', due: '' }

type Props = { task?: Task; members: Member[]; onSaved: () => void }

export function TaskForm({ task, members, onSaved }: Props) {
  const [values, setValues] = useState<TaskInput>(task ?? EMPTY)
  const [errors, setErrors] = useState<TaskErrors>({})
  const formRef = useRef<HTMLFormElement>(null)
  const save = useSaveTask(task?.id)

  function change<K extends keyof TaskInput>(name: K, value: TaskInput[K]) {
    const next = { ...values, [name]: value }
    setValues(next)
    // once errors are on screen, they disappear as soon as they are solved
    if (Object.keys(errors).length > 0) setErrors(validateTask(next))
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (save.isPending) return
    const found = validateTask(values)
    setErrors(found)
    const [firstWrong] = Object.keys(found)
    if (firstWrong) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstWrong}"]`)?.focus()
      return
    }
    save.mutate({ ...values, title: values.title.trim() }, { onSuccess: onSaved })
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <Field label="Title" error={errors.title}>
        {(props) => (
          <input {...props} name="title" value={values.title} onChange={(e) => change('title', e.target.value)} />
        )}
      </Field>
      <Field label="Status">
        {(props) => (
          <select {...props} name="status" value={values.status} onChange={(e) => change('status', e.target.value as Status)}>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
        )}
      </Field>
      <Field label="Person" error={errors.memberId}>
        {(props) => (
          <select {...props} name="memberId" value={values.memberId} onChange={(e) => change('memberId', e.target.value)}>
            <option value="">Nobody yet</option>
            {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        )}
      </Field>
      <Field label="Due date (optional)">
        {(props) => (
          <input {...props} name="due" type="date" value={values.due} onChange={(e) => change('due', e.target.value)} />
        )}
      </Field>
      <Field label="Notes (optional)">
        {(props) => (
          <textarea {...props} name="notes" rows={4} value={values.notes} onChange={(e) => change('notes', e.target.value)} />
        )}
      </Field>

      {save.isError && <p role="alert" className="error">Not saved. {save.error.message} Your text is still here.</p>}
      <button className="primary" aria-disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save'}</button>
    </form>
  )
}
