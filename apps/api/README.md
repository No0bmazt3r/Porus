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
   pnpm --filter @porus/api prisma:migrate --name init

5. Seed providers:

   pnpm --filter @porus/api db:seed

6. Run API:

   pnpm --filter @porus/api dev

## Endpoint

- GET /v1/integrations/catalog

## Add A New Integration Provider

1. Add provider JSON object to `prisma/data/integration-providers.json`
2. Add SVG asset in `public/integrations/<iconKey>.svg`
3. Optional: add frontend fallback icon mapping in `apps/web/src/features/settings/integrations/data/icon-registry.tsx`
4. Rerun seed:

   pnpm --filter @porus/api db:seed

Once seeded, the settings integrations page and dashboard consume the new provider automatically via API and load the icon from the backend asset URL.
