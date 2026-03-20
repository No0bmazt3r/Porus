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

## 3. Data Model (Prisma)

Key models used by content and scheduling:

- MediaAsset
- LibraryItem
- ScheduledPost
- InstagramConnection
- InstagramInsightSnapshot

Prisma schema source:
- apps/api/prisma/schema.prisma

Common commands (run from repo root):

- pnpm db:up
- pnpm db:migrate
- pnpm db:seed
- pnpm --filter @porus/api prisma:generate

## 4. Scheduling and Publish Modes

Porus uses a single publish path at execution time:

1. due scheduled posts are processed by the scheduler.
2. auto-publish strategy runs through Instagram publishing services.
3. results are persisted as `PUBLISHED` or `FAILED`.

Scheduler runtime can operate in queue mode (Redis/BullMQ) or database mode (polling).
See SCHEDULER_MODES.md for deployment details.

## 5. Instagram Integration Summary

Instagram module responsibilities:

- OAuth and token management
- media container creation and polling
- publish finalization
- insight normalization and snapshot persistence

Architecture detail:
- ../../instagram-integration-architecture.md

API implementation detail:
- INSTAGRAM_INTEGRATION.md

## 6. Environment Variables (Essential)

Core runtime:

- DATABASE_URL
- WEB_ORIGIN
- PORT
- TOKEN_ENCRYPTION_KEY

Instagram:

- INSTAGRAM_APP_ID
- INSTAGRAM_APP_SECRET
- INSTAGRAM_REDIRECT_URI

## 7. Development Workflow

From repo root:

1. pnpm install
2. pnpm db:up
3. pnpm db:migrate
4. pnpm db:seed
5. pnpm --filter @porus/api dev
6. pnpm --filter @porus/api dev:worker
7. pnpm --filter @porus/api dev:cron

## 8. Related Docs

- README.md
- SCHEDULER_MODES.md
- AI_CAPTION_GENERATION.md
- API_TEST_CHECKLIST.md
