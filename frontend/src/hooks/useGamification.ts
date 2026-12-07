import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { queryKeys } from '../services/queryKeys';
import type { GamificationStats } from '../types/gamification';

/**
 * ARC-01 — migração de gamificação para TanStack Query.
 *
 * Substitui o thunk do Redux (fetchGamificationStats) por useQuery.
 * A instância flutuante e a página /gamification compartilham o cache
 * do QueryClientProvider global — uma única carga para as duas.
 */
export function useGamificationStats() {
  return useQuery({
    queryKey: queryKeys.gamification.stats(),
    queryFn: () => api.get<GamificationStats>('/api/gamification/stats'),
  })
}
