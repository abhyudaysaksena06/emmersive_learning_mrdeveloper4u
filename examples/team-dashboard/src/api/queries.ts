import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Status, Task, TaskInput } from '../types'
import { db } from './db'

export const membersQuery = queryOptions({
  queryKey: ['members'],
  queryFn: () => db.getMembers(),
  staleTime: Infinity,
})

export const tasksQuery = queryOptions({
  queryKey: ['tasks'],
  queryFn: () => db.getTasks(),
})

export function useSaveTask(id?: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (input: TaskInput) => {
      if (id) await db.updateTask(id, input)
      else await db.createTask(input)
    },
    onSuccess: () => client.invalidateQueries({ queryKey: tasksQuery.queryKey }),
  })
}

export function useDeleteTask() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => db.deleteTask(id),
    onSuccess: () => client.invalidateQueries({ queryKey: tasksQuery.queryKey }),
  })
}

// Shows the new status at once, and puts the old one back if saving fails.
export function useSetStatus(task: Task) {
  const client = useQueryClient()
  const show = (status: Status) =>
    client.setQueryData(tasksQuery.queryKey, (tasks) =>
      tasks?.map((t) => (t.id === task.id ? { ...t, status } : t)),
    )

  return useMutation({
    mutationKey: ['set-status'],
    mutationFn: (status: Status) => db.updateTask(task.id, { status }),
    onMutate: async (status) => {
      await client.cancelQueries({ queryKey: tasksQuery.queryKey })
      show(status)
      return { previous: task.status }
    },
    onError: (_error, _status, saved) => {
      if (saved) show(saved.previous)
    },
    onSettled: () => {
      // with several changes under way, only the last one fetches the list again
      if (client.isMutating({ mutationKey: ['set-status'] }) === 1) {
        return client.invalidateQueries({ queryKey: tasksQuery.queryKey })
      }
    },
  })
}
