import { Link, useLocation } from 'react-router'
import { useSetStatus } from '../api/queries'
import { isOverdue, today } from '../lib/tasks'
import { STATUS_LABELS, STATUSES, type Status, type Task } from '../types'

const dateFormat = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' })

export function TaskItem({ task, memberName }: { task: Task; memberName: string }) {
  const { search } = useLocation()
  const setStatus = useSetStatus(task)
  const late = isOverdue(task, today())

  return (
    <li className="task">
      <div>
        <Link to={`/tasks/${task.id}`} state={{ search }}>{task.title}</Link>
        <p>
          {memberName}
          {task.due && (
            <>
              {' · '}
              <span className={late ? 'late' : undefined}>
                {late ? 'Overdue since' : 'Due'}{' '}
                <time dateTime={task.due}>{dateFormat.format(new Date(`${task.due}T00:00`))}</time>
              </span>
            </>
          )}
        </p>
        {setStatus.isError && <p role="alert" className="error">Not saved. {setStatus.error.message}</p>}
      </div>
      <select
        aria-label={`Status of ${task.title}`}
        value={task.status}
        onChange={(e) => setStatus.mutate(e.target.value as Status)}
      >
        {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
      </select>
    </li>
  )
}
