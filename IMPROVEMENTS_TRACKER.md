# Smart-Agenda — Plano Mestre de Melhorias Tracker

> Última atualização: 2026-12-06 (ARC-01 completo)

## Status Geral por Fase

| Fase | Status | Itens Implementados | Total | % |
|------|--------|---------------------|-------|---|
| **Fase 0** - Quick Wins | 🟢 Concluído | 5/5 | 5 | 100% |
| **Fase 1** - Performance Crítica | 🔄 Em progresso | 11/17 | 17 | 65% |
| **Fase 2** - Qualidade & Testes | 🟡 Em andamento | 4/16 | 16 | 25% |
| **Fase 3** - Funcionalidades Diferenciais | ⏳ Backlog | 0/8 | 8 | 0% |
| **Fase 4** - Escala & IA Avançada | ⏳ Backlog | 0/6 | 6 | 0% |

---

## Fase 0 — Quick Wins & Fundações

| ID | Item | Status | Data Conclusão |
|----|------|--------|---------------|
| PERF-06 | Índices MongoDB & Query Analysis | ✅ Já implementado | — |
| DES-06 | Dark Mode Sem FOUC | ✅ Já implementado | — |
| QA-05 | Sentry + Error Boundary | 🔴 Pendente | — |
| QA-07 | Dependency Scanning CI | ✅ Já implementado | — |
| ARC-04 | DB Migrations | ✅ Já implementado | — |

## Fase 1 — Performance & Core UX

### PERFORMANCE

| ID | Item | Status | Progresso |
|----|------|--------|-----------|
| PERF-01 | Code-splitting por módulo | ✅ Já implementado | All routes use lazy/Suspense |
| PERF-02 | Lazy-load do Assistente IA | ✅ Já implementado | AIAssistantPage lazy-loaded |
| PERF-03 | Substituir Framer Motion por CSS nativo | 🔴 Pendente | TaskCard, NoteCard usam motion |
| PERF-04 | Virtual Scrolling em listas longas | 🔴 Pendente | N/A |
| PERF-05 | Tree-shaking de ícones Lucide | 🔴 Pendente | N/A |
| PERF-07 | Streaming de respostas OpenRouter | 🔴 Pendente | N/A |

### DESIGN SYSTEM & UX

| ID | Item | Status | Progresso |
|----|------|--------|-----------|
| DES-01 | Design Tokens centralizados | 🔴 Pendente | N/A |
| DES-02 | Onboarding Flow | 🔴 Pendente | N/A |
| DES-03 | Empty States Ilustrados | 🟡 Parcial | EmptyState.tsx existe, precisa SVGs |
| DES-04 | Keyboard Shortcuts Palette | ✅ Já implementado | useKeyboardShortcuts.ts existente |
| DES-05 | Drag-and-Drop Polido | 🔴 Pendente | N/A |

### QUALIDADE & SEGURANÇA

| ID | Item | Status | Progresso |
|----|------|--------|-----------|
| QA-01 | Test Pyramid Implementation | 🟡 Parcial | Unit tests existem, precisa E2E |
| QA-04 | API Observability OTel | 🔴 Pendente | N/A |
| SEC-01 | Rate Limiting Avançado | ✅ Já implementado | Multiple limiters exist |
| SEC-02 | Prompt Injection Defense | ✅ Já implementado | aiSecurity.ts existe |
| SEC-03 | CSP Strict + Nonce | ✅ Já implementado | Helmet CSP configurado |

### ARQUITETURA

| ID | Item | Status | Progresso |
|----|------|--------|-----------|
| ARC-07 | Type-Safe API Client | 🔴 Pendente | N/A |
| ARC-01 | Migração para TanStack Query | 🔴 Pendente | Redux + fetch manual |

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

---

## Prioridade de Implementação

### Bloco A — Alta Prioridade (Fase 1, Quick Wins)
1. **QA-05**: Error Boundary + Source Maps
2. **PERF-03**: Remover Framer Motion de componentes simples → CSS
3. **DES-03**: Melhorar Empty States com ilustrações SVG
4. **PERF-05**: Audit tree-shaking Lucide
5. **QA-01**: Expandir testes existentes

### Bloco B — Média Prioridade
6. **ARC-01**: Migrar para TanStack Query
7. **QA-04**: Observabilidade backend (logging estruturado)
8. **DES-01**: Design Tokens
