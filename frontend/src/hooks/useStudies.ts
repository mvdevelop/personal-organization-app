import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { queryKeys } from '../services/queryKeys';
import type { Subject, StudySession } from '../types/studies';

/**
 * ARC-01 — migração de estudos para TanStack Query.
 *
 * Substitui os thunks do Redux (fetchSubjects/createSubject/updateSubject/
 * deleteSubject/fetchSessions/createSession/deleteSession) por
 * useQuery + useMutation.
 */

export interface FetchSessionsParams {
  start?: string
  end?: string
}

/** Lista de matérias (GET /api/subjects). */
export function useSubjects() {
  return useQuery({
    queryKey: queryKeys.studies.subjects(),
    queryFn: () => api.get<Subject[]>('/api/subjects'),
  })
}

/** Sessões de estudo em intervalo (GET /api/study-sessions). */
export function useStudySessions(params: FetchSessionsParams) {
  return useQuery({
    queryKey: queryKeys.studies.sessions(params),
    queryFn: () => {
      const query = new URLSearchParams()
      if (params.start) query.set('start', params.start)
      if (params.end) query.set('end', params.end)
      const qs = query.toString()
      return api.get<StudySession[]>(`/api/study-sessions${qs ? `?${qs}` : ''}`)
    },
  })
}

/** Criação de matéria — invalida matérias. */
export function useCreateSubject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Subject>) => api.post<Subject>('/api/subjects', data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...queryKeys.studies.all, 'subjects'] })
    },
  })
}

/** Atualização de matéria — invalida matérias. */
export function useUpdateSubject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Subject> }) =>
      api.put<Subject>(`/api/subjects/${id}`, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...queryKeys.studies.all, 'subjects'] })
    },
  })
}

/** Exclusão de matéria — invalida matérias e sessões. */
export function useDeleteSubject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/api/subjects/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.studies.all })
    },
  })
}

/** Registro de sessão — invalida sessões de estudo. */
export function useCreateStudySession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<StudySession>) => api.post<StudySession>('/api/study-sessions', data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...queryKeys.studies.all, 'sessions'] })
    },
  })
}

/** Exclusão de sessão — invalida sessões de estudo. */
export function useDeleteStudySession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/api/study-sessions/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...queryKeys.studies.all, 'sessions'] })
    },
  })
}
