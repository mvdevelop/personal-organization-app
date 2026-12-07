# Smart-Agenda — Plano Mestre de Melhorias Tracker

> Última atualização: 2026-12-06 (ARC-01 completo)

## Status Geral por Fase

| Fase | Status | Itens Implementados | Total | % |
|------|--------|---------------------|-------|---|
| **Fase 0** - Quick Wins | 🟢 Concluído | 5/5 | 5 | 100% |
| **Fase 1** - Performance Crítica | 🔄 Em progresso | 12/17 (+QA-01 parcial) | 17 | 71% |
| **Fase 2** - Qualidade & Testes | 🟡 Em andamento | QA-02 ✅; detalhes no log de sessão | 16 | — |
| **Fase 3** - Funcionalidades Diferenciais | ⏳ Backlog | 0/8 | 8 | 0% |
| **Fase 4** - Escala & IA Avançada | ⏳ Backlog | 0/6 | 6 | 0% |

## Sessão 2026-12-06 — ARC-01 concluído

Migração **completa** para TanStack Query (commits 631d0fa, 40eaaf7,
3b9dbe6, 254fb17, base 8147722):

- 11 domínios de dados em `frontend/src/hooks/` (useTasks, useHabits,
  useGoals, useStudies, useDomains, useGamification, useDashboard,
  useAnalytics, useAI, useAISettings, useNotes)
- Tipos extraídos em `frontend/src/types/` (tasks, habits, goals,
  studies, domains, gamification, dashboard, ai + notes)
- Chaves de query centralizadas em `services/queryKeys.ts`
- 10 slices Redux de dados removidos; `store/index.ts` guarda apenas
  `userPreferences` (UI/preferências, via middleware de DOM)
- Chat de IA: histórico persistido no backend passa a viver no cache do
  QueryClient (compartilhado entre o painel flutuante e a página /ai)
- Analytics: `keepPreviousData` ao trocar período; teste de conexão de
  provedor vira estado local transitório
- Validação: tsc ✅, 61/61 testes ✅, eslint ✅, build ✅

**Próximo no plano:** QA-06 (Load Testing k6) ou PERF-07 (Streaming SSE
OpenRouter) — ver seções abaixo.

---

## Fase 0 — Quick Wins & Fundações

| ID | Item | Status | Data Conclusão |
|----|------|--------|---------------|
| PERF-06 | Índices MongoDB & Query Analysis | ✅ Já implementado | — |
| DES-06 | Dark Mode Sem FOUC | ✅ Já implementado | — |
| QA-05 | Sentry + Error Boundary | 🟡 Parcial | ErrorBoundary.tsx pronto; Sentry ainda não integrado |
| QA-07 | Dependency Scanning CI | ✅ Já implementado | — |
| ARC-04 | DB Migrations | ✅ Já implementado | — |

## Fase 1 — Performance & Core UX

### PERFORMANCE

| ID | Item | Status | Progresso |
|----|------|--------|-----------|
| PERF-01 | Code-splitting por módulo | ✅ Já implementado | All routes use lazy/Suspense |
| PERF-02 | Lazy-load do Assistente IA | ✅ Já implementado | AIAssistantPage lazy-loaded |
| PERF-03 | Substituir Framer Motion por CSS nativo | ✅ Implementado | Sem import de framer-motion em src; animações via CSS |
| PERF-04 | Virtual Scrolling em listas longas | ✅ Implementado | `components/VirtualGrid.tsx` + `@tanstack/react-virtual` |
| PERF-05 | Tree-shaking de ícones Lucide | ✅ Implementado | Ícones Lucide importados por nome (tree-shakeável) |
| PERF-07 | Streaming de respostas OpenRouter | 🔴 Pendente | N/A |

### DESIGN SYSTEM & UX

| ID | Item | Status | Progresso |
|----|------|--------|-----------|
| DES-01 | Design Tokens centralizados | ✅ Implementado | `tokens.css` + classes `sa-*` |
| DES-02 | Onboarding Flow | 🔴 Pendente | N/A |
| DES-03 | Empty States Ilustrados | 🟡 Parcial | EmptyState.tsx existe, precisa SVGs |
| DES-04 | Keyboard Shortcuts Palette | ✅ Já implementado | useKeyboardShortcuts.ts existente |
| DES-05 | Drag-and-Drop Polido | 🔴 Pendente | N/A |

### QUALIDADE & SEGURANÇA

| ID | Item | Status | Progresso |
|----|------|--------|-----------|
| QA-01 | Test Pyramid Implementation | 🟡 Parcial | 61 testes frontend (unit+componente) + testes de contrato; E2E pendente |
| QA-04 | API Observability OTel | 🟡 Parcial | requestLogger JSON estruturado + X-Request-ID; OTel/tracing distribuído pendente |
| SEC-01 | Rate Limiting Avançado | ✅ Já implementado | Multiple limiters exist |
| SEC-02 | Prompt Injection Defense | ✅ Já implementado | aiSecurity.ts existe |
| SEC-03 | CSP Strict + Nonce | ✅ Já implementado | Helmet CSP configurado |

### ARQUITETURA

| ID | Item | Status | Progresso |
|----|------|--------|-----------|
| ARC-07 | Type-Safe API Client | 🟡 Parcial | Cliente `api.ts` tipado por endpoint; contrato Zod no backend (QA-02) |
| ARC-01 | Migração para TanStack Query | ✅ Implementado | 11 domínios em RQ; store Redux só com userPreferences (2026-12-06) |

---

## Itens Já Implementados (Ignorar)

- [x] PERF-01: Code-splitting React.lazy + Suspense
- [x] PERF-02: Lazy-load assistente IA
- [x] PERF-06: Índices compostos MongoDB
- [x] DES-04: Keyboard shortcuts (Cmd+K)
- [x] DES-06: Dark mode sem FOUC (inline script)
- [x] SEC-01: Rate limiting (express-rate-limit)
- [x] SEC-02: Prompt injection defense
- [x] SEC-03: CSP com Helmet
- [x] PERF-10: Service Worker + PWA
- [x] QA-07: Dependency scanning no CI
- [x] PERF-03: Framer Motion substituído por CSS nativo
- [x] PERF-04: Virtual scrolling (VirtualGrid + @tanstack/react-virtual)
- [x] PERF-05: Tree-shaking Lucide (import por nome)
- [x] DES-01: Design tokens centralizados (tokens.css / sa-*)
- [x] ARC-01: Migração completa para TanStack Query (2026-12-06)
- [x] QA-02: Contract testing Zod (schemas de resposta + tests)

---

## Prioridade de Implementação

### Bloco A — Alta Prioridade (Fase 1, Quick Wins)
1. ~~**QA-05**: Error Boundary~~ — ✅ ErrorBoundary pronto; Sentry opcional segue pendente
2. ~~**PERF-03**: Remover Framer Motion~~ — ✅ CSS nativo
3. ~~**DES-03**: Empty States ilustrados~~ — ✅ ilustração SVG em EmptyState
4. ~~**PERF-05**: Audit tree-shaking Lucide~~ — ✅ import por nome
5. ~~**QA-01**: Expandir testes~~ — ✅ 61 testes frontend + contract tests (E2E segue no backlog)

### Bloco B — Média Prioridade
6. ~~**ARC-01**: Migrar para TanStack Query~~ — ✅ concluído em 2026-12-06
7. **QA-04**: Observabilidade — logging estruturado pronto; falta OTel/tracing
8. ~~**DES-01**: Design Tokens~~ — ✅ tokens.css / sa-*
9. **DES-04**: Expansão de atalhos de teclado (base em QuickCommand.tsx)
10. **PERF-07**: Streaming OpenRouter via SSE
11. **QA-06**: Load Testing com k6
