<p align="center">
  <img src="apps/web/public/images/favicon.png" alt="Porus logo" width="160">
</p>

<h1 align="center">Porus</h1>

<p align="center">
  <b>Post terus, all from one place.</b><br>
  Upload your content once, schedule it to eight social platforms, and see how it performed on one dashboard, with AI insights on what to post next.
</p>

<p align="center">
  <img alt="PLATFORMS 8" src="https://img.shields.io/badge/PLATFORMS-8-2E3192?style=for-the-badge&labelColor=1B1A2E">
  <img alt="VERSION 0.2.0" src="https://img.shields.io/badge/VERSION-0.2.0-B9A9E0?style=for-the-badge&labelColor=1B1A2E">
  <img alt="DEPLOY MANUAL" src="https://img.shields.io/badge/DEPLOY-MANUAL-F4F2FA?style=for-the-badge&labelColor=1B1A2E">
</p>

<p align="center"><sub>built with</sub></p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React%2019-20232A?style=flat&logo=react&logoColor=61DAFB">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS%204-06B6D4?style=flat&logo=tailwindcss&logoColor=white">
  <img alt="TanStack" src="https://img.shields.io/badge/TanStack%20Router%20%2B%20Query-FF4154?style=flat&logo=reactquery&logoColor=white">
</p>

<p align="center">
  <img alt="Express" src="https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white">
  <img alt="Prisma" src="https://img.shields.io/badge/Prisma-2D3748?style=flat&logo=prisma&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white">
  <img alt="Clerk" src="https://img.shields.io/badge/Clerk-6C47FF?style=flat&logo=clerk&logoColor=white">
  <img alt="Gemini" src="https://img.shields.io/badge/Gemini-8E75B2?style=flat&logo=googlegemini&logoColor=white">
  <img alt="Cloudflare R2" src="https://img.shields.io/badge/Cloudflare%20R2-F38020?style=flat&logo=cloudflare&logoColor=white">
  <img alt="Vercel" src="https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white">
  <img alt="pnpm + Turborepo" src="https://img.shields.io/badge/pnpm%20%2B%20Turborepo-F69220?style=flat&logo=pnpm&logoColor=white">
</p>

---

## Contents

1. [The problem](#the-problem)
2. [How it works](#how-it-works)
3. [Platforms](#platforms)
4. [Pages](#pages)
5. [Getting started](#getting-started)
6. [Architecture](#architecture)
7. [Deployment](#deployment)
8. [Docs](#docs)

---

## The problem

Posting the same piece of content to Instagram, Facebook, Reddit, Bluesky and the rest means logging in to each one, uploading the same file again and again, and remembering to do it at the right time. Then you have to check each app separately to see what worked. A small team or a solo creator loses hours a week to that.

## How it works

<div align="center">

| Step | What happens |
|---|---|
| **Connect** | Link your accounts on **Settings → Integrations**. Most platforms use OAuth; Bluesky uses an app password and Mastodon asks for your instance first. Tokens are encrypted (AES-256) before they're stored |
| **Upload** | Drop images and videos into the **Content Library**. Files go to object storage (MinIO locally, Cloudflare R2 in production) and become library items with a caption |
| **Schedule** | Pick a library item on the **Content Planner** calendar, choose platforms and a time, and optionally override the caption per platform. Each platform becomes its own scheduled post |
| **Publish** | Every minute the scheduler picks up due posts and hands each one to that platform's publish strategy. A post moves `PENDING → PROCESSING → PUBLISHED`, or `FAILED` with the error and attempt count kept |
| **Learn** | Analytics are pulled from each platform every few hours and cached as snapshots. The **Dashboard** shows reach, engagement and top posts, and Gemini turns them into suggestions |

</div>

- **One post, many platforms, independent results.** A failure on Reddit doesn't stop the Instagram post. Each one gets its own status and a notification.
- **No queue server needed.** The scheduler runs on Postgres alone (`SCHEDULER_DRIVER=database`), so production needs no Redis.
- **Tokens stay fresh.** Background jobs refresh every platform's token before it expires, from every 30 minutes (Reddit, YouTube) to daily (Instagram, Mastodon, Bluesky, Pinterest, Facebook).
- **YouTube quota is tracked.** Uploads are counted against the daily API quota so a busy day doesn't get the app blocked.

## Platforms

<div align="center">

| Platform | Connects with | Publishes |
|---|---|---|
| Instagram | Meta OAuth (Graph API) | Images, videos, carousels, reels |
| Facebook | Meta OAuth (Graph API) | Page posts |
| Bluesky | Handle + app password (AT Protocol) | Text and images |
| Mastodon | OAuth, per instance | Text and images |
| Reddit | OAuth 2 | Text, link and image posts |
| Tumblr | OAuth | Posts |
| Pinterest | OAuth | Pins |
| YouTube | Google OAuth | Videos |

</div>

Each platform lives in its own module under `apps/api/src/modules/<platform>/` with the same layout (auth, connections, publishing, analytics, token refresh) and registers one publish strategy in `apps/api/src/runtime/container.ts`. [docs/SOCIAL_INTEGRATION_ARCHITECTURE.md](docs/SOCIAL_INTEGRATION_ARCHITECTURE.md) walks through adding a new one.

## Pages

<div align="center">

| Path | What it shows |
|---|---|
| `/sign-in`, `/sign-up` | Clerk sign-in with Google, Apple or Facebook, plus email with OTP |
| `/onboarding` | First-run wizard: company name, logo, connect a first platform, review |
| `/` | Dashboard: top stats, performance chart, top and upcoming posts, connected platforms, AI suggestions |
| `/content-library` | Your uploaded media, with search, filters and drafts |
| `/content-planner` | Month and week calendar for scheduling posts |
| `/reports` | Analytics reports |
| `/notifications` | Publish results and system notices |
| `/settings/*` | Integrations, appearance (light and dark), notifications, billing |

</div>

Everything except the auth and error pages sits behind `_authenticated/`, which redirects to sign-in without a Clerk session.

## Getting started

### 1. Prerequisites

<div align="center">

| Tool | Version |
|---|---|
| Node.js | 24 |
| pnpm | 10 (pinned in `package.json`; `corepack enable` picks it up) |
| Docker | Any recent version, for local Postgres and MinIO |

</div>

You also need a [Clerk](https://clerk.com) app. Platform keys are only needed for the platforms you want to test, but the API won't start without *some* value for the Instagram and Reddit ones, so placeholders are fine.

### 2. Install and run

```bash
pnpm install
cp apps/api/.env.example apps/api/.env.local
cp apps/web/.env.example apps/web/.env.local
pnpm db:up                                    # Postgres 16, MinIO, Redis
pnpm --filter @porus/api minio:bootstrap      # creates the media bucket
pnpm db:migrate && pnpm db:seed               # schema + integration catalog
pnpm dev                                      # API on :4000, web on :5173
```

The scheduler and token jobs run in a separate process. Start it with `pnpm dev:api:cron` when you want scheduled posts to actually go out locally. MinIO's console is at http://localhost:9001.

### 3. Configuration

The API reads `apps/api/.env.local`, then `.env.production` or `.env.development`, then `.env`. Every variable is validated in `apps/api/src/shared/env.ts`, and the app refuses to start if a required one is missing.

<div align="center">

| Variable | Required | What it does |
|---|---|---|
| `DATABASE_URL` | yes | Postgres connection string. Local: `postgresql://porus:porus@localhost:5432/porus_api` |
| `CLERK_SECRET_KEY` | yes | Verifies Clerk sessions |
| `CLERK_WEBHOOK_SECRET` | no | Svix signing secret, so Clerk can sync users into Postgres |
| `TOKEN_ENCRYPTION_KEY` | yes | Encrypts platform tokens. Make one with `openssl rand -hex 32` and never change it, or stored tokens become unreadable |
| `MINIO_*` | keys yes | Object storage. Defaults point at local MinIO; for R2 set the endpoint, port 443, SSL on and the public base URL |
| `<PLATFORM>_APP_ID`, `_APP_SECRET`, `_REDIRECT_URI` | Instagram and Reddit | One set per platform. Redirect URIs default to `localhost:4000` and must point at the API domain in production |
| `GEMINI_INSIGHTS_API_KEY` | no | Turns on AI insights on the dashboard |
| `SCHEDULER_TRIGGER_TOKEN` | prod | Guards the `/v1/internal/*` endpoints that cron-job.org calls |
| `WEB_ORIGIN`, `FRONTEND_URL`, `API_PUBLIC_URL` | prod | Where the web app and API live, for CORS and OAuth redirects |

</div>

The web app needs `VITE_API_BASE_URL`, `VITE_CLERK_PUBLISHABLE_KEY` and `VITE_VAPID_PUBLIC_KEY`.

### 4. Commands

<div align="center">

| Command | What it does |
|---|---|
| `pnpm dev` | API and web together through Turborepo |
| `pnpm dev:api:cron` | The scheduler and background jobs |
| `pnpm db:up` / `db:down` | Start or stop the local Docker services |
| `pnpm db:migrate` | Create and apply a Prisma migration locally |
| `pnpm db:reset` | Drop the local database and re-apply every migration |
| `pnpm db:seed` | Load the integration catalog (idempotent) |
| `pnpm build` · `pnpm lint` | Build or lint every package |
| `pnpm commit` | Commitizen prompt for a conventional commit |
| `pnpm release` | Bump the version and update `CHANGELOG.md` |

</div>

### 5. Repository layout

```
apps/
  api/                    Express API (@porus/api)
    src/
      main.ts             HTTP server, port 4000
      cron.ts             scheduler + background jobs process
      app.ts              middleware stack and route mounting
      modules/            one folder per domain: each platform, analytics, library, media,
                          planner, scheduler, notifications, onboarding, internal (cron endpoints)
      workers/strategies/ one publish strategy per platform, plus the registry
      jobs/               status sync (5 min) and YouTube quota check (hourly)
      runtime/            dependency container and background job wiring
      middleware/         Clerk auth, admin guard, request context, errors
      shared/             env validation, pino logger, Prisma client, token cipher
    prisma/               schema, migrations, seed and the integration catalog JSON
    api/index.ts          Vercel serverless entry
    deploy/               docker-compose + Caddyfile for a self-hosted VM
    docker-compose.yml    local Postgres, MinIO, Redis
  web/                    React app (porus-ai)
    src/
      routes/             TanStack file routes: (auth), (errors), _authenticated
      features/           dashboard, content-library, content-planner, settings, reports, ...
      components/ hooks/ stores/ lib/ styles/
packages/config/          shared TypeScript config
docs/                     architecture, integration and deployment notes
.github/workflows/        manual deploys for the API and web app
```

## Architecture

### Tech stack

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/stack-dark.png">
    <img src="docs/stack.png" alt="Tech stack: a creator's browser loads the React web app on Vercel, which calls the Express API, also on Vercel. The web app signs in through Clerk, which sends webhooks to the API. The API reads and writes Neon Postgres through Prisma, stores media in Cloudflare R2, asks Gemini for insights, and publishes to Facebook, YouTube, Instagram, Reddit, Pinterest, Tumblr, Bluesky and Mastodon. cron-job.org triggers the API's internal jobs, and GitHub Actions deploys it by hand. pnpm and Turborepo run the monorepo." width="900">
  </picture>
</p>

### System tiers

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/architecture-tiers-dark.png">
    <img src="docs/architecture-tiers.png" alt="Tiered architecture. Tier 1, presentation: the React web app with the dashboard, content library, content planner and settings pages. Tier 2, application: the Express API in three subsystems, access and security (API gateway, token vault and Clerk user sync), content pipeline (media and library, planner and scheduler) and publishing and insights (the publish strategy registry and analytics with Gemini). Tier 3A, data: Neon Postgres through Prisma and Cloudflare R2. Tier 3B, external services: Clerk, Gemini and the eight social platform APIs. Alongside, an operations column holds manual GitHub Actions deploys, pino structured logging, and the background jobs that cron-job.org triggers." width="900">
  </picture>
</p>

Sources: [docs/stack.html](docs/stack.html), drawn with [stack-diagram](https://github.com/caru-ini/stack-diagram) (one file with a light and dark theme), and [docs/architecture-tiers.html](docs/architecture-tiers.html) plus a dark version, drawn with [diagram-design](https://github.com/cathrynlavery/diagram-design). Both use the Porus theme colours. Brand logos are trademarks of their owners.

<details>
<summary><b>Publishing a scheduled post, step by step</b></summary>

```mermaid
sequenceDiagram
  participant W as Web app
  participant A as API
  participant D as Postgres
  participant C as Cron trigger
  participant S as Platform strategy
  W->>A: POST /v1/planner/schedule
  A->>D: one ScheduledPost per platform, PENDING
  loop every minute
    C->>A: /v1/internal/scheduler/process-due
    A->>D: claim due posts, mark PROCESSING
    A->>S: publish(post)
    alt success
      S-->>A: platform post id
      A->>D: PUBLISHED + notification
    else error
      A->>D: FAILED, attemptCount + 1, error kept
    end
  end
```

</details>

In production there's no long-running process: cron-job.org calls the internal endpoints (process due posts, status sync, quota check, analytics refresh, token refreshes) on the serverless API. On a VM or locally, `cron.ts` runs the same jobs in-process with `node-cron`.

<div align="center">

| Data | Models |
|---|---|
| Users and catalog | `User` (synced from Clerk), `IntegrationProvider` |
| Per platform | `<Platform>Connection`, `<Platform>Post`, `<Platform>InsightSnapshot`, plus `YoutubeQuotaLedger` |
| Content pipeline | `MediaAsset`, `LibraryItem`, `ScheduledPost` |
| Analytics and alerts | `AnalyticsInsightSnapshot`, `Notification` |

</div>

## Deployment

Deploys are **manual only**: both workflows run from GitHub → Actions → *Run workflow*, and pushing to `main` deploys nothing. Keep Vercel's Git auto-deploy turned off on both projects too.

<div align="center">

| Layer | Runs on (free tier) |
|---|---|
| Web app | Vercel Hobby, static Vite build (root `vercel.json`) |
| API | Vercel Hobby, one serverless function (`apps/api/api/index.ts`) |
| Database | Neon Postgres |
| Media | Cloudflare R2 |
| Auth | Clerk |
| Scheduled jobs | cron-job.org |

</div>

<div align="center">

| Workflow | What it does |
|---|---|
| **Deploy Backend to Vercel** | Checks there's a single lockfile, validates migration order, lints, wakes Neon and clears stale advisory locks, runs `prisma migrate deploy` and the seed, then builds and deploys the API |
| **Deploy Frontend to Vercel** | Lints, builds the web app and deploys it |

</div>

Deploy the backend first. The full setup, every env var and the known gotchas are in [docs/FREE_DEPLOYMENT.md](docs/FREE_DEPLOYMENT.md). The cron jobs are listed in [docs/CRON_JOB_ORG_SETUP.md](docs/CRON_JOB_ORG_SETUP.md).

## Docs

<div align="center">

| Doc | Covers |
|---|---|
| [PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md) | The whole system in one place |
| [SOCIAL_INTEGRATION_ARCHITECTURE.md](docs/SOCIAL_INTEGRATION_ARCHITECTURE.md) | How a platform module is built and how to add one |
| [CONTENT_LIBRARY.md](docs/CONTENT_LIBRARY.md) · [CONTENT_PLANNER.md](docs/CONTENT_PLANNER.md) | Upload and scheduling flows |
| [clerk-auth-guide.md](docs/clerk-auth-guide.md) | Clerk setup and webhooks |
| [FREE_DEPLOYMENT.md](docs/FREE_DEPLOYMENT.md) | Deploying on free tiers |
| [CHANGELOG.md](CHANGELOG.md) | Release history |

</div>
