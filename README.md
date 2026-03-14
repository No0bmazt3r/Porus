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
pnpm db:migrate --name init
pnpm db:seed

# 4) Start API
pnpm dev:api

# 5) (Optional) Configure frontend API base URL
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

## 🛰️ Future Backend Integration

`apps/api` is now included for integrations catalog and PostgreSQL-backed data.
Future domain modules can follow the same modular structure:

1. `repository` (data access)
2. `service` (business logic)
3. `controller` (transport)

### SOLID-Oriented Module Boundaries (Current)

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
