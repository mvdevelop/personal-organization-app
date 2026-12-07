import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { queryKeys } from '../services/queryKeys';
import type { Goal } from '../types/goals';

/**
 * ARC-01 — migração de metas para TanStack Query.
 *
 * Substitui os thunks do Redux (fetchGoals/createGoal/updateGoal/deleteGoal)
 * por useQuery + useMutation.
 */

/** Lista de metas (GET /api/goals). */
export function useGoals() {
  return useQuery({
    queryKey: queryKeys.goals.lists(),
    queryFn: () => api.get<Goal[]>('/api/goals'),
  })
}

/** Criação de meta — invalida a lista de metas. */
export function useCreateGoal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Goal>) => api.post<Goal>('/api/goals', data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.goals.all })
    },
  })
}

/** Atualização de meta — invalida a lista de metas. */
export function useUpdateGoal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Goal> }) =>
      api.put<Goal>(`/api/goals/${id}`, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.goals.all })
    },
  })
}

/** Exclusão de meta — invalida a lista de metas. */
export function useDeleteGoal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/api/goals/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.goals.all })
    },
  })
}
