import { describe, expect, test } from 'vitest'
import type { Task } from '../types'
import { filterTasks, isOverdue, readFilters, summarize, toISODate, validateTask } from './tasks'

const make = (changes: Partial<Task>): Task => ({
  id: 'x', title: 'Task', notes: '', status: 'todo', memberId: '', due: '', ...changes,
})

const tasks = [
  make({ id: '1', title: 'Write docs', due: '2026-03-10', memberId: 'ada' }),
  make({ id: '2', title: 'Fix login', status: 'doing', due: '2026-03-01', memberId: 'sam', notes: 'Safari only' }),
  make({ id: '3', title: 'Buy a plant' }),
  make({ id: '4', title: 'Release 1.0', status: 'done', due: '2026-02-01', memberId: 'ada' }),
]
const all = readFilters(new URLSearchParams())
const ids = (list: Task[]) => list.map((t) => t.id).join('')

describe('filterTasks', () => {
  test('sorts by date, and puts tasks without one last', () => {
    expect(ids(filterTasks(tasks, all))).toBe('4213')
  })

  test.each([
    ['search in the title', 'search=LOGIN', '2'],
    ['search in the notes', 'search=safari', '2'],
    ['status', 'status=todo', '13'],
    ['member', 'member=ada', '41'],
    ['nobody', 'member=nobody', '3'],
    ['two at once', 'member=ada&status=done', '4'],
    ['by title', 'sort=title', '3241'],
  ])('%s', (_, query, expected) => {
    expect(ids(filterTasks(tasks, readFilters(new URLSearchParams(query))))).toBe(expected)
  })
})

test('only open tasks with a date in the past are overdue', () => {
  expect(isOverdue(tasks[1], '2026-03-02')).toBe(true)
  expect(isOverdue(tasks[1], '2026-03-01')).toBe(false) // due today
  expect(isOverdue(tasks[2], '2026-03-02')).toBe(false) // no date
  expect(isOverdue(tasks[3], '2026-03-02')).toBe(false) // done
})

test('summarize counts open tasks and puts the busiest person first', () => {
  const members = [{ id: 'kim', name: 'Kim' }, { id: 'ada', name: 'Ada' }]
  const summary = summarize(tasks, members, '2026-03-05')
  expect(summary).toMatchObject({ open: 3, done: 1, unassigned: 1 })
  expect(ids(summary.overdue)).toBe('2')
  expect(summary.workload.map((w) => `${w.member.name} ${w.count}`)).toEqual(['Ada 1', 'Kim 0'])
})

test('toISODate uses the local day', () => {
  expect(toISODate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
})

describe('validateTask', () => {
  test('accepts a title alone', () => {
    expect(validateTask(make({}))).toEqual({})
  })
  test('needs a title of at most 80 characters', () => {
    expect(validateTask(make({ title: '  ' })).title).toBe('Enter a title.')
    expect(validateTask(make({ title: 'x'.repeat(81) })).title).toContain('80')
  })
  test('needs a person once the work has started', () => {
    expect(validateTask(make({ status: 'doing' })).memberId).toBeDefined()
    expect(validateTask(make({ status: 'doing', memberId: 'ada' }))).toEqual({})
  })
})
