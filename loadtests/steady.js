/**
 * QA-06 — Cenário "steady": uso realista, ABAIXO do teto de rate-limit.
 *
 * Espelha o que o app faz de verdade (pós-ARC-01, TanStack Query):
 *  - GET /api/dashboard (agregado do painel)
 *  - Fan-out paralelo: /api/habits, /api/habits/streaks, /api/gamification/stats
 *  - Analytics: trends + metrics
 *  - CRUD de tarefas + check-in de hábito (caminho de escrita com CSRF)
 *
 * Dimensionamento (importante): o backend aplica `apiLimiter` =
 * 100 req/min por IP (backend/src/middleware/rateLimiter.ts) e o k6
 * envia tudo de um único IP (127.0.0.1). Para medir percentis "limpos"
 * sem estourar o teto, a taxa TOTAL precisa ficar em ~90 req/min:
 *
 *   5 VUs × ~8 req/iteração / (tempo de iteração + SLEEP_S)
 *
 * Com SLEEP_S = 34 s → ~5 VUs × 0.25 req/s ≈ 75 req/min. Ajuste os dois
 * números juntos se mudar o número de VUs ou a duração.
 *
 * Pré-requisitos: backend subido em NODE_ENV=development e MongoDB
 * local no ar (as escritas usam o Mongoose). Sem Mongo, o cenário de
 * escrita retorna 500 — o de leitura continua válido.
 *
 * Uso:
 *   k6 run loadtests/steady.js
 *   K6_TARGET=http://localhost:3001 k6 run loadtests/steady.js
 *   K6_AUTH_TOKEN=<jwt> K6_SLEEP_S=60 k6 run loadtests/steady.js
 */
import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Counter } from 'k6/metrics';
import { path, authHeaders } from './k6lib.js';

// Contadores de saúde: distinguem "o servidor quebrou" (5xx) de
// "estouramos o rate-limit" (429), que em steady NÃO deve acontecer.
const http5xx = new Counter('http_5xx');
const http429 = new Counter('http_429');

/** Pausa entre iterações (s). Mantém a taxa total sob o apiLimiter. */
const SLEEP_S = Number(__ENV.K6_SLEEP_S) || 34;

export function afterResponse(_req, res) {
  if (res.status >= 500) http5xx.add(1);
  if (res.status === 429) http429.add(1);
}

export const options = {
  scenarios: {
    steady: {
      exec: 'steadyIteration',
      duration: '3m',
      execInstances: 5,
    },
  },
  thresholds: {
    // Latência p95 agregada abaixo de 1,5 s (backend local; <1 s ideal)
    http_req_duration: ['p(95)<1500'],
    // Nenhum 5xx sob uso normal
    http_5xx: ['count=0'],
    // Se 429 aparecer em steady, o dimensionamento estourou o limiter
    http_429: ['count<5'],
  },
};

function writeHeaders() {
  const headers = authHeaders();
  // 1. GET /api/csrf-token emite o token no corpo E no cookie csrf_token
  const res = http.get(path('/api/csrf-token'), headers);
  const token = JSON.parse(res.body || '{}').csrfToken || '';
  // k6 não guarda jar de cookies: devolvemos o cookie manualmente para o
  // double-submit do backend validar cookie + header.
  return { ...headers, 'x-csrf-token': token, Cookie: `csrf_token=${token}` };
}

export function steadyIteration() {
  const headers = authHeaders();
  const id = Date.now().toString(36) + '-' + __ITER;

  group('Leitura (dashboard)', () => {
    const dash = http.get(path('/api/dashboard'), headers);
    check(dash, {
      'dashboard 200': (r) => r.status === 200,
    });

    // Fan-out paralelo — mesmo padrão que o TanStack Query faz ao montar o painel
    const [habits, streaks, gamif] = Promise.all([
      http.get(path('/api/habits'), headers),
      http.get(path('/api/habits/streaks'), headers),
      http.get(path('/api/gamification/stats'), headers),
    ]);
    check(habits, { 'habits 200': (r) => r.status === 200 });
    check(streaks, { 'streaks 200': (r) => r.status === 200 });
    check(gamif, { 'gamification 200': (r) => r.status === 200 });
  });

  group('Analytics', () => {
    const [trends, metrics] = Promise.all([
      http.get(path('/api/analytics/trends?period=30d'), headers),
      http.get(path('/api/analytics/metrics?period=30d'), headers),
    ]);
    check(trends, { 'trends 200': (r) => r.status === 200 });
    check(metrics, { 'metrics 200': (r) => r.status === 200 });
  });

  group('Escrita (tarefas + CSRF)', () => {
    const wHeaders = writeHeaders();
    const created = http.post(
      path('/api/tasks'),
      JSON.stringify({ title: `carga ${id}`, priority: 'medium' }),
      wHeaders,
    );
    check(created, { 'POST /tasks 201': (r) => r.status === 201 });
    const taskId = JSON.parse(created.body || '{}').id;

    if (taskId) {
      const toggled = http.patch(
        path(`/api/tasks/${taskId}/toggle`),
        JSON.stringify({}),
        wHeaders,
      );
      check(toggled, { 'PATCH toggle 200': (r) => r.status === 200 });

      const removed = http.delete(path(`/api/tasks/${taskId}`), null, wHeaders);
      check(removed, {
        'DELETE /tasks 2xx/4xx (já inexistente ok)': (r) => r.status < 500,
      });
    }
  });

  group('Check-in de hábito', () => {
    const habitsRes = http.get(path('/api/habits'), headers);
    const habits = JSON.parse(habitsRes.body || '[]');
    if (habits.length > 0) {
      const wHeaders = writeHeaders();
      const log = http.post(
        path('/api/habits/logs'),
        JSON.stringify({
          habitId: habits[0].id,
          date: new Date().toISOString().slice(0, 10),
        }),
        wHeaders,
      );
      check(log, { 'POST /habits/logs < 500': (r) => r.status < 500 });
    }
  });

  // Pausa entre iterações (perfil de usuário real + respeita apiLimiter)
  sleep(SLEEP_S);
}
