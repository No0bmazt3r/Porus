# Deployment Stability TODO

## Now (Critical)

- [ ] Confirm Railway API service start command runs migrate + seed + API start.
- [ ] Confirm Railway cron service start command runs cron process.
- [ ] Confirm API and cron services use the same production database.
- [ ] Verify required Railway env vars:
  - [ ] WEB_ORIGIN
  - [ ] TRUST_PROXY=true
  - [ ] ALLOW_VERCEL_PREVIEW_ORIGINS=true
  - [ ] VERCEL_PREVIEW_SUFFIX=.vercel.app
  - [ ] WEB_ORIGINS (if extra domains are needed)
- [ ] Verify integrations are seeded in production.
- [ ] Verify API health endpoints:
  - [ ] GET /health returns 200
  - [ ] GET /health/ready returns 200
- [ ] Verify frontend can load integrations without CORS or 429 errors.

## This Week (Stability)

- [ ] Add uptime monitor for GET /health/ready.
- [ ] Add alerting for repeated 429 and CORS failures.
- [ ] Verify cron jobs execute on schedule in production logs.
- [ ] Run end-to-end smoke test:
  - [ ] Frontend loads
  - [ ] Integrations list appears
  - [ ] OAuth callback succeeds
  - [ ] API logs include request IDs
  - [ ] No recurring runtime errors
- [ ] Verify frontend/backend deploy workflows are fully automated.

## Later (Hardening)

- [ ] Add cron heartbeat endpoint/status signal.
- [ ] Add rollback runbook for failed deploys.
- [ ] Add incident playbook:
  - [ ] CORS failures
  - [ ] Migration failures
  - [ ] Rate-limit spikes
- [ ] Add CI env sanity check for required production variables.
- [ ] Add synthetic monitor for integrations catalog endpoint from frontend origin.

## Security (Do ASAP)

- [ ] Rotate exposed secrets:
  - [ ] Database credentials
  - [ ] Instagram app secret
  - [ ] Token encryption key
  - [ ] Storage access keys
- [ ] Update Railway and Vercel env vars with rotated values.
- [ ] Revoke old credentials.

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
