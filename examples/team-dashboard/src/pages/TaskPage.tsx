import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { membersQuery, tasksQuery } from '../api/queries'
import { DeleteTask } from '../components/DeleteTask'
import { LoadError } from '../components/LoadError'
import { PageTitle } from '../components/PageTitle'
import { TaskForm } from '../components/TaskForm'

export function TaskPage() {
  const { taskId } = useParams() // missing on /tasks/new
  const location = useLocation()
  const navigate = useNavigate()
  const tasks = useQuery(tasksQuery)
  const members = useQuery(membersQuery)

  const back = `/tasks${location.state?.search ?? ''}` // the list as it was, with its filters
  const task = tasks.data?.find((t) => t.id === taskId)

  function renderBody() {
    if (tasks.data && members.data) {
      if (taskId && !task) return <p>This task does not exist, or somebody deleted it.</p>
      return (
        <>
          <TaskForm key={taskId} task={task} members={members.data} onSaved={() => navigate(back)} />
          {task && <DeleteTask task={task} onDeleted={() => navigate(back, { replace: true })} />}
        </>
      )
    }
    if (tasks.isError || members.isError) {
      return <LoadError onRetry={() => { tasks.refetch(); members.refetch() }} />
    }
    return <p role="status">Loading…</p>
  }

  return (
    <>
      <p><Link to={back}>← All tasks</Link></p>
      <PageTitle>{taskId ? 'Edit task' : 'New task'}</PageTitle>
      {renderBody()}
    </>
  )
}
