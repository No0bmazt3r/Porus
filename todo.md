# Refactor Roadmap

This codebase is architecturally sound but operationally fragile. Fix the
fragility before chasing patterns. Phases unblock each other in order.

Full plan and rationale: `/home/sharvin/.claude/plans/alright-so-scan-this-starry-codd.md`

## Phase 0 — Stop the bleeding (this week)

- [ ] Rotate exposed secrets: DB creds, `INSTAGRAM_APP_SECRET`, `TOKEN_ENCRYPTION_KEY`, `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY`
- [ ] Update Railway + Vercel env vars with rotated values
- [ ] Decide explicitly: rotate `TOKEN_ENCRYPTION_KEY` now (only safe with no real connections) OR defer to Phase 5 with key-id rotation
- [ ] Remove `porus_backup.dump` from working tree AND git history; add `*.dump` to `.gitignore`
- [ ] Delete `apps/web/pnpm-lock.yaml`; reinstall from root; commit single lockfile
- [ ] Add CI guard that fails on any nested `pnpm-lock.yaml`
- [ ] Replace `x-user-plan` header read in `apps/api/src/middleware/auth.ts:29-36` with Clerk JWT public-metadata claim or DB lookup; default to lowest plan
- [ ] Add `.env.example` for `apps/api/` and `apps/web/` derived from `apps/api/src/shared/env.ts`

## Phase 1 — Foundations (weeks 1-2)

Backend
- [ ] `apps/api/src/runtime/container.ts` — manual DI factory; consumed by `app.ts`, `cron.ts`, `runtime/background.ts`
- [ ] Refactor 8 strategies in `apps/api/src/workers/strategies/` to receive deps from container
- [ ] `apps/api/src/shared/db/with-transaction.ts` — wrap multi-write flows
- [ ] Wrap scheduler processor (`scheduled-post.processor.ts:101-115`) in a transaction
- [ ] Add `pino` + `pino-http`; `apps/api/src/shared/logger.ts`; replace all 43 `console.*` calls
- [ ] Replace silent `.catch(() => {})` with logged error handling

Frontend
- [ ] `apps/web/src/shared/query-keys.ts` — hierarchical query-key factory; migrate hooks
- [ ] Run `knip --fix`; clear 48 unused files / 8 unused exports / 2 unused deps; add `knip` to lint script
- [ ] Convert heavy routes to `createLazyFileRoute`: dashboard, settings/integrations, library, scheduler

## Phase 2 — Consolidate duplication (weeks 2-4)

- [ ] `apps/web/src/features/settings/integrations/types/provider-descriptor.ts` — one descriptor per platform
- [ ] Adopt existing `connected-provider-card.tsx` / `connected-provider-row.tsx`
- [ ] Generic `useProviderConnections` and `useProviderConnectionActions`
- [ ] Delete 16 `*-connection-{card,row}.tsx` files
- [ ] Replace 24 per-platform `api/{get,disconnect,set-primary}-*.ts` with one `api/provider-connections.ts`
- [ ] Decompose `connected-accounts.tsx` (484 lines) into Container + View
- [ ] Fix missing `alt` attributes here, in one place
- [ ] `apps/api/src/workers/strategies/base-strategy.ts` — shared scaffold; trim per-platform boilerplate

## Phase 3 — Validation & safety (weeks 3-5)

- [ ] `apps/api/src/shared/http/validate.ts` — Zod request middleware
- [ ] `*.schemas.ts` next to every controller; no service touches raw `req.*`
- [ ] `packages/types/` workspace package; move DTOs out of `apps/api/src/shared/dtos`
- [ ] Consume `@porus/types` from `apps/web`; delete duplicated frontend types
- [ ] Fix `packages/config`: add root `package.json` with exports OR delete
- [ ] `.github/workflows/ci.yml` — typecheck, lint, test, build on PR
- [ ] Add `push: branches: [main]` trigger to `deploy-api.yml` and `deploy-web.yml`
- [ ] Expand `turbo.json` with `test`, `typecheck`, proper inputs/outputs

## Phase 4 — Tests (weeks 4-8)

- [ ] Vitest unit tests: token cipher, transaction wrapper, scheduler processor
- [ ] Per-strategy publish success + retry tests (mock platform clients)
- [ ] Backend integration tests against Postgres testcontainer
- [ ] Frontend unit tests: generic provider hook, ConnectedAccountsView modes
- [ ] Playwright E2E: sign-in, connect Instagram (mocked OAuth), schedule post
- [ ] CI coverage floor: 30% → ratchet to 50%

## Phase 5 — Hardening (weeks 6-10)

- [ ] Per-route rate limits on OAuth, publish, upload (Redis)
- [ ] Worker durability: stuck-job sweep, exponential backoff on token refresh, dead-letter table
- [ ] Token-encryption key rotation (multi-key support with key id) — if deferred from Phase 0
- [ ] Adopt `packages/config` eslint in both apps; delete duplicated rules
- [ ] Root `tsconfig.json` with project references; `tsconfig.base.json`
- [ ] Docs cleanup: archive stale migration docs; keep ARCHITECTURE, RUNBOOK, per-integration READMEs
- [ ] Migration squash — only if pre-production data

## What NOT to do

- Don't migrate to NestJS / Hono / Next.js
- Don't add a DI container library (tsyringe / inversify) — manual factory is enough
- Don't wrap Prisma in a generic `Repository<T>`
- Don't chase >50% coverage on cold paths
- Don't extract `packages/integrations` shared between web and api — DTOs go in `packages/types`, clients stay server-only
- Don't add Sentry/Datadog before pino lands
- Don't fix a11y alts as a one-off — fold into Phase 2 component consolidation
