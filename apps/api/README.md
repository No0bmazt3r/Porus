# API Service

Backend service for Porus integrations, media, library, planner, and scheduling.

## Stack

- Node.js + Express + TypeScript
- Prisma ORM
- PostgreSQL
- Redis (BullMQ)

## Quick Start

From repository root:

~~~bash
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm db:up
pnpm --filter @porus/api prisma:generate
pnpm --filter @porus/api prisma:migrate
pnpm --filter @porus/api db:seed
~~~

Run processes:

~~~bash
pnpm --filter @porus/api dev
pnpm --filter @porus/api dev:worker
pnpm --filter @porus/api dev:cron
~~~

## Runtime Model

Production runs three API workloads:

- api: HTTP request handling
- worker: queue execution for scheduled publishing jobs
- cron: recurring jobs (token refresh, quota checks, notification retries)

## Scheduling Behavior

1. hasMusic = false
- Standard auto-publish path through the Instagram publishing services.

2. hasMusic = true
- Skip auto-publish.
- Dispatch music_post_reminder notification to Cloudflare Worker.
- Update schedule status to NOTIFIED on successful dispatch.

## Notification Reliability

- Notification gateway uses INotificationService abstractions.
- ReliableNotificationService handles retries and dead-letter persistence.
- NotificationDeadLetterStatus values:
  - PENDING_RETRY
  - DELIVERED
  - FAILED_MAX_RETRIES
  - SKIPPED

## Required Environment Variables (Music Notify)

- PUSH_NOTIFY_WORKER_URL
- PUSH_NOTIFY_AUTH_TOKEN (optional but recommended)

See docs:

- ../../docs/CLOUDFLARE_NOTIFICATIONS.md
- ../../instagram-integration-architecture.md

## Key Endpoints

- GET /v1/integrations/catalog
- GET /v1/integrations/instagram/auth-url
- GET /v1/integrations/instagram/connections
- POST /v1/media/presign
- PATCH /v1/media/:id/confirm
- GET /v1/library
- POST /v1/library
- POST /v1/planner/schedule
- GET /v1/planner/calendar
- POST /v1/captions/generate

## Additional Docs

- docs/INSTAGRAM_INTEGRATION.md
- docs/AI_CAPTION_GENERATION.md
- docs/API_TEST_CHECKLIST.md
- docs/SCHEDULER_MODES.md
- docs/TECHNICAL.md
