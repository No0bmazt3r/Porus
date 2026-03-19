# Backend Technical Notes

This document is the high-level technical reference for the API service.

## 1. System Overview

Porus API is a modular Node.js service built with Express, TypeScript, and Prisma.

Primary components:

- HTTP API process
- background worker process
- cron process for recurring jobs
- PostgreSQL for persistence
- Redis for queue mode
- object storage (MinIO or S3-compatible provider)

## 2. Core Domains

- Integrations: provider catalog and connection state
- Instagram: OAuth, publishing, and insights
- Media: presign, upload confirmation, asset lifecycle
- Library: draft content model and metadata
- Planner/Scheduler: delayed execution and status transitions
- Notifications: reminder dispatch abstraction and reliability

## 3. Data Model (Prisma)

Key models used by content and scheduling:

- MediaAsset
- LibraryItem
- ScheduledPost
- InstagramConnection
- InstagramInsightSnapshot
- NotificationDeadLetter

Prisma schema source:
- apps/api/prisma/schema.prisma

Common commands (run from repo root):

- pnpm db:up
- pnpm db:migrate
- pnpm db:seed
- pnpm --filter @porus/api prisma:generate

## 4. Scheduling and Publish Modes

Porus uses two publish paths at execution time:

1. hasMusic=false
- normal auto-publish strategy runs.

2. hasMusic=true
- auto-publish is skipped.
- scheduler dispatches music_post_reminder through INotificationService.
- on successful dispatch, ScheduledPost status is set to NOTIFIED.

Scheduler runtime can operate in queue mode (Redis/BullMQ) or database mode (polling).
See SCHEDULER_MODES.md for deployment details.

## 5. Notification Reliability

Notification delivery uses a reliability wrapper:

- initial send attempt at due time
- failed attempts persisted in NotificationDeadLetter
- retry loop applies exponential backoff

Canonical NotificationDeadLetterStatus values:

- PENDING_RETRY
- DELIVERED
- FAILED_MAX_RETRIES
- SKIPPED

## 6. Instagram Integration Summary

Instagram module responsibilities:

- OAuth and token management
- media container creation and polling
- publish finalization
- insight normalization and snapshot persistence

Architecture detail:
- ../../instagram-integration-architecture.md

API implementation detail:
- INSTAGRAM_INTEGRATION.md

## 7. Environment Variables (Essential)

Core runtime:

- DATABASE_URL
- WEB_ORIGIN
- PORT
- TOKEN_ENCRYPTION_KEY

Instagram:

- INSTAGRAM_APP_ID
- INSTAGRAM_APP_SECRET
- INSTAGRAM_REDIRECT_URI

Music reminder gateway:

- PUSH_NOTIFY_WORKER_URL
- PUSH_NOTIFY_AUTH_TOKEN

## 8. Development Workflow

From repo root:

1. pnpm install
2. pnpm db:up
3. pnpm db:migrate
4. pnpm db:seed
5. pnpm --filter @porus/api dev
6. pnpm --filter @porus/api dev:worker
7. pnpm --filter @porus/api dev:cron

## 9. Related Docs

- README.md
- SCHEDULER_MODES.md
- AI_CAPTION_GENERATION.md
- API_TEST_CHECKLIST.md
