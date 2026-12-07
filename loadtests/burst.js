/**
 * QA-06 — Cenário "burst": sobrecarga deliberada.
 *
 * O objetivo NÃO é medir percentis "bons" — é validar o comportamento
 * de proteção:
 *   - o `apiLimiter` (100 req/min/IP) deve responder 429, nunca 5xx;
 *   - o servidor não deve derrubar (crash) sob excesso;
 *   - após a rajada, o serviço volta a atender (cooldown no final).
 *
 * 30 VUs em rampa curta batem nos endpoints de leitura e confirmam o
 * teto. Use este cenário como teste de sanidade do rate limiting,
 * não como SLO (o SLO é o cenário steady.js).
 *
 * Uso:
 *   k6 run loadtests/burst.js
 *   K6_TARGET=http://localhost:3001 k6 run loadtests/burst.js
 */
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';
import { path, authHeaders } from './k6lib.js';

const http5xx = new Counter('http_5xx');
const http429 = new Counter('http_429');

export function afterResponse(_req, res) {
  if (res.status >= 500) http5xx.add(1);
  if (res.status === 429) http429.add(1);
}

export const options = {
  scenarios: {
    burst: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '15s', target: 30 }, // subida rápida
        { duration: '30s', target: 30 }, // pressão constante (supera o teto)
        { duration: '15s', target: 0 },   // esvaziar
      ],
    },
  },
  thresholds: {
    // Regra de ouro: nenhum 5xx durante a sobrecarga — o limiter tem que
    // segurar a carga antes do servidor quebrar.
    http_5xx: ['count=0'],
    // O cenário DEVE gerar 429 (senão o teto do limiter não foi testado)
    http_429: ['count>0'],
    // A latência das respostas que passaram não deve estourar absurdamente
    http_req_duration: ['p(99)<10000'],
  },
};

export default function () {
  const headers = authHeaders();

  // Mesma mistura de leitura do cenário steady, mas sem as pausas —
  // o que interessa aqui é o teto do apiLimiter.
  const dash = http.get(path('/api/dashboard'), headers);
  const habits = http.get(path('/api/habits'), headers);
  const gamif = http.get(path('/api/gamification/stats'), headers);

  check(dash, { 'dashboard aceito (<500)': (r) => r.status < 500 });
  check(habits, { 'habits aceito (<500)': (r) => r.status < 500 });
  check(gamif, { 'gamification aceito (<500)': (r) => r.status < 500 });

  sleep(0.1);
}
