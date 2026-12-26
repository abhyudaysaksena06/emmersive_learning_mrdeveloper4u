import { useQuery } from '@tanstack/react-query'
import { Link, useLocation, useSearchParams } from 'react-router'
import { membersQuery, tasksQuery } from '../api/queries'
import { LoadError } from '../components/LoadError'
import { PageTitle } from '../components/PageTitle'
import { TaskFilters } from '../components/TaskFilters'
import { TaskItem } from '../components/TaskItem'
import { filterTasks, readFilters, type Filters } from '../lib/tasks'

export function TasksPage() {
  const [params, setParams] = useSearchParams()
  const { search } = useLocation()
  const filters = readFilters(params)
  const tasks = useQuery(tasksQuery)
  const members = useQuery(membersQuery)

  function changeFilter(name: keyof Filters, value: string) {
    const next = new URLSearchParams(params)
    const isDefault = value === readFilters(new URLSearchParams())[name]
    if (isDefault) next.delete(name)
    else next.set(name, value)
    setParams(next, { replace: true })
  }

  const visible = tasks.data && filterTasks(tasks.data, filters)
  const nameOf = (id: string) => members.data?.find((m) => m.id === id)?.name ?? 'Nobody yet'

  return (
    <>
      <div className="title-row">
        <PageTitle>Tasks</PageTitle>
        <Link className="button primary" to="/tasks/new" state={{ search }}>New task</Link>
      </div>
      <TaskFilters filters={filters} members={members.data ?? []} onChange={changeFilter} />

      <p role="status">
        {tasks.isPending && 'Loading…'}
        {visible && `Showing ${visible.length} of ${tasks.data.length} tasks`}
      </p>
      {tasks.isLoadingError && <LoadError onRetry={tasks.refetch} />}
      {tasks.data?.length === 0 && <p>No tasks yet. Add the first one.</p>}
      {visible?.length === 0 && tasks.data?.length !== 0 && (
        <button type="button" onClick={() => setParams({}, { replace: true })}>Clear all filters</button>
      )}
      <ul className="tasks">
        {visible?.map((task) => <TaskItem key={task.id} task={task} memberName={nameOf(task.memberId)} />)}
      </ul>
    </>
  )
}
