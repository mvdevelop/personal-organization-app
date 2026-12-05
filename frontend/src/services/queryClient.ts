import { QueryClient } from '@tanstack/react-query';

/**
 * TanStack Query — client global da aplicação.
 *
 * ARC-01: migração gradual dos thunks de dados do Redux para
 * React Query. Os slices Redux mantidos por ora tratam UI/preferences;
 * dados de domínio vão migrando slice a slice (piloto: Notes).
 *
 * Configuração:
 * - retry: 1 — uma tentativa extra para falhas transitórias; a camada
 *   offline (syncQueue) cuida do restante.
 * - staleTime: 30s — evita requisições em cascata ao alternar abas,
 *   sem sacrificar a atualização do dashboard.
 * - refetchOnWindowFocus: default (true) — mantém dados frescos ao
 *   reenfocar a página.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30 * 1000,
    },
    mutations: {
      retry: 0,
    },
  },
});
