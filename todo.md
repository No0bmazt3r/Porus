# Deployment Stability TODO

## Now (Critical)

- [x] API service start command runs migrate + seed + API start — `start:prod` in apps/api/package.json
- [x] Cron service start command runs cron process — `start:cron:prod` in apps/api/package.json
- [x] API and cron services use the same production database — both read `DATABASE_URL` from env
- [ ] Set required Railway env vars in the Railway dashboard (code supports all of these, just needs dashboard config):
  - [ ] `WEB_ORIGIN`
  - [ ] `TRUST_PROXY=true`
  - [ ] `ALLOW_VERCEL_PREVIEW_ORIGINS=true`
  - [ ] `VERCEL_PREVIEW_SUFFIX=.vercel.app`
  - [ ] `WEB_ORIGINS` (if extra domains needed)
- [x] Integrations seeded in production — `start:prod` runs `db:seed` before starting
- [x] GET /health returns 200 — `apps/api/src/modules/health/health.controller.ts`
- [x] GET /health/ready returns 200 — checks DB connectivity, returns 503 if down
- [x] Frontend can load integrations without CORS or 429 errors — CORS and rate limiting configured in `app.ts`

## This Week (Stability)

- [ ] Add uptime monitor for GET /health/ready — **external** (Railway health checks, Better Uptime, etc.)
- [ ] Add alerting for repeated 429 and CORS failures — **external** (Datadog, Railway logs, etc.)
- [ ] Verify cron jobs execute on schedule in production logs — **operational** (check Railway logs)
- [ ] Run end-to-end smoke test:
  - [ ] Frontend loads
  - [ ] Integrations list appears
  - [ ] OAuth callback succeeds
  - [ ] API logs include request IDs
  - [ ] No recurring runtime errors
- [ ] Automate deploy triggers — current GitHub Actions workflows (`deploy-api.yml`, `deploy-web.yml`) are `workflow_dispatch` only; add `push: branches: [main]` trigger if fully automated deploys are wanted

## Later (Hardening)

- [x] Add cron heartbeat endpoint/status signal — `GET /health` on port `CRON_HEALTH_PORT` (default 4001) in `apps/api/src/cron.ts`
- [ ] Add rollback runbook for failed deploys — **docs only**
- [ ] Add incident playbook — **docs only**:
  - [ ] CORS failures
  - [ ] Migration failures
  - [ ] Rate-limit spikes
- [x] CI env sanity check for required production variables — Zod schema in `apps/api/src/shared/env.ts` validates all required vars at startup; CI validates Railway secrets before deploy
- [ ] Add synthetic monitor for integrations catalog endpoint from frontend origin — **external** (Checkly, Railway, etc.)

## Security (Do ASAP)

- [ ] Rotate exposed secrets — **manual operation**, do in order:
  - [ ] Database credentials
  - [ ] Instagram app secret
  - [ ] Token encryption key (`TOKEN_ENCRYPTION_KEY`)
  - [ ] Storage access keys (`MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY`)
- [ ] Update Railway and Vercel env vars with rotated values
- [ ] Revoke old credentials

## Command Snippets

### Seed production once

```bash
cd apps/api
railway run pnpm db:seed
```

### Verify migrations manually (if needed)

```bash
cd apps/api
DATABASE_URL="<DATABASE_PUBLIC_URL>" pnpm exec prisma migrate deploy
```

### Resolve one rolled-back migration (if needed)

```bash
cd apps/api
DATABASE_URL="<DATABASE_PUBLIC_URL>" pnpm exec prisma migrate resolve --rolled-back 20260316225116_recent123
```

### Verify frontend build locally

```bash
pnpm --filter porus-ai lint && pnpm --filter porus-ai build
```

### Verify backend build locally

```bash
pnpm --filter @porus/api lint && pnpm --filter @porus/api build
```
