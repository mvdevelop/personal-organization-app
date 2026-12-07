/**
 * QA-06 — helpers compartilhados dos testes de carga k6.
 *
 * Alvo e autenticação:
 * - K6_TARGET      base URL da API (default: http://localhost:3001)
 * - K6_AUTH_TOKEN  Bearer token. Se ausente, resolve via /api/dev/login
 *                  (modo dev, sem MongoDB) uma única vez por processo.
 *
 * O token é cacheado em módulo para reutilizar entre iterações e
 * cenários do mesmo VU — evita martelar /api/auth/login (que tem
 * rate-limit de 10/15min) e /api/dev/login em cada iteração.
 */
import http from 'k6/http';

export function getTarget() {
  return __ENV.K6_TARGET || 'http://localhost:3001';
}

export function path(p) {
  return `${getTarget()}${p}`;
}

let _token;

/** Retorna um Bearer token válido (env ou dev-login), cacheado. */
export function ensureToken() {
  if (_token) return _token;
  if (__ENV.K6_AUTH_TOKEN) {
    _token = __ENV.K6_AUTH_TOKEN;
    return _token;
  }
  const res = http.post(path('/api/dev/login'), JSON.stringify({}), {
    headers: { 'Content-Type': 'application/json' },
  });
  const parsed = JSON.parse(res.body || '{}');
  if (!parsed.token) {
    throw new Error(
      `Sem token de auth (status ${res.status}). Defina K6_AUTH_TOKEN ` +
        'ou rode contra o backend em modo dev (permite /api/dev/login).',
    );
  }
  _token = parsed.token;
  return _token;
}

/** Headers autenticados prontos para reuso. */
export function authHeaders(extra = {}) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${ensureToken()}`,
    ...extra,
  };
}
