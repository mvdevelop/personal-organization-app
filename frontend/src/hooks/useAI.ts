import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { queryKeys } from '../services/queryKeys';
import type {
  AIHistory,
  AIChatResponse,
  ChatMessage,
  DailyBriefing,
  TaskSuggestions,
} from '../types/ai';

/**
 * ARC-01 — migração do chat de IA para TanStack Query.
 *
 * O backend persiste o histórico por usuário, então as mensagens ficam
 * no cache de query (compartilhado entre a instância flutuante e a
 * página /ai) em vez de um slice Redux.
 *
 * - useAIHistory: GET /api/ai/history
 * - useSendMessage: POST /api/ai/chat (append otimista + invalidação)
 * - useClearAIHistory: DELETE /api/ai/history
 * - useDailyBriefing / useTaskSuggestions: chamadas pontuais GET
 */

/** Histórico de conversas do usuário (GET /api/ai/history). */
export function useAIHistory() {
  return useQuery({
    queryKey: queryKeys.ai.history(),
    queryFn: () => api.get<AIHistory>('/api/ai/history'),
  })
}

/**
 * Envia mensagem no chat. A mensagem do usuário entra no cache de
 * forma otimista; após a resposta, o histórico é invalidado para
 * sincronizar com o que o backend persistiu.
 */
export function useSendMessage() {
  const queryClient = useQueryClient()
  const historyKey = queryKeys.ai.history()

  return useMutation({
    mutationFn: (message: string) => api.post<AIChatResponse>('/api/ai/chat', { message }),

    onMutate: async (message) => {
      await queryClient.cancelQueries({ queryKey: historyKey })
      const previous = queryClient.getQueryData<AIHistory>(historyKey)
      if (previous) {
        const optimistic: ChatMessage = {
          role: 'user',
          content: message,
          timestamp: new Date().toISOString(),
        }
        queryClient.setQueryData<AIHistory>(historyKey, {
          ...previous,
          messages: [...previous.messages, optimistic],
        })
      }
      return { previous }
    },

    onError: (_err, _message, context) => {
      if (context?.previous) {
        queryClient.setQueryData<AIHistory>(historyKey, context.previous)
      }
    },

    onSuccess: (response) => {
      const current = queryClient.getQueryData<AIHistory>(historyKey)
      if (current) {
        const assistant: ChatMessage = {
          role: 'assistant',
          content: response.response,
          timestamp: new Date().toISOString(),
        }
        queryClient.setQueryData<AIHistory>(historyKey, {
          ...current,
          messages: [...current.messages, assistant],
        })
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.ai.all })
    },
  })
}

/**
 * Empilha uma mensagem no cache local de histórico de forma otimista —
 * usado pelos fluxos de briefing/sugestões que empilham a mensagem do
 * usuário e a resposta localmente (essas chamadas GET não persistem no
 * backend, então não há invalidação que as adicione por conta).
 */
export function useAppendAIMessage() {
  const queryClient = useQueryClient()
  const historyKey = queryKeys.ai.history()

  return (message: ChatMessage) => {
    const current = queryClient.getQueryData<AIHistory>(historyKey)
    queryClient.setQueryData<AIHistory>(historyKey, {
      messages: [...(current?.messages ?? []), message],
    })
  }
}

/** Limpa o histórico (DELETE /api/ai/history) — esvazia o cache local. */
export function useClearAIHistory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      await api.delete<void>('/api/ai/history')
    },
    onSuccess: () => {
      queryClient.setQueryData<AIHistory>(queryKeys.ai.history(), { messages: [] })
    },
  })
}

/** Briefing diário (GET /api/ai/daily-briefing) — chamada pontual. */
export function useDailyBriefing() {
  return useMutation({
    mutationFn: () => api.get<DailyBriefing>('/api/ai/daily-briefing'),
  })
}

/** Sugestões de tarefas (GET /api/ai/suggest-tasks) — chamada pontual. */
export function useTaskSuggestions() {
  return useMutation({
    mutationFn: () => api.get<TaskSuggestions>('/api/ai/suggest-tasks'),
  })
}
