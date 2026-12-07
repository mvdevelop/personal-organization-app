import { useQueries, useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { api } from '../services/api';
import { queryKeys } from '../services/queryKeys';
import type {
  AnalyticsPeriod,
  TrendsResponse,
  HabitAnalyticsResponse,
  StudyAnalyticsResponse,
  ProductivityMetrics,
} from '../types/analytics';

/**
 * ARC-01 — migração de analytics para TanStack Query.
 *
 * Substitui os thunks do Redux (fetchTrends/fetchHabitAnalytics/
 * fetchStudyAnalytics/fetchMetrics) por queries parametrizadas pelo
 * período. keepPreviousData mantém os gráficos visíveis enquanto um
 * novo período carrega.
 */

export function useAnalyticsTrends(period: AnalyticsPeriod) {
  return useQuery({
    queryKey: queryKeys.analytics.trends(period),
    queryFn: () => api.get<TrendsResponse>(`/api/analytics/trends?period=${period}`),
    placeholderData: keepPreviousData,
  })
}

export function useHabitAnalytics(period: AnalyticsPeriod) {
  return useQuery({
    queryKey: queryKeys.analytics.habits(period),
    queryFn: () => api.get<HabitAnalyticsResponse>(`/api/analytics/habits?period=${period}`),
    placeholderData: keepPreviousData,
  })
}

export function useStudyAnalytics(period: AnalyticsPeriod) {
  return useQuery({
    queryKey: queryKeys.analytics.studies(period),
    queryFn: () => api.get<StudyAnalyticsResponse>(`/api/analytics/studies?period=${period}`),
    placeholderData: keepPreviousData,
  })
}

export function useProductivityMetrics(period: AnalyticsPeriod) {
  return useQuery({
    queryKey: queryKeys.analytics.metrics(period),
    queryFn: () => api.get<ProductivityMetrics>(`/api/analytics/metrics?period=${period}`),
    placeholderData: keepPreviousData,
  })
}

export interface AnalyticsQueries {
  trends: TrendsResponse | undefined
  habits: HabitAnalyticsResponse | undefined
  studies: StudyAnalyticsResponse | undefined
  metrics: ProductivityMetrics | undefined
  loading: boolean
  error: unknown
}

/**
 * As quatro views de analytics em um único hook — substitui o thunk
 * fetchAllAnalytics. A primeira carga tem loading; trocas de período
 * mantêm os dados anteriores graças a keepPreviousData.
 */
export function useAnalytics(period: AnalyticsPeriod): AnalyticsQueries {
  const [trendsQ, habitsQ, studiesQ, metricsQ] = useQueries({
    queries: [
      { queryKey: queryKeys.analytics.trends(period), queryFn: () => api.get<TrendsResponse>(`/api/analytics/trends?period=${period}`), placeholderData: keepPreviousData },
      { queryKey: queryKeys.analytics.habits(period), queryFn: () => api.get<HabitAnalyticsResponse>(`/api/analytics/habits?period=${period}`), placeholderData: keepPreviousData },
      { queryKey: queryKeys.analytics.studies(period), queryFn: () => api.get<StudyAnalyticsResponse>(`/api/analytics/studies?period=${period}`), placeholderData: keepPreviousData },
      { queryKey: queryKeys.analytics.metrics(period), queryFn: () => api.get<ProductivityMetrics>(`/api/analytics/metrics?period=${period}`), placeholderData: keepPreviousData },
    ],
  })

  const error = trendsQ.error ?? habitsQ.error ?? studiesQ.error ?? metricsQ.error
  const loading = trendsQ.isPending || habitsQ.isPending || studiesQ.isPending || metricsQ.isPending

  return {
    trends: trendsQ.data,
    habits: habitsQ.data,
    studies: studiesQ.data,
    metrics: metricsQ.data,
    loading,
    error,
  }
}

export function useAnalyticsClient() {
  const queryClient = useQueryClient()
  return {
    /** Limpa o cache de analytics (ex.: ao trocar de usuário). */
    clear: () => void queryClient.removeQueries({ queryKey: queryKeys.analytics.all }),
  }
}
