import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { queryKeys } from '../services/queryKeys';
import type { DashboardData } from '../types/dashboard';

/**
 * ARC-01 — migração do dashboard agregado para TanStack Query.
 *
 * Substitui o thunk do Redux (fetchDashboard) por useQuery.
 * Qualquer consumidor simultâneo (hoje, apenas a página /dashboard)
 * compartilha o cache do QueryClientProvider global.
 */
export function useDashboardData() {
  return useQuery({
    queryKey: queryKeys.dashboard.data(),
    queryFn: () => api.get<DashboardData>('/api/dashboard'),
  })
}
