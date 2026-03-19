# Porus AI Monorepo

Porus is a monorepo for social content planning, publishing, and analytics.

## Workspace Layout

```text
.
├── apps/
│   ├── api/            # Express + Prisma backend
│   └── web/            # React + Vite frontend
├── packages/
│   ├── config/         # Shared ESLint and TypeScript configs
│   └── ui/             # Shared UI utilities
├── docs/               # Product and operations docs
└── turbo.json          # Turborepo pipeline
```

## Quick Start

```bash
pnpm install
pnpm dev
```

Run services individually:

```bash
pnpm dev:api
pnpm dev:web
pnpm dev:api:worker
pnpm dev:api:cron
```

## Local Backend Setup

```bash
cp apps/api/.env.example apps/api/.env
pnpm db:up
pnpm db:migrate
pnpm db:seed
```

## Core Scheduling Modes

1. Standard auto-publish mode

- When hasMusic is false, the scheduler runs the normal Instagram publish flow.

2. Manual music mode

- When hasMusic is true, the scheduler sends a reminder event to a Cloudflare Worker and marks the post as NOTIFIED after success.
- The final publish action is completed by the user inside the Instagram app (to add licensed music).

## Notification Reliability

- Scheduler calls a provider-agnostic notification contract.
- Cloudflare Worker is the default transport endpoint.
- Failed sends are captured in NotificationDeadLetter and retried with exponential backoff.
- Terminal dead-letter statuses are DELIVERED and FAILED_MAX_RETRIES.

## Documentation Index

- docs/CLOUDFLARE_NOTIFICATIONS.md: Cloudflare Worker setup and verification for notify-me flow
- instagram-integration-architecture.md: end-to-end Instagram integration blueprint
- docs/CONTENT_PLANNER.md: planner and scheduler behavior
- docs/CONTENT_LIBRARY.md: media and content library model
- apps/api/docs/INSTAGRAM_INTEGRATION.md: Graph API implementation reference
- apps/api/docs/AI_CAPTION_GENERATION.md: AI caption endpoint contract

## Commands

```bash
pnpm lint
pnpm typecheck
pnpm test
```

## License

MIT
