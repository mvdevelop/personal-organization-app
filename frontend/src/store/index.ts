import { configureStore } from '@reduxjs/toolkit';
import userPreferencesReducer from './slices/userPreferencesSlice';
import { preferencesMiddleware, initPreferences } from './preferencesMiddleware';

/**
 * ARC-01: o store Redux agora guarda apenas estado de UI/preferências
 * (userPreferences). Todos os domínios de dados (tasks, notes, habits,
 * goals, studies, domains, gamification, dashboard, analytics, ai,
 * aiSettings) foram migrados para o TanStack Query em main.tsx
 * (QueryClientProvider).
 */
export const store = configureStore({
  devTools: import.meta.env.DEV,

  reducer: {
    userPreferences: userPreferencesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(preferencesMiddleware),
})

// Initialize DOM-side effects (theme, font) from persisted preferences.
initPreferences(store)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
