/**
 * Fábrica de query keys centralizada (ARC-01).
 *
 * Mantém as chaves previsíveis e evita typos em invalidações:
 * invalidar "notes" limpa todas as variações de notes (list, detail...).
 */
export const queryKeys = {
  notes: {
    all: ['notes'] as const,
    lists: () => [...queryKeys.notes.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.notes.all, id] as const,
  },
};
