# API Service

Backend service for Porus integrations and future domain APIs.

## Stack

- Node.js + Express + TypeScript
- Prisma ORM
- PostgreSQL (Docker)

## Quick Start

1. Copy env:

   cp .env.example .env

2. Start PostgreSQL:

   docker compose up -d

3. Install dependencies from repository root:

   pnpm install

4. Generate Prisma client and migrate:

   pnpm --filter @porus/api prisma:generate
   pnpm --filter @porus/api prisma:migrate

5. Seed providers:

   pnpm --filter @porus/api db:seed

6. Run API:

   pnpm --filter @porus/api dev

7. Run background processes when testing scheduling or token refresh locally:

   pnpm --filter @porus/api dev:worker
   pnpm --filter @porus/api dev:cron

## Runtime Notes

- Production should run three separate processes: API, worker, and cron.
- The cron process runs the Instagram token refresh job every day at `03:00 UTC`.
- The cron process also owns quota checks and stale schedule recovery.
- The worker process owns BullMQ job execution for scheduled publishing.
- Existing Instagram connections created before the token-refresh migration should reconnect once so the new `encryptedUserToken` and `userTokenExpiresAt` fields are backfilled.

## Production Deployment

For the lowest-cost clean deployment, run the backend on a single small VM with Docker Compose using:

- one `api` container for HTTP traffic
- one `worker` container for BullMQ jobs
- one `cron` container for scheduled tasks
- one `postgres` container
- one `redis` container
- one `minio` container
- one `caddy` container for HTTPS

Deployment files are in `apps/api/deploy/`.

## Endpoints

- **Integrations**: `GET /v1/integrations/catalog`
- **Instagram**: `GET /v1/integrations/instagram/auth-url`
- **Media**: `POST /v1/media/presign`, `PATCH /v1/media/:id/confirm`, `GET /v1/media`
- **Library**: `GET /v1/library`, `POST /v1/library`, `PATCH /v1/library/:id`
- **Planner**: `POST /v1/planner/schedule`, `GET /v1/planner/calendar`

## Module Architecture

Domain modules follow **Controller/Service/Repository** separation.

### Core Content Pipeline

1. **Media Module (`src/modules/media/`)**
   Manages object storage interactions (MinIO/S3) and asset metadata.
    - `media.controller.ts`: Presigned URL generation, upload confirmation.
    - `media.service.ts`: Orchestrates storage and persistence.
    - `minio.client.ts`: Low-level S3/MinIO client.

2. **Library Module (`src/modules/library/`)**
   Manages the transition from raw assets to platform-ready content drafts.
    - `library.controller.ts`: CRUD operations for library items.
    - `library.service.ts`: Handles metadata association and status updates.

3. **Scheduler Module (`src/modules/scheduler/`)**
   The engine behind delayed publishing.
    - `scheduler.service.ts`: Enqueues jobs and manages schedule lifecycle.
    - `publish.queue.ts`: BullMQ (Redis) or database-backed queue driver.
    - `scheduled-post.processor.ts`: Worker logic that executes the publishing strategy.

4. **Planner Module (`src/modules/planner/`)**
   Provides a calendar-oriented interface over the scheduler.
    - `planner.controller.ts`: Time-based queries (calendar view) and scheduling.

### Instagram Module

`src/modules/instagram/` is split by responsibility:

1. `instagram.controller.ts`
HTTP transport, request parsing, response mapping.
    - Internally composed from `routes/auth.routes.ts`,
       `routes/connections.routes.ts`,
       `routes/publishing.routes.ts`, and
       `routes/analytics.routes.ts`.
2. `instagram.service.ts`
Facade layer for stable controller integration.
3. `instagram-auth.service.ts`
OAuth URL generation + callback handling + account discovery.
4. `instagram-publishing.service.ts`
Posting flows (image/video/carousel/scheduled).
5. `instagram-analytics.service.ts`
Insights, follower stats, token refresh, connection listing.
6. `instagram-access.ts`
Shared access-token resolution utilities.
7. `instagram.repository.ts`
Prisma persistence logic.
8. `instagram.client.ts`
Raw Graph API HTTP client.

This split keeps each file focused and testable, and prevents service files from growing into large mixed-responsibility classes.

## Add A New Integration Provider

1. Add provider JSON object to `prisma/data/integration-providers.json`
2. Add SVG asset in `public/integrations/<iconKey>.svg`
3. Rerun seed:

   pnpm --filter @porus/api db:seed

Once seeded, the settings integrations page and dashboard consume the new provider automatically via API and load the icon from the backend asset URL.

## Local Debugging Tips

1. OAuth start:
   GET `/v1/integrations/instagram/auth-url?userId=ACC001`
2. Last callback snapshot (dev diagnostics):
   GET `/v1/integrations/instagram/debug/last-oauth?userId=ACC001`

The debug snapshot helps verify whether Meta returned pages and whether each page includes `instagram_business_account`.

## QA Checklist

For manual QA of the new content pipeline endpoints and worker flow, use:

- `docs/API_TEST_CHECKLIST.md`
