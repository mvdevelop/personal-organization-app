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
  tasks: {
    all: ['tasks'] as const,
    lists: () => [...queryKeys.tasks.all, 'list'] as const,
    list: (params: { filter?: string; search?: string }) =>
      [...queryKeys.tasks.lists(), { filter: params.filter ?? 'all', search: params.search ?? '' }] as const,
  },
  habits: {
    all: ['habits'] as const,
    lists: () => [...queryKeys.habits.all, 'list'] as const,
    logs: (params: { start?: string; end?: string }) =>
      [...queryKeys.habits.all, 'logs', { start: params.start ?? '', end: params.end ?? '' }] as const,
    streaks: () => [...queryKeys.habits.all, 'streaks'] as const,
  },
  goals: {
    all: ['goals'] as const,
    lists: () => [...queryKeys.goals.all, 'list'] as const,
    list: (params: { status?: string; type?: string }) =>
      [...queryKeys.goals.lists(), { status: params.status ?? '', type: params.type ?? '' }] as const,
  },
  studies: {
    all: ['studies'] as const,
    subjects: () => [...queryKeys.studies.all, 'subjects'] as const,
    sessions: (params: { start?: string; end?: string }) =>
      [...queryKeys.studies.all, 'sessions', { start: params.start ?? '', end: params.end ?? '' }] as const,
  },
  domains: {
    all: ['domains'] as const,
    lists: () => [...queryKeys.domains.all, 'list'] as const,
  },
  gamification: {
    all: ['gamification'] as const,
    stats: () => [...queryKeys.gamification.all, 'stats'] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
    data: () => [...queryKeys.dashboard.all, 'data'] as const,
  },
  analytics: {
    all: ['analytics'] as const,
    trends: (period: string) => [...queryKeys.analytics.all, 'trends', period] as const,
    habits: (period: string) => [...queryKeys.analytics.all, 'habits', period] as const,
    studies: (period: string) => [...queryKeys.analytics.all, 'studies', period] as const,
    metrics: (period: string) => [...queryKeys.analytics.all, 'metrics', period] as const,
  },
  ai: {
    all: ['ai'] as const,
    history: () => [...queryKeys.ai.all, 'history'] as const,
    briefing: () => [...queryKeys.ai.all, 'briefing'] as const,
    suggestions: () => [...queryKeys.ai.all, 'suggestions'] as const,
  },
  aiSettings: {
    all: ['aiSettings'] as const,
    settings: () => [...queryKeys.aiSettings.all, 'settings'] as const,
  },
};
