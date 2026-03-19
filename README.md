# Porus AI Monorepo

Welcome to the **Porus AI** monorepo. This project is a highly scalable, modern TypeScript workspace powered by **pnpm workspaces** and **Turborepo**.

## 🏗️ Project Structure

```text
.
├── apps/
│   ├── api/            # Express + Prisma backend APIs
│   └── web/            # Main React (Vite) application
├── packages/
│   ├── config/         # Shared TypeScript and ESLint configurations
│   ├── ui/             # Shared React components and utilities
│   └── utils/          # Shared helper libraries
└── turbo.json          # Turborepo task pipeline
```

## 🚀 Getting Started

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

### Backend + Database (Local)

```bash
# 1) Create API env
cp apps/api/.env.example apps/api/.env

# 2) Start PostgreSQL (Docker)
pnpm db:up

# 3) Run migrations and seed integrations catalog
# Apply all existing Prisma migrations, including Instagram token refresh fields.
pnpm db:migrate
pnpm db:seed

# 4) Start API
pnpm dev:api

# 5) Start background processes when testing scheduling or token refresh
pnpm dev:api:worker
pnpm dev:api:cron

# 6) (Optional) Configure frontend API base URL
cp apps/web/.env.example apps/web/.env
```

Integrations catalog endpoint:

```text
GET http://localhost:4000/v1/integrations/catalog
```

Instagram auth URL endpoint:

```text
GET http://localhost:4000/v1/integrations/instagram/auth-url?userId=ACC001
```

Instagram backend notes:

- The API, queue worker, and cron scheduler now run as separate processes.
- The token refresh job runs in the cron process at `03:00 UTC` and refreshes stored long-lived user tokens nearing expiry.
- Existing Instagram connections created before the token refresh migration should reconnect once through OAuth so `encryptedUserToken` and `userTokenExpiresAt` are populated.

---

## 🛠️ Workflow

### 1. Committing Changes

We use **Commitizen** for professional, conventional commit messages.

```bash
git add .
pnpm commit
```

### 2. Releasing

To update the version and generate the **CHANGELOG.md**:

```bash
pnpm release
```

---

## 🏗️ Domain Module Architecture

Backend domain modules follow a strict **SOLID-oriented controller/service/repository** separation for maintainability and testability.

### Content Pipeline Modules

The core content pipeline is split into focused domains:

1.  **Media (`/v1/media`)**:
    Handles object storage (via MinIO/S3), presigned upload URLs, and asset metadata persistence.
2.  **Library (`/v1/library`)**:
    Manages content drafts, metadata (captions, hashtags), and state transitions before scheduling.
3.  **Planner & Scheduler (`/v1/planner`)**:
    Visual calendar logic and BullMQ-backed job scheduling with status tracking and failure handling.

### Platform Integrations (Instagram Example)

Instagram backend has been split into focused services for maintainability:

1. `instagram-auth.service.ts`:
   OAuth URL generation, callback processing, account discovery, debug snapshot capture.
2. `instagram-publishing.service.ts`:
   image/video/carousel/scheduled publishing flows.
3. `instagram-analytics.service.ts`:
   post/account/follower insights, token refresh, connection listing.
4. `instagram.service.ts`:
   facade kept as a stable interface for controllers.

When adding new providers, follow the same split-by-responsibility pattern instead of growing a single large service file.

## 📄 License

MIT
