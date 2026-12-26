import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { membersQuery, tasksQuery } from '../api/queries'
import { LoadError } from '../components/LoadError'
import { PageTitle } from '../components/PageTitle'
import { summarize, today } from '../lib/tasks'

export function OverviewPage() {
  return (
    <>
      <PageTitle>Overview</PageTitle>
      <Overview />
    </>
  )
}

function Overview() {
  const tasks = useQuery(tasksQuery)
  const members = useQuery(membersQuery)

  if (tasks.data && members.data) {
    const summary = summarize(tasks.data, members.data, today())
    const most = Math.max(1, ...summary.workload.map((w) => w.count))
    return (
      <>
        <dl className="numbers">
          <div><dt>Open</dt><dd>{summary.open}</dd></div>
          <div><dt>Overdue</dt><dd>{summary.overdue.length}</dd></div>
          <div><dt>Nobody yet</dt><dd>{summary.unassigned}</dd></div>
          <div><dt>Done</dt><dd>{summary.done}</dd></div>
        </dl>

        <h2>Overdue</h2>
        {summary.overdue.length === 0 ? <p>Nothing is late. 🎉</p> : (
          <ul>
            {summary.overdue.map((t) => <li key={t.id}><Link to={`/tasks/${t.id}`}>{t.title}</Link></li>)}
          </ul>
        )}

        <h2>Open tasks per person</h2>
        <ul className="workload">
          {summary.workload.map(({ member, count }) => (
            <li key={member.id}>
              <Link to={`/tasks?member=${member.id}`}>{member.name}</Link>
              <span className="bar" aria-hidden="true" style={{ width: `${(count / most) * 100}%` }} />
              <span>{count}</span>
            </li>
          ))}
        </ul>
      </>
    )
  }

  if (tasks.isError || members.isError) {
    return <LoadError onRetry={() => { tasks.refetch(); members.refetch() }} />
  }
  return <p role="status">Loading…</p>
}
