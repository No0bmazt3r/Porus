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

## Runtime Notes

- Booting the API also starts the Instagram token refresh cron job.
- The cron job runs every day at `03:00 UTC`.
- The job refreshes long-lived Instagram user tokens stored on connections before expiry.
- Existing Instagram connections created before the token-refresh migration should reconnect once so the new `encryptedUserToken` and `userTokenExpiresAt` fields are backfilled.

## Database Notes

- Apply Prisma migrations before running the API so the Instagram connection schema matches the code.
- The token refresh update adds `encryptedUserToken`, `userTokenExpiresAt`, and the `REFRESH_FAILED` connection status.

## Endpoint

- GET /v1/integrations/catalog

## Module Architecture

Domain modules follow controller/service/repository separation.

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
