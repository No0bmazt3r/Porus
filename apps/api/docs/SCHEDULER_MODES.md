# Scheduling Modes: Queue vs Database

Your backend supports two scheduler drivers. Choose based on your deployment environment.

## Queue Mode (SCHEDULER_DRIVER=queue)

Uses Redis + BullMQ to execute scheduled posts with near-exact timing.

**Best for:**
- Local development
- Always-on production servers
- When you want immediate schedule precision

**How it works:**
1. User schedules a post for time T
2. Post enqueued to Redis with delay = T - now
3. Worker process polls Redis
4. When time arrives, worker executes scheduling branch:
  - hasMusic=false: auto-publish path
  - hasMusic=true: send music_post_reminder and set NOTIFIED on success

**Setup:**
```env
SCHEDULER_DRIVER=queue
REDIS_URL=redis://redis:6379
```

**Containers needed:**
- `api`
- `worker`
- `cron` (for token refresh and quota checks)
- `redis`
- `postgres`
- `minio`

**Local testing:**
```bash
pnpm dev:api
pnpm dev:api:worker
pnpm dev:api:cron
```

## Database Mode (SCHEDULER_DRIVER=database)

Uses PostgreSQL scheduling records. A cron job polls periodically and processes due posts.

**Best for:**
- Free-tier production (no Redis)
- Vercel/Railway/Render deployments
- When 1-minute scheduling granularity is acceptable

**How it works:**
1. User schedules a post for time T
2. Post stored in `scheduled_posts` table with status=PENDING
3. Cron job runs every 60 seconds
4. Finds due posts where `scheduledAt <= now()`
5. Processes in batch (up to `SCHEDULER_PROCESS_BATCH_SIZE`) using the same branch logic:
  - hasMusic=false: auto-publish path
  - hasMusic=true: send music_post_reminder and set NOTIFIED on success

**Setup:**
```env
SCHEDULER_DRIVER=database
SCHEDULER_PROCESS_BATCH_SIZE=10
SCHEDULER_TRIGGER_TOKEN=your-random-secret-here
```

**Containers needed:**
- `api`
- `cron` (for Instagram token refresh + post processor + quota checks)
- `postgres`
- `minio`
- **No `worker`, no `redis`** ✓ saves resources

**Production example:**
```bash
docker compose -f apps/api/deploy/docker-compose.free.yml --env-file .env.vm up -d api cron postgres minio caddy --build
# (omit the 'worker' service)
```

## Manual Trigger (Optional)

With database mode, you can trigger due-post processing manually:

```bash
curl -X POST https://api.example.com/v1/internal/scheduler/process-due \
  -H "x-scheduler-token: YOUR_SCHEDULER_TRIGGER_TOKEN"
```

Response:
```json
{
  "data": {
    "processed": 2,
    "succeeded": 2,
    "failed": 0,
    "scanned": 2
  }
}
```

This is useful if you want to use GitHub Actions, cron-job.org, or another external scheduler instead of the built-in cron.

## Notification Reliability Behavior

For hasMusic=true reminders, scheduler uses a reliability wrapper:

- first send attempt runs at due time
- failures are persisted in NotificationDeadLetter
- retry loop applies exponential backoff
- terminal outcomes are DELIVERED or FAILED_MAX_RETRIES
- non-retriable skips are marked SKIPPED

## Recommendations

| Environment | Mode | Why |
|---|---|---|
| Local dev | queue | full control, Redis, both worker and cron |
| Free-tier production | database | no Redis, no always-on worker, 1-min polling is fine |
| Paid production | queue | Redis available, want exact timing, full queue features |
| Railway/Render | database | simpler migration, fewer containers, cheaper |

## Switching Modes

Both modes use the same scheduling data. You can switch modes without data loss:

1. Change `SCHEDULER_DRIVER=database` in your env
2. Restart the `api` and `cron` processes
3. Already-scheduled posts stay in the database
4. Next cron tick will pick them up

Queue mode still relies on database persistence, so switching is safe.

## No-Domain Option: Railway or Render

If you do not have a domain yet, you can use a provider-issued HTTPS hostname instead of the VM path above.

These providers give you a free `*.up.railway.app` or `*.onrender.com` URL with HTTPS included.

For this to work you need to swap MinIO for hosted object storage because browsers cannot reach a raw VM IP for presigned URLs.

**Recommended hosted storage options (free tier):**

- **Cloudflare R2** — S3-compatible, 10 GB free, no egress fees. Best option.
- **Supabase Storage** — S3-compatible, 1 GB free on the free plan.
- **Backblaze B2** — 10 GB free, S3-compatible API available.

**MinIO → R2/B2/Supabase switch:**

Your storage layer in `apps/api/src/modules/media/minio.client.ts` uses the standard S3/MinIO API. R2, B2, and Supabase Storage are all S3-compatible, so you only need to change env vars:

```env
# Cloudflare R2 example
MINIO_ENDPOINT=<accountid>.r2.cloudflarestorage.com
MINIO_PORT=443
MINIO_USE_SSL=true
MINIO_ACCESS_KEY=<r2-access-key-id>
MINIO_SECRET_KEY=<r2-secret-access-key>
MINIO_BUCKET=porus-media
MINIO_PUBLIC_BASE_URL=https://<your-r2-public-bucket-url>
```

No code changes required.

**Railway deployment steps (no domain):**

1. Sign up at railway.app
2. New Project → Deploy from GitHub repo
3. Select `apps/api` as the root directory
4. Railway auto-detects the Dockerfile
5. Add all env vars from `apps/api/.env.example` in the Railway variables panel
6. Set `SCHEDULER_DRIVER=database`
7. Add a Railway Postgres database plugin — copy the `DATABASE_URL` it provides
8. Railway gives you `https://your-app.up.railway.app` — use that as `API_PUBLIC_URL`
9. Set `INSTAGRAM_REDIRECT_URI=https://your-app.up.railway.app/v1/integrations/instagram/callback`
10. Deploy

The `cron` entrypoint runs as a separate Railway service pointing at the same image with `CMD node dist/cron.js`.
