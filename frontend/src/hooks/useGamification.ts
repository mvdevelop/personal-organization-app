import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { queryKeys } from '../services/queryKeys';
import type { GamificationStats } from '../types/gamification';

/**
 * ARC-01 — migração de gamificação para TanStack Query.
 *
 * Substitui o thunk do Redux (fetchGamificationStats) por useQuery.
 *
 * shared: mantido em todas as instâncias simultâneas (painel do
 * dashboard + painel dedicado) para compartilhar a carga.
 */
export function useGamificationStats() {
  return useQuery({
    queryKey: queryKeys.gamification.stats(),
    queryFn: () => api.get<GamificationStats>('/api/gamification/stats'),
  })
}
