# Free Deployment Guide

Notes for redeploying Porus using free tiers only. Written 2026-10-11.

## Pipeline status

- `.github/workflows/deploy-api.yml` and `deploy-web.yml` are **manual only** (`workflow_dispatch`). Pushing to `main` does not trigger them — this is intentional, keep it that way.
- Vercel's own Git integration can still auto-deploy on push if the projects are connected. Disable it in Vercel → Project → Settings → Git on both projects.

## Security: do this first

The real `SCHEDULER_TRIGGER_TOKEN` is committed in `docs/CRON_JOB_ORG_SETUP.md` (9 places). Anyone with repo access can hit the internal cron endpoints.

1. Generate a new token: `openssl rand -hex 16`
2. Replace the token in that doc with a placeholder.
3. Use only the new token in Vercel env and cron-job.org.

The old value stays in git history, so rotation is what actually fixes it.

## Free stack

| Layer | Service (free tier) | Notes |
|---|---|---|
| Frontend (`apps/web`) | Vercel Hobby | Static Vite build, root `vercel.json` |
| API (`apps/api`) | Vercel Hobby (serverless function) | Entry: `apps/api/api/index.ts` |
| Postgres | Neon free | Auto-suspends; deploy workflow has a wake-up step |
| Object storage | Cloudflare R2 (10 GB, no egress fees) | S3-compatible, uses existing MinIO client |
| Auth | Clerk free | |
| Scheduled jobs | cron-job.org | Calls `/v1/internal/...` endpoints; Vercel Hobby crons are daily-only |
| AI insights | Gemini API free key | Optional |
| CI | GitHub Actions (2,000 min/month on private repos) | |
| Redis / BullMQ worker | **Not needed** | `SCHEDULER_DRIVER=database` |

## Steps

1. **Neon** — create a project; copy the pooled URL (`DATABASE_URL`) and the direct URL (for migrations).
2. **R2** — create a bucket and an API token. API env:
   - `MINIO_ENDPOINT=<accountid>.r2.cloudflarestorage.com`
   - `MINIO_PORT=443`, `MINIO_USE_SSL=true`
   - `MINIO_BUCKET`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`
   - `MINIO_PUBLIC_BASE_URL` = the bucket's public r2.dev URL
3. **Vercel** — create two projects from the repo:
   - **web**: root directory = repo root
   - **api**: root directory = `apps/api`
   - Disable Git auto-deploy on both (Settings → Git).
4. **API env vars** (Vercel api project). The app won't boot without the required ones (see `apps/api/src/shared/env.ts`):
   - Required: `DATABASE_URL` (pooled), `CLERK_SECRET_KEY`, `TOKEN_ENCRYPTION_KEY` (`openssl rand -hex 32`), `INSTAGRAM_APP_ID`, `INSTAGRAM_APP_SECRET`, `INSTAGRAM_REDIRECT_URI`, `REDDIT_APP_ID`, `REDDIT_APP_SECRET`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`. Placeholders are fine for platforms you don't use.
   - Also set: `WEB_ORIGIN` and `FRONTEND_URL` (web URL), `API_PUBLIC_URL` (API URL), `SCHEDULER_TRIGGER_TOKEN` (new one), `CLERK_WEBHOOK_SECRET`.
   - Set every `*_REDIRECT_URI` to the API domain — they default to `localhost:4000` and OAuth breaks otherwise.
5. **Web env vars** (Vercel web project): `VITE_API_BASE_URL` (API URL), `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_VAPID_PUBLIC_KEY`.
6. **GitHub repo secrets**: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (web), `VERCEL_API_PROJECT_ID`, `NEON_DATABASE_DIRECT_URL`.
7. **Deploy** — GitHub → Actions → *Deploy Backend to Vercel* → Run workflow (runs migrations + seed, then deploys). Then run *Deploy Frontend to Vercel*.
8. **External services** — update OAuth callback URLs at each provider (Instagram, Reddit, etc.) and the Clerk webhook URL to the new API domain.
9. **cron-job.org** — create the jobs listed in `docs/CRON_JOB_ORG_SETUP.md`, header `x-scheduler-token: <new token>`.

## Gotchas

- **Vercel Hobby is non-commercial only.** If the app makes money, the free alternative is `apps/api/deploy/docker-compose.free.yml` + `Caddyfile` on an Oracle Cloud Always Free VM; cron then runs in-process (`dist/cron.js`), no cron-job.org needed.
- **Push notifications are broken.** The frontend POSTs to `/v1/user/push-subscription` (`apps/web/src/lib/push.ts`), but no such route exists in the API.
- **Neon compute hours.** The every-minute *process due posts* job keeps Neon awake. If you run out of free compute, drop it to every 5 minutes.
- The API workflow runs `db:seed` on every deploy — the seed must stay idempotent.
- The workflows install `vercel@latest` (unpinned); pin a version if a CLI release breaks deploys.

## Cleanup done on 2026-10-11

Dead code removed (verified with knip + reference search; typecheck, lint, and web build all pass):

- **Web**: 47 unused files (brand icons, `components/data-table/`, old dashboard widgets, mock data, unused sign-in page), unused API wrappers and helpers, deps `@tanstack/react-table`, `react-markdown`, `remark-gfm`, `@swc/helpers`, `@faker-js/faker`. `public/sw.js` kept (registered by URL) and added to knip ignore.
- **API**: `auth.middleware.ts` re-export shim (callers now import `auth.js`), `storage.client.ts`, `caption.interfaces.ts`, `captionRateLimiter`, `childLogger`, unused Bluesky/Mastodon schemas, `supertest` deps.
- **Repo**: `packages/ui`, `packages/config/eslint` (unused); `porus_backup.dump` untracked.

Still open (see `todo.md`): Phase 2 provider-connection consolidation, no API tests exist.
