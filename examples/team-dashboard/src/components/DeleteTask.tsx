import { useId, useRef } from 'react'
import { useDeleteTask } from '../api/queries'
import type { Task } from '../types'

export function DeleteTask({ task, onDeleted }: { task: Task; onDeleted: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const remove = useDeleteTask()

  return (
    <>
      <button type="button" className="danger" onClick={() => dialogRef.current?.showModal()}>
        Delete task
      </button>
      <dialog ref={dialogRef} aria-labelledby={titleId}>
        <h2 id={titleId}>Delete “{task.title}”?</h2>
        <p>You cannot undo this.</p>
        {remove.isError && <p role="alert" className="error">Not deleted. {remove.error.message}</p>}
        <div className="actions">
          <button type="button" onClick={() => dialogRef.current?.close()}>Cancel</button>
          <button
            type="button"
            className="danger"
            disabled={remove.isPending}
            onClick={() => remove.mutate(task.id, { onSuccess: onDeleted })}
          >
            {remove.isPending ? 'Deleting…' : 'Yes, delete'}
          </button>
        </div>
      </dialog>
    </>
  )
}
