import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { queryKeys } from '../services/queryKeys';
import type { Task, CreateTaskInput, UpdateTaskInput } from '../types/tasks';

/**
 * ARC-01 — migração de tasks para TanStack Query.
 *
 * Substitui os thunks do Redux (fetchTasks/createTask/updateTask/deleteTask/
 * toggleTask) por useQuery + useMutation. O filtro e a busca passam a ser
 * parâmetros da query (query string no backend), não estado Redux.
 */

export interface FetchTasksParams {
  filter?: string
  search?: string
}

/** Lista de tarefas do usuário autenticado (GET /api/tasks). */
export function useTasks(params: FetchTasksParams) {
  const { filter, search } = params
  return useQuery({
    queryKey: queryKeys.tasks.list({ filter, search }),
    queryFn: () => {
      const query = new URLSearchParams()
      if (filter && filter !== 'all') query.set('filter', filter)
      if (search) query.set('search', search)
      const qs = query.toString()
      return api.get<Task[]>(`/api/tasks${qs ? `?${qs}` : ''}`)
    },
  })
}

/** Criação de tarefa — invalida as listas de tarefas. */
export function useCreateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateTaskInput) => api.post<Task>('/api/tasks', data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
    },
  })
}

/** Atualização de tarefa — invalida as listas de tarefas. */
export function useUpdateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskInput }) =>
      api.put<Task>(`/api/tasks/${id}`, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
    },
  })
}

/** Exclusão de tarefa — invalida as listas de tarefas. */
export function useDeleteTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/api/tasks/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
    },
  })
}

/** Alternância de conclusão (PATCH /api/tasks/:id/toggle). */
export function useToggleTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.patch<Task>(`/api/tasks/${id}/toggle`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
    },
  })
}
