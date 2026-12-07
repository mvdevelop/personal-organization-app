import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { queryKeys } from '../services/queryKeys';
import type {
  AISettings,
  AIProviderConfig,
  AIProviderType,
  SaveProviderInput,
  TestConnectionInput,
  TestConnectionResult,
} from '../types/ai';

/**
 * ARC-01 — migração das configurações de IA para TanStack Query.
 *
 * Substitui os thunks do Redux (fetchAISettings/saveProviderConfig/
 * deleteProvider/testProviderConnection) por useQuery + useMutation.
 * O resultado do teste de conexão é estado transitório do componente,
 * não do cache global.
 */

/** Configurações de provedores (GET /api/ai/settings). */
export function useAISettings() {
  return useQuery({
    queryKey: queryKeys.aiSettings.settings(),
    queryFn: () => api.get<AISettings>('/api/ai/settings'),
  })
}

/** Salva/ativa/desativa um provedor (POST /api/ai/settings/provider). */
export function useSaveProviderConfig() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: SaveProviderInput) =>
      api.post<{ message: string; provider: AIProviderConfig }>('/api/ai/settings/provider', data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.aiSettings.all })
    },
  })
}

/** Remove um provedor (DELETE /api/ai/settings/provider/:type). */
export function useDeleteProvider() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (type: AIProviderType) =>
      api.delete<void>(`/api/ai/settings/provider/${type}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.aiSettings.all })
    },
  })
}

/** Testa a conexão de um provedor (POST /api/ai/settings/test-connection). */
export function useTestProviderConnection() {
  return useMutation({
    mutationFn: (data: TestConnectionInput) =>
      api.post<TestConnectionResult>('/api/ai/settings/test-connection', data),
  })
}
