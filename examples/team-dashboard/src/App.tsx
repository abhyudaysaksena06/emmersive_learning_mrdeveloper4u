import { Link, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { PageTitle } from './components/PageTitle'
import { OverviewPage } from './pages/OverviewPage'
import { TaskPage } from './pages/TaskPage'
import { TasksPage } from './pages/TasksPage'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<OverviewPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="tasks/new" element={<TaskPage />} />
        <Route path="tasks/:taskId" element={<TaskPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

function NotFound() {
  return (
    <>
      <PageTitle>Page not found</PageTitle>
      <p><Link to="/">Go to the overview</Link></p>
    </>
  )
}
