import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { db } from './api/db'
import { App } from './App'

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

function open(route: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[route]}><App /></MemoryRouter>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

test('the overview shows what is late and who has how much to do', async () => {
  open('/')
  expect(await screen.findByRole('link', { name: 'Fix login on Safari' })).toBeInTheDocument()
  const ada = screen.getByRole('link', { name: 'Ada Obi' }).closest('li')!
  expect(ada).toHaveTextContent('2')
})

test('filters come from the address and can be cleared', async () => {
  const user = open('/tasks?member=ada')
  expect(await screen.findByText('Showing 2 of 7 tasks')).toBeInTheDocument()

  await user.type(screen.getByLabelText('Search'), 'nothing like this')
  expect(screen.getByRole('status')).toHaveTextContent('Showing 0 of 7 tasks')

  await user.click(screen.getByRole('button', { name: 'Clear all filters' }))
  expect(screen.getAllByRole('listitem')).toHaveLength(7)
})

test('loading can fail and be tried again', async () => {
  vi.spyOn(db, 'getTasks').mockRejectedValueOnce(new Error('500'))
  const user = open('/tasks')
  await user.click(await screen.findByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('Showing 7 of 7 tasks')).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('a status that cannot be saved goes back to what it was', async () => {
  const user = open('/tasks')
  const status = await screen.findByLabelText('Status of Plan the team day')
  vi.spyOn(db, 'updateTask').mockRejectedValueOnce(new Error('No connection.'))

  await user.selectOptions(status, 'done')

  expect(await screen.findByRole('alert')).toHaveTextContent('Not saved. No connection.')
  expect(status).toHaveValue('todo')
})

test('the form explains what is wrong, then saves and returns to the filtered list', async () => {
  const user = open('/tasks?search=demo')
  await user.click(await screen.findByRole('link', { name: 'New task' }))
  await user.click(await screen.findByRole('button', { name: 'Save' }))

  const title = screen.getByLabelText('Title')
  expect(title).toHaveFocus()
  expect(title).toHaveAccessibleDescription('Enter a title.')

  await user.type(title, 'Prepare the demo{Enter}')

  expect(await screen.findByText('Showing 1 of 8 tasks')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Prepare the demo' })).toBeInTheDocument()
})

test('what you typed is still there when saving fails', async () => {
  vi.spyOn(db, 'createTask').mockRejectedValueOnce(new Error('No connection.'))
  const user = open('/tasks/new')
  await user.type(await screen.findByLabelText('Title'), 'Important')
  await user.click(screen.getByRole('button', { name: 'Save' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('No connection.')
  expect(screen.getByLabelText('Title')).toHaveValue('Important')
})

test('an existing task can be changed', async () => {
  const user = open('/tasks/2')
  const title = await screen.findByLabelText('Title')
  expect(title).toHaveValue('Write the release notes')
  await user.clear(title)
  await user.type(title, 'Publish the release notes')
  await user.click(screen.getByRole('button', { name: 'Save' }))
  const list = await screen.findByRole('link', { name: 'Publish the release notes' })
  expect(within(list.closest('li')!).getByText(/Kim Lund/)).toBeInTheDocument()
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Tasks' })).toHaveFocus())
})

test('an unknown task says so', async () => {
  open('/tasks/999')
  expect(await screen.findByText(/does not exist/)).toBeInTheDocument()
})
