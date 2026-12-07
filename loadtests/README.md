# QA-06 — Testes de Carga (k6)

Suite de load testing contra a API do OrgApp. Os scripts vivem em
JavaScript ES (import/export), compatível com k6 v0.5x.

## Cenários

| Script | Propósito | Sinais de "passou" |
|--------|-----------|--------------------|
| `steady.js` | Uso realista, **abaixo** do teto de rate limit | `http_5xx: count=0`, p95 < 1,5 s, quase nenhum 429 |
| `burst.js` | Sobrecarga deliberada — valida o `apiLimiter` | `http_5xx: count=0` E `http_429: count>0` (o teto existe) |

Os dois usam `k6lib.js` (alvo + autenticação).

## Pré-requisitos

1. **k6 instalado** (binário, não npm):
   - Windows: `winget install LoadImpact.k6` ou `choco install k6`
   - macOS: `brew install k6`
   - Linux: `apt install k6` / binário oficial
2. **Backend subido** com `NODE_ENV=development`:
   ```bash
   cd backend && npm run dev
   ```
3. **MongoDB local** para o cenário de escrita (tarefas/check-ins):
   ```bash
   docker run -d -p 27017:27017 --name mongo mongo:7
   ```
   Sem Mongo, as leituras funcionam (via token dev), mas as escritas
   retornam 5xx — nesse caso rode só a leitura: `k6 run --include-system-metrics=false loadtests/steady.js`
   não isola grupos; a recomendação é subir o Mongo.

## Autenticação

- **Por padrão** o k6 obtém um token via `POST /api/dev/login` (rota
  dev, dispensa MongoDB e não contamina o rate-limit de `/auth/login`,
  que é de 10 tentativas / 15 min — o cenário precisaria de um usuário
  de cada VU).
- Para autenticar como um usuário real, exporte o token:
  ```bash
  K6_AUTH_TOKEN="<jwt>" k6 run loadtests/steady.js
  ```

## Execução

```bash
# Cenário steady (default: 5 VUs, 3 min, alvo localhost:3001)
k6 run loadtests/steady.js

# Ajustar alvo, pausa entre iterações e duração
K6_TARGET=http://localhost:3001 K6_SLEEP_S=60 k6 run loadtests/steady.js

# Cenário burst (valida o rate limiter: 30 VUs, ~60 s)
k6 run loadtests/burst.js

# Saída em JSON/HTML para anexar em relatório
k6 run --out json=carga.json loadtests/steady.js
```

Atalhos equivalentes no `package.json` raiz: `npm run loadtest`
(steady) e `npm run loadtest:burst`.

## Por que "steady" não pode ser "muita carga"

O backend aplica `apiLimiter` = **100 req/min por IP**
(`backend/src/middleware/rateLimiter.ts`) e o k6 origina tudo de um
único IP. A dimensão do cenário steady é:

```
execInstances(5 VUs) × pedidos/iteração(~10) / (tempo_iteração + SLEEP_S)
```

Com `SLEEP_S = 34 s` (default) a taxa total fica ~80 req/min — abaixo
do teto —, então as métricas de latência medem o servidor, não o
limiter. Se você subir `execInstances` ou reduzir `K6_SLEEP_S`, os
429 aparecem e o cenário deixa de ser "steady" (use `burst.js`
nessa intenção).

## Como ler o resultado

- **`http_req_duration p(95)`** — latência percentil; SLO do cenário
  steady: < 1,5 s (backend local; < 500 ms é esperado sem Mongo lento).
- **`http_5xx`** — qualquer 5xx quebra o threshold em steady; em
  burst também deve zerar (o limiter protege).
- **`http_429`** — esperado: ~0 em steady; >0 obrigatório em burst.
  Se burst não gerar 429, o limite do `apiLimiter` não foi atingido
  (aumente os VUs/duração).
- **`http_req_failed`** — erros de rede/timeouts; deve permanecer
  próxima de 0 em steady.

## CI

`.github/workflows/loadtest.yml` roda a suite contra um backend real
(Node + MongoDB service) a cada PR em `main` e também manualmente
(`workflow_dispatch`). Falha o pipeline se qualquer threshold for
violado.
