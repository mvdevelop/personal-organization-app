import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { queryKeys } from '../services/queryKeys';
import type { Domain } from '../types/domains';

/**
 * ARC-01 — migração de domínios para TanStack Query.
 *
 * Substitui os thunks do Redux (fetchDomains/seedDomains) por
 * useQuery + useMutation.
 */

/** Lista de domínios (GET /api/domains). */
export function useDomains() {
  return useQuery({
    queryKey: queryKeys.domains.lists(),
    queryFn: () => api.get<Domain[]>('/api/domains'),
  })
}

/** Seed de domínios (POST /api/domains/seed) — invalida a lista. */
export function useSeedDomains() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.post<Domain[]>('/api/domains/seed'),
    onSuccess: (domains) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.domains.all })
      void queryClient.setQueryData(queryKeys.domains.lists(), domains)
    },
  })
}
