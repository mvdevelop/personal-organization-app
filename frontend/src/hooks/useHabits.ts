import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { queryKeys } from '../services/queryKeys';
import type { Habit, HabitLog, HabitStreak, CreateLogInput } from '../types/habits';

/**
 * ARC-01 — migração de hábitos para TanStack Query.
 *
 * Substitui os thunks do Redux (fetchHabits/createHabit/updateHabit/
 * deleteHabit/fetchLogs/createLog/fetchStreaks) por useQuery + useMutation.
 */

export interface FetchLogsParams {
  start?: string
  end?: string
}

/** Lista de hábitos (GET /api/habits). */
export function useHabits() {
  return useQuery({
    queryKey: queryKeys.habits.lists(),
    queryFn: () => api.get<Habit[]>('/api/habits'),
  })
}

/** Logs de hábitos em intervalo (GET /api/habits/logs). */
export function useHabitLogs(params: FetchLogsParams) {
  return useQuery({
    queryKey: queryKeys.habits.logs(params),
    queryFn: () => {
      const query = new URLSearchParams()
      if (params.start) query.set('start', params.start)
      if (params.end) query.set('end', params.end)
      const qs = query.toString()
      return api.get<HabitLog[]>(`/api/habits/logs${qs ? `?${qs}` : ''}`)
    },
  })
}

/** Streaks de hábitos (GET /api/habits/streaks). */
export function useHabitStreaks() {
  return useQuery({
    queryKey: queryKeys.habits.streaks(),
    queryFn: () => api.get<HabitStreak[]>('/api/habits/streaks'),
  })
}

/** Criação de hábito — invalida listas de hábitos. */
export function useCreateHabit() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Habit>) => api.post<Habit>('/api/habits', data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.habits.all })
    },
  })
}

/** Atualização de hábito — invalida listas de hábitos. */
export function useUpdateHabit() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Habit> }) =>
      api.put<Habit>(`/api/habits/${id}`, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.habits.all })
    },
  })
}

/** Exclusão de hábito — invalida listas de hábitos. */
export function useDeleteHabit() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/api/habits/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.habits.all })
    },
  })
}

/** Check-in / log de hábito — invalida logs e streaks. */
export function useCreateHabitLog() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateLogInput) => api.post<HabitLog>('/api/habits/logs', data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.habits.all })
    },
  })
}
