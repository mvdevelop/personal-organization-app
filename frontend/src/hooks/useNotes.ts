import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { queryKeys } from '../services/queryKeys';
import type { Note, CreateNoteInput, UpdateNoteInput } from '../types/notes';

/**
 * ARC-01 — piloto de migração Notes para TanStack Query.
 *
 * Substitui os thunks de dados do Redux (fetchNotes/createNote/updateNote/
 * deleteNote) por useQuery + useMutation. O slice Redux de notes sai do
 * store; a invalidação acontece por chave de query.
 */

/** Lista de notas do usuário autenticado (GET /api/notes). */
export function useNotes() {
  return useQuery({
    queryKey: queryKeys.notes.lists(),
    queryFn: () => api.get<Note[]>('/api/notes'),
  });
}

/** Criação de nota — invalida a lista após sucesso. */
export function useCreateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateNoteInput) => api.post<Note>('/api/notes', data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notes.all });
    },
  });
}

/** Atualização de nota — invalida a lista após sucesso. */
export function useUpdateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateNoteInput }) =>
      api.put<Note>(`/api/notes/${id}`, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notes.all });
    },
  });
}

/** Exclusão de nota — invalida a lista após sucesso. */
export function useDeleteNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/api/notes/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notes.all });
    },
  });
}
