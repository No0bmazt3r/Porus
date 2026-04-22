# Railway → Vercel Migration Guide

> **Migration complete.** This document is kept as historical reference. One deviation from the plan below: cron jobs are handled entirely by **cron-job.org** (sending `x-scheduler-token` header), not Vercel-native crons. The `vercel.json` `crons` array is intentionally empty. See `docs/CRON_JOB_ORG_SETUP.md` for the current job configuration.

## Current State

| Layer | Where | Status |
|-------|-------|--------|
| Frontend (`apps/web`) | Vercel | Already deployed |
| API (`apps/api`) | Railway | To migrate |
| Cron service | Railway | To migrate |
| BullMQ worker | Railway | **Eliminated** (see below) |
| Database (Postgres) | Railway | To migrate → Neon |
| Object storage | Cloudflare R2 | Already configured, no changes |
| Redis | — | **Not used in production** (`SCHEDULER_DRIVER=database`) |

### What makes this migration easy

Two things are already done in your production config:

1. **`SCHEDULER_DRIVER=database`** is already set in `.env.production`. This means BullMQ and Redis are not used in production at all. The `DatabasePublishQueue` is a no-op — posts are stored in Postgres and the cron process polls every minute. The BullMQ worker Railway service can be deleted.

2. **Cloudflare R2** is already wired up via the MinIO-compatible client. Zero code or config changes needed for storage.

---

## What Needs To Change

1. Database moved from Railway Postgres → **Neon** (hosted Postgres, available via Vercel Marketplace)
2. Express API wrapped as a **Vercel Function** (`apps/api/api/index.ts`)
3. `node-cron` background jobs converted to **Vercel Cron** (HTTP endpoints called on schedule)
4. Prisma migrations moved from container startup → **CI step** before deploy
5. OAuth redirect URIs updated to new Vercel API URL
6. `deploy-api.yml` GitHub Actions workflow rewritten for Vercel

---

## Step 1 — Provision Neon Postgres

Neon is available directly through the Vercel Marketplace and auto-injects env vars.

1. Go to your existing **Vercel project dashboard** (the web frontend project)
2. Click **Storage** → **Create** → **Neon Postgres**
3. Neon will automatically add two env vars to your Vercel project:
   - `DATABASE_URL` — pooled connection via pgBouncer (used at runtime by Prisma)
   - `DATABASE_URL_UNPOOLED` — direct connection (used for migrations)

4. Add `?pgbouncer=true&connection_limit=1` to `DATABASE_URL` if Prisma warns about prepared statement conflicts:
   ```
   DATABASE_URL=postgres://...?pgbouncer=true&connection_limit=1
   ```

5. Migrate your data from Railway Postgres to Neon:
   ```bash
   # Dump from Railway
   pg_dump "postgresql://postgres:<password>@postgres.railway.internal:5432/railway" \
     --no-owner --no-acl -Fc -f porus_backup.dump

   # Restore to Neon
   pg_restore --clean --no-owner --no-acl \
     -d "postgresql://<neon-connection-string>" porus_backup.dump
   ```

6. Verify the schema is intact:
   ```bash
   DATABASE_URL="<neon-direct-url>" pnpm --filter @porus/api exec prisma migrate status
   ```

> **Note:** You will need the Neon `DATABASE_URL_UNPOOLED` value in GitHub Secrets for CI migrations (Step 6).

---

## Step 2 — Create the Vercel API Project

In the Vercel dashboard:

1. Click **Add New Project**
2. Import the same GitHub repository
3. Set **Root Directory** to `apps/api`
4. Framework preset: **Other**
5. Do not deploy yet — continue to Steps 3–5 first

---

## Step 3 — Create the Vercel Function Entry Point

Create the file that Vercel uses as the serverless function handler.

**`apps/api/api/index.ts`**
```ts
import { createApp } from '../src/app.js'

export default createApp()
```

That is the entire file. Vercel's Node.js runtime picks up the default export from `api/index.ts` and uses it as a request handler. Your Express app implements the Node.js `http.RequestListener` interface natively, so no adapter library is needed.

---

## Step 4 — Convert Cron Jobs to HTTP Endpoints

Your cron process currently runs 9 jobs using `node-cron`. On Vercel, each becomes an HTTP endpoint that Vercel calls on a schedule. The pattern already exists in `src/modules/scheduler/internal-scheduler.controller.ts`.

The `/v1/internal/scheduler/process-due` endpoint is already done. You need to create equivalent endpoints for the remaining 8 jobs.

### Jobs to convert

| Current job | Schedule | New endpoint |
|-------------|----------|--------------|
| `processDuePosts` | `*/1 * * * *` | `/v1/internal/scheduler/process-due` ✅ already done |
| `scheduleStatusSyncJob` | `*/5 * * * *` | `/v1/internal/cron/status-sync` |
| `scheduleQuotaCheckJob` | `0 * * * *` | `/v1/internal/cron/quota-check` |
| `scheduleAnalyticsRefreshJob` | `0 */6 * * *` | `/v1/internal/cron/analytics-refresh` |
| `scheduleInstagramTokenRefreshJob` | `0 3 * * *` | `/v1/internal/cron/instagram-token-refresh` |
| `scheduleMastodonTokenRefreshJob` | `0 3 * * *` | `/v1/internal/cron/mastodon-token-refresh` |
| `scheduleBlueskyTokenRefreshJob` | `0 4 * * *` | `/v1/internal/cron/bluesky-token-refresh` |
| `scheduleRedditTokenRefreshJob` | `*/30 * * * *` | `/v1/internal/cron/reddit-token-refresh` |
| `scheduleCreditsResetJob` | `0 0 1 * *` | `/v1/internal/cron/credits-reset` |

### How to build each endpoint

Each job file already has a `schedule*Job()` function that wraps a `cron.schedule()` callback. Extract the callback body into a standalone `run*Job()` function, then wire it to an HTTP route using the same auth token pattern as `internal-scheduler.controller.ts`.

**Example — status-sync:**

`src/jobs/status-sync.job.ts` — add a `runStatusSyncJob()` export alongside the existing `scheduleStatusSyncJob()`:

```ts
export async function runStatusSyncJob() {
  const stalePosts = await prisma.scheduledPost.findMany({
    where: {
      status: 'PROCESSING',
      updatedAt: { lt: new Date(Date.now() - 30 * 60 * 1000) },
    },
    select: { id: true },
  })

  await Promise.all(
    stalePosts.map((post) =>
      prisma.scheduledPost.update({
        where: { id: post.id },
        data: { status: 'FAILED', errorMessage: 'Timed out - marked stale by sync job' },
      })
    )
  )

  if (stalePosts.length > 0) {
    console.warn('[scheduler] status sync marked stale jobs as failed', { count: stalePosts.length })
  }

  return { marked: stalePosts.length }
}
```

Do the same for each remaining job — pull the async callback body into a named `run*` export.

Then create a single cron controller file:

**`src/modules/internal/cron.controller.ts`**
```ts
import { Router } from 'express'
import { asyncHandler } from '../../middleware/async-handler.js'
import { env } from '../../shared/env.js'
import { runStatusSyncJob } from '../../jobs/status-sync.job.js'
import { runQuotaCheckJob } from '../../jobs/quota-check.job.js'
import { runAnalyticsRefreshJob } from '../analytics/analytics-refresh.job.js'
import { runInstagramTokenRefreshJob } from '../instagram/instagram-token-refresh.job.js'
import { runMastodonTokenRefreshJob } from '../mastodon/mastodon-token-refresh.job.js'
import { runBlueskyTokenRefreshJob } from '../bluesky/bluesky-token-refresh.job.js'
import { runRedditTokenRefreshJob } from '../reddit/reddit-token-refresh.job.js'
import { runCreditsResetJob } from '../image-generator/credits-reset.job.js'

function assertCronAuthorized(token: string | undefined) {
  if (!env.SCHEDULER_TRIGGER_TOKEN) {
    throw Object.assign(new Error('Cron trigger token not configured'), { statusCode: 503 })
  }
  if (token !== env.SCHEDULER_TRIGGER_TOKEN) {
    throw Object.assign(new Error('Unauthorized cron trigger'), { statusCode: 401 })
  }
}

export function createCronRouter(): Router {
  const router = Router()

  router.post('/status-sync', asyncHandler(async (req, res) => {
    assertCronAuthorized(req.header('x-scheduler-token'))
    const result = await runStatusSyncJob()
    res.json({ data: result })
  }))

  router.post('/quota-check', asyncHandler(async (req, res) => {
    assertCronAuthorized(req.header('x-scheduler-token'))
    const result = await runQuotaCheckJob()
    res.json({ data: result })
  }))

  router.post('/analytics-refresh', asyncHandler(async (req, res) => {
    assertCronAuthorized(req.header('x-scheduler-token'))
    const result = await runAnalyticsRefreshJob()
    res.json({ data: result })
  }))

  router.post('/instagram-token-refresh', asyncHandler(async (req, res) => {
    assertCronAuthorized(req.header('x-scheduler-token'))
    const result = await runInstagramTokenRefreshJob()
    res.json({ data: result })
  }))

  router.post('/mastodon-token-refresh', asyncHandler(async (req, res) => {
    assertCronAuthorized(req.header('x-scheduler-token'))
    const result = await runMastodonTokenRefreshJob()
    res.json({ data: result })
  }))

  router.post('/bluesky-token-refresh', asyncHandler(async (req, res) => {
    assertCronAuthorized(req.header('x-scheduler-token'))
    const result = await runBlueskyTokenRefreshJob()
    res.json({ data: result })
  }))

  router.post('/reddit-token-refresh', asyncHandler(async (req, res) => {
    assertCronAuthorized(req.header('x-scheduler-token'))
    const result = await runRedditTokenRefreshJob()
    res.json({ data: result })
  }))

  router.post('/credits-reset', asyncHandler(async (req, res) => {
    assertCronAuthorized(req.header('x-scheduler-token'))
    await runCreditsResetJob()
    res.json({ data: { ok: true } })
  }))

  return router
}
```

Mount it in `app.ts`:
```ts
import { createCronRouter } from './modules/internal/cron.controller.js'

// inside createApp(), alongside the existing internal scheduler route:
app.use('/v1/internal/cron', createCronRouter())
```

> The token-refresh jobs (`Instagram`, `Mastodon`, `Bluesky`, `Reddit`) each take a service instance. You can construct those services inside the `run*` function body the same way `startCronProcess()` in `background.ts` does, or pass them via closure. Look at how each `schedule*Job` function currently receives its service parameter and mirror that pattern.

---

## Step 5 — Create `apps/api/vercel.json`

```json
{
  "installCommand": "cd ../.. && pnpm install --filter @porus/api...",
  "buildCommand": "cd ../.. && pnpm --filter @porus/api prisma:generate && pnpm --filter @porus/api build",
  "rewrites": [
    { "source": "/(.*)", "destination": "/api/index" }
  ],
  "crons": [
    { "path": "/v1/internal/scheduler/process-due",   "schedule": "*/1 * * * *"  },
    { "path": "/v1/internal/cron/status-sync",         "schedule": "*/5 * * * *"  },
    { "path": "/v1/internal/cron/quota-check",         "schedule": "0 * * * *"    },
    { "path": "/v1/internal/cron/analytics-refresh",   "schedule": "0 */6 * * *"  },
    { "path": "/v1/internal/cron/instagram-token-refresh", "schedule": "0 3 * * *" },
    { "path": "/v1/internal/cron/mastodon-token-refresh",  "schedule": "0 3 * * *" },
    { "path": "/v1/internal/cron/bluesky-token-refresh",   "schedule": "0 4 * * *" },
    { "path": "/v1/internal/cron/reddit-token-refresh", "schedule": "*/30 * * * *" },
    { "path": "/v1/internal/cron/credits-reset",        "schedule": "0 0 1 * *"   }
  ]
}
```

> **Important:** Vercel Cron Jobs send HTTP `GET` requests by default. Your internal endpoints use `POST`. You must either change the cron handlers to accept `GET`, or configure Vercel to send `POST` requests. Vercel Cron Jobs as of 2025 only support `GET`. The simplest fix is to accept both methods in the cron routes:
> ```ts
> router.all('/status-sync', asyncHandler(async (req, res) => { ... }))
> ```
> And verify the `x-scheduler-token` is passed via a query param or via Vercel's cron `Authorization` header instead. See the auth note below.

### Cron authentication on Vercel

Vercel automatically sets `Authorization: Bearer <CRON_SECRET>` on cron requests. Update `assertCronAuthorized` to check this header instead of (or in addition to) `x-scheduler-token`:

```ts
function assertCronAuthorized(req: express.Request) {
  const cronSecret = process.env.CRON_SECRET
  const schedulerToken = env.SCHEDULER_TRIGGER_TOKEN

  const bearerToken = req.header('authorization')?.replace('Bearer ', '')
  const customToken = req.header('x-scheduler-token')

  const isVercelCron = cronSecret && bearerToken === cronSecret
  const isCustomTrigger = schedulerToken && customToken === schedulerToken

  if (!isVercelCron && !isCustomTrigger) {
    throw Object.assign(new Error('Unauthorized cron trigger'), { statusCode: 401 })
  }
}
```

Add `CRON_SECRET` to your Vercel env vars (Vercel injects this automatically if you set it in the project settings, or you can set a custom value).

---

## Step 6 — Move Prisma Migrations to CI

Remove the `prisma migrate deploy` from the container startup command. On Vercel you run it as a CI step before deploying.

Update `deploy-api.yml`:

```yaml
- name: Run database migrations
  run: pnpm --filter @porus/api exec prisma migrate deploy
  working-directory: .
  env:
    DATABASE_URL: ${{ secrets.NEON_DATABASE_DIRECT_URL }}
```

This step runs before `vercel deploy --prod`, so the schema is always updated before traffic hits the new function.

> Use `NEON_DATABASE_DIRECT_URL` (the unpooled connection string) for migrations. pgBouncer does not support the `CREATE INDEX CONCURRENTLY` and advisory lock statements that Prisma uses during migration.

---

## Step 7 — Rewrite `deploy-api.yml`

Replace the Railway section entirely. The new workflow mirrors `deploy-web.yml`:

```yaml
name: Deploy Backend to Vercel

on:
  workflow_dispatch:

env:
  VERCEL_ORG_ID: ${{ secrets.VERCEL_ORG_ID }}
  VERCEL_PROJECT_ID: ${{ secrets.VERCEL_API_PROJECT_ID }}
  VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
  FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: true

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup pnpm
        uses: pnpm/action-setup@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: pnpm

      - name: Install dependencies
        run: pnpm install --filter @porus/api...

      - name: Validate migration order
        run: pnpm --filter @porus/api prisma:check-migrations

      - name: Lint API
        run: pnpm --filter @porus/api lint

      - name: Run database migrations
        run: pnpm --filter @porus/api exec prisma migrate deploy
        env:
          DATABASE_URL: ${{ secrets.NEON_DATABASE_DIRECT_URL }}

      - name: Install Vercel CLI
        run: npm install -g vercel@latest

      - name: Pull Vercel env vars
        run: vercel pull --yes --environment=production --token=$VERCEL_TOKEN
        working-directory: apps/api

      - name: Build API
        run: pnpm --filter @porus/api build

      - name: Deploy to Vercel
        run: vercel deploy --prod --token=$VERCEL_TOKEN
        working-directory: apps/api
```

### New GitHub Secrets needed

| Secret | Value |
|--------|-------|
| `VERCEL_TOKEN` | Vercel personal access token (already exists for web deploy) |
| `VERCEL_ORG_ID` | Same org ID (already exists) |
| `VERCEL_API_PROJECT_ID` | New Vercel project ID for the API (get from `apps/api/.vercel/project.json` after linking) |
| `NEON_DATABASE_DIRECT_URL` | Neon `DATABASE_URL_UNPOOLED` value |

---

## Step 8 — Set Env Vars in the Vercel API Project

In the Vercel API project dashboard, add all production env vars. These mirror `.env.production` with updates for the new URLs.

**Changed values:**

| Variable | Old value | New value |
|----------|-----------|-----------|
| `DATABASE_URL` | Railway internal Postgres URL | Neon pooled URL (auto-added by Neon Marketplace) |
| `API_PUBLIC_URL` | `https://post-terus-porus-production.up.railway.app` | `https://<your-new-vercel-api-domain>.vercel.app` |
| `INSTAGRAM_REDIRECT_URI` | Railway URL + `/v1/integrations/instagram/callback` | New Vercel URL + `/v1/integrations/instagram/callback` |
| `MASTODON_REDIRECT_URI` | Railway URL + `/v1/integrations/mastodon/callback` | New Vercel URL + `/v1/integrations/mastodon/callback` |
| `REDDIT_REDIRECT_URI` | Railway URL + `/v1/integrations/reddit/callback` | New Vercel URL + `/v1/integrations/reddit/callback` |

**New values to add:**

| Variable | Value |
|----------|-------|
| `CRON_SECRET` | Generate a random 32-char hex string |

**Values that stay the same:** All R2 credentials (`MINIO_*`), all Clerk credentials, Gemini keys, `TOKEN_ENCRYPTION_KEY`, `SCHEDULER_DRIVER=database`, `SCHEDULER_TRIGGER_TOKEN`, `TRUST_PROXY=true`.

---

## Step 9 — Update OAuth App Redirect URIs

When you have the new Vercel API URL, update the allowed redirect URIs in each platform's developer console:

**Instagram (Meta Developer Console):**
- Add `https://<new-api-url>/v1/integrations/instagram/callback`
- Keep the old Railway URL active until you cut over

**Reddit (Reddit App Settings):**
- Add `https://<new-api-url>/v1/integrations/reddit/callback`

**Mastodon:** Redirect URIs are registered dynamically per Mastodon instance at connect time. Update `MASTODON_REDIRECT_URI` in Vercel env vars and existing connected users will need to reconnect.

---

## Step 10 — One Code Fix: Static File Serving

`app.ts` serves `public/` assets via `express.static`. On Vercel, `process.cwd()` resolves differently inside a function. Guard this:

```ts
// app.ts — replace the existing static serve line with:
if (process.env.NODE_ENV !== 'production') {
  app.use('/assets', express.static(resolve(process.cwd(), 'public')))
}
```

If you actually serve files from `public/` in production (check if any routes use `/assets/*`), serve them from R2 instead and remove this middleware entirely.

---

## Step 11 — Smoke Test Before Cutting Over

Deploy to Vercel but keep Railway running. Test the new Vercel API URL:

```bash
# Health check
curl https://<new-api-url>/health

# Auth-gated route (should return 401, not 500)
curl https://<new-api-url>/v1/library

# Verify cron endpoint auth (should return 401)
curl -X POST https://<new-api-url>/v1/internal/scheduler/process-due

# Verify cron endpoint with correct token (should return 200)
curl -X POST https://<new-api-url>/v1/internal/scheduler/process-due \
  -H "x-scheduler-token: <your-SCHEDULER_TRIGGER_TOKEN>"
```

Update the frontend's API base URL to the new Vercel API URL and test the full user flow.

---

## Step 12 — Decommission Railway

Once Vercel is confirmed healthy:

1. Update `WEB_ORIGIN` in the Vercel API project to ensure CORS is still correct
2. Delete the Railway **API service**
3. Delete the Railway **cron service**
4. Delete the Railway **Postgres database** — only after confirming Neon has all data and the app is running cleanly
5. Remove `RAILWAY_TOKEN`, `RAILWAY_API_SERVICE_ID`, `RAILWAY_CRON_SERVICE_ID` from GitHub Secrets
6. Delete or archive the old `.env.production` Railway database URL

---

## Security Note

`apps/api/.env.production` is checked into the repository and **contains live production secrets** (Clerk secret key, Instagram app secret, Gemini API keys, R2 credentials, `TOKEN_ENCRYPTION_KEY`). After this migration, rotate any secrets that were in that file and remove it from the repo. Store all secrets exclusively in Vercel environment variables going forward.

To remove it from git history after rotating:
```bash
git rm --cached apps/api/.env.production
echo "apps/api/.env.production" >> .gitignore
git commit -m "remove production env file from tracking"
```

---

## Summary Checklist

- [ ] Neon Postgres provisioned, schema migrated, data imported
- [ ] `apps/api/api/index.ts` created
- [ ] `run*Job()` functions extracted from each job file
- [ ] `createCronRouter()` created and mounted in `app.ts`
- [x] `apps/api/vercel.json` created with rewrites only (crons handled by cron-job.org, not Vercel-native)
- [x] Cron auth accepts both `Authorization: Bearer <CRON_SECRET>` and `x-scheduler-token` (cron-job.org uses the latter)
- [ ] Static file serving guarded for production
- [ ] `deploy-api.yml` rewritten for Vercel
- [ ] GitHub Secrets updated (`VERCEL_API_PROJECT_ID`, `NEON_DATABASE_DIRECT_URL`)
- [ ] Vercel env vars set for the API project
- [ ] OAuth redirect URIs updated in Meta and Reddit consoles
- [ ] Smoke tested on Vercel URL before cutting DNS
- [ ] Railway services deleted
- [ ] `.env.production` removed from git, secrets rotated
