# Porus — Project Overview

> A full-stack social media management platform. Schedule content, publish across platforms, generate AI captions and images, and track engagement analytics — all from one place.

---

## Table of Contents

1. [Monorepo Layout](#monorepo-layout)
2. [Tech Stack](#tech-stack)
3. [Architecture Overview](#architecture-overview)
4. [Backend Modules](#backend-modules)
5. [Frontend Features](#frontend-features)
6. [Social Media Integrations](#social-media-integrations)
7. [Database Schema](#database-schema)
8. [Content Pipeline](#content-pipeline)
9. [AI Features](#ai-features)
10. [Background Jobs & Workers](#background-jobs--workers)
11. [Publish Strategy Registry](#publish-strategy-registry)
12. [Infrastructure & DevOps](#infrastructure--devops)
13. [Security](#security)
14. [Environment Configuration](#environment-configuration)

---

## Monorepo Layout

```
Post-Terus-Porus-/
├── apps/
│   ├── api/                  # Express/Node.js backend
│   └── web/                  # React/Vite frontend
├── packages/
│   ├── ui/                   # Shared UI utilities
│   └── config/
│       ├── eslint/           # Shared ESLint config
│       └── typescript/       # Shared TypeScript config
├── docs/                     # Architecture & integration docs
├── turbo.json                # Turbo task pipeline
└── pnpm-workspace.yaml       # pnpm workspace definition
```

**Tooling:** pnpm v10 · Turbo v2.8 · Node.js ESM throughout

---

## Tech Stack

### Backend (`apps/api`)

| Concern | Technology |
|---|---|
| Runtime | Node.js (ES modules), TypeScript |
| Framework | Express.js |
| ORM | Prisma v6 |
| Database | PostgreSQL 16 |
| Auth | Clerk (JWT verification) |
| Queue | BullMQ + Redis 7 |
| Object Storage | MinIO (dev) / Cloudflare R2 (prod) |
| AI — Captions & Insights | Google Gemini API (`gemini-2.5-flash`) |
| AI — Image Generation | Hugging Face Inference API |
| Validation | Zod |
| Token Encryption | AES-256 (shared `token-cipher` utility) |
| Testing | Vitest + Supertest |
| Build | tsc (production) · tsx --watch (dev) |

### Frontend (`apps/web`)

| Concern | Technology |
|---|---|
| Framework | React 19 + Vite |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Components | Radix UI primitives |
| Routing | TanStack Router (file-based, type-safe) |
| Server State | TanStack React Query |
| Client State | Zustand |
| Forms | React Hook Form + Zod |
| Tables | TanStack React Table |
| Charts | Recharts |
| Auth | Clerk React SDK |
| HTTP | Axios |
| Notifications | Sonner (toast) |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   React Frontend                    │
│  (TanStack Router · TanStack Query · Zustand)       │
└────────────────────┬────────────────────────────────┘
                     │ REST / JSON
┌────────────────────▼────────────────────────────────┐
│                  Express API                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────────┐ │
│  │  Module  │ │  Module  │ │    Middleware Stack   │ │
│  │ (Domain) │ │ (Domain) │ │  auth · rate-limit   │ │
│  └──────────┘ └──────────┘ │  CORS · error        │ │
│                             └──────────────────────┘ │
│  ┌─────────────────────────────────────────────────┐ │
│  │         Publish Strategy Registry               │ │
│  │  instagram · bluesky · mastodon · reddit        │ │
│  └─────────────────────────────────────────────────┘ │
└────┬─────────────┬────────────────┬──────────────────┘
     │             │                │
┌────▼────┐  ┌─────▼──────┐  ┌─────▼──────┐
│PostgreSQL│  │   Redis    │  │  MinIO/R2  │
│ (Prisma) │  │  (BullMQ)  │  │ (Storage)  │
└─────────┘  └────────────┘  └────────────┘
```

Three separate Node.js process roles:
- **`main.ts`** — HTTP server (port 4000)
- **`worker.ts`** — BullMQ publish worker (concurrency: 5)
- **`cron.ts`** — Scheduled background jobs

---

## Backend Modules

All modules live in `apps/api/src/modules/` and follow a consistent layered architecture:

```
reddit/
├── reddit.module.ts                   # Factory — wires everything
├── reddit.controller.ts               # Router assembly
├── reddit.service.ts                  # Facade (controller talks here only)
├── routes/
│   ├── auth.routes.ts
│   ├── connections.routes.ts
│   ├── publishing.routes.ts
│   └── analytics.routes.ts
├── reddit-auth.service.ts             # OAuth flow
├── reddit-publishing.service.ts       # Publish facade
├── reddit-analytics.service.ts        # Analytics facade
├── reddit-token-refresh.service.ts    # Token lifecycle
├── reddit-token-refresh.job.ts        # Cron definition
├── reddit.repository.ts               # Facade repository
├── reddit-connection.repository.ts
├── reddit-connection-record.repository.ts
├── reddit-primary-connection.repository.ts
├── reddit-content.repository.ts
├── reddit.client.ts                   # Facade client
├── reddit-auth-api.client.ts
├── reddit-account-api.client.ts
├── reddit-media-api.client.ts
├── reddit-access.ts                   # resolveAccessContext helper
├── reddit-api.constants.ts
├── reddit.types.ts
└── reddit.error.ts
```

**Design patterns used:**
- **Facade** — Service, Repository, and Client layers each have a single public facade
- **Strategy** — `IPublishStrategy` per platform, registered in a central registry
- **Repository** — Data access cleanly separated from business logic, sub-repositories per concern

| Module | Files | Responsibility |
|---|---|---|
| `instagram` | 42 | OAuth, image/video/carousel/reels, full insights (reach, saves, likes) |
| `reddit` | 32 | OAuth2, text/link/image posts, karma tracking, post score |
| `mastodon` | 32 | Fediverse per-instance OAuth, text/image posting |
| `bluesky` | 28 | AT Protocol, text/image, followers analytics |
| `analytics` | 13 | AI-powered insights, engagement snapshots, TTL caching |
| `image-generator` | 11 | HuggingFace generation, history, credit system |
| `captions` | 10 | Gemini AI caption generation and suggestions |
| `integrations` | 8 | Provider catalog, connection status checks |
| `scheduler` | 6 | BullMQ + database-mode delayed publishing |
| `chat` | 5 | AI consultant conversation storage |
| `media` | 4 | S3 upload/download, presigned URLs |
| `notifications` | 3 | System and post-event notifications |
| `library` | 3 | Content library item CRUD |
| `onboarding` | 2 | Company info collection |
| `planner` | 1 | Content calendar REST endpoints |
| `security` | 1 | Security utility routes |
| `health` | 1 | Liveness/readiness endpoints |

---

## Frontend Features

All features live in `apps/web/src/features/`:

| Feature | Files | What it covers |
|---|---|---|
| `settings` | 95 | Integrations (connect flows, connected accounts), appearance, billing, notifications, account |
| `image-generator` | 22 | Image creation UI, style picker, generation queue, history |
| `dashboard` | 17 | Overview stats, top posts, upcoming posts, AI insights |
| `content-library` | 17 | Asset grid, filter/search, draft management |
| `content-planner` | 13 | Month/week calendar, post scheduling modal |
| `auth` | 10 | Login, signup, Clerk-based flows |
| `ai-consultant` | 9 | Chat UI, conversation history |
| `notifications` | 8 | Notification bell, toast alerts |
| `video-generator` | 6 | Video creation flow |
| `errors` | 5 | 404, boundary pages |
| `onboarding` | 4 | Welcome wizard, company setup |
| `reports` | 1 | Analytics reporting views |

**Route structure (TanStack Router, file-based):**
```
routes/
├── (auth)/              # Public: login, signup
├── (errors)/            # Error boundaries
└── _authenticated/      # Protected app shell
    ├── index            # Dashboard
    ├── content-planner
    ├── content-library
    ├── image-generator
    ├── video-generator
    ├── ai-consultant
    ├── reports
    ├── notifications
    └── settings/
        ├── integrations
        ├── appearance
        ├── billing
        ├── notifications
        └── account
```

---

## Social Media Integrations

### Fully Implemented

| Platform | Auth Method | Post Types | Analytics |
|---|---|---|---|
| **Instagram** | OAuth2 redirect | Image, Video, Carousel, Reels | Likes, saves, reach, impressions, engagement, followers |
| **Bluesky** | App password (modal) | Text, Image | Followers, likes, reposts, replies |
| **Mastodon** | OAuth2 per-instance | Text, Image, Video | Followers, boosts, favourites |
| **Reddit** | OAuth2 redirect | Text (self), Link, Image | Score, upvote ratio, comment count, karma |

All four share the same connection lifecycle:
1. Connect → store encrypted tokens
2. Publish → strategy pattern
3. Analytics → snapshot-based caching
4. Token refresh → cron job per platform

### Seeded, Not Yet Connected

Facebook · YouTube · TikTok · LinkedIn · X/Twitter · Pinterest · Threads · Snapchat · Tumblr

These are visible in the UI catalog with a "Coming soon" state. The `IntegrationProvider` seed record exists for each; OAuth flows are not yet implemented.

---

## Database Schema

### Social Platform Models (per platform, same pattern)

```
{Platform}Connection
  - id, userId
  - {platform-specific account ID}
  - encryptedToken, encryptedRefreshToken?
  - tokenExpiresAt?
  - account metadata (username, karma, followers...)
  - isPrimary, status, connectedAt, updatedAt

{Platform}Post
  - id, connectionId
  - {platform post ID + URL}
  - caption/title, mediaUrls, mediaType
  - status (DRAFT | POSTED | FAILED), postedAt, errorMessage

{Platform}InsightSnapshot
  - id, connectionId
  - mediaId (null = account-level)
  - scope ('post' | 'account' | '7days' | 'monthly')
  - payload (JSON), fetchedAt
```

### Content Pipeline Models

```
User               — Clerk-linked, company info, onboarding flag
MediaAsset         — S3 key, mimeType, dimensions, upload status
LibraryItem        — title, caption, hashtags, platforms[], status
ScheduledPost      — libraryItemId, platform, scheduledAt, status
IntegrationProvider — slug, name, category, iconKey, sortOrder
```

### AI & Generation Models

```
GeneratedImage          — prompt, style, credits used, result URL
GenerationPromptHistory — audit log per request
UserCredits             — balance, tier, reset schedule
AnalyticsInsightSnapshot — AI-generated insights JSON, TTL fields
```

### Communication Models

```
Chat        — userId, title
ChatMessage — role (user/assistant), content, timestamp
Notification — type, title, body, read flag, userId
```

---

## Content Pipeline

```
Upload media
    ↓
MediaAsset (UPLOADING → READY)
    ↓
Create LibraryItem (DRAFT)
  - attach asset(s)
  - add caption, hashtags, platforms
    ↓
Schedule via Content Planner
    ↓
ScheduledPost (PENDING)
  - platform, scheduledAt, captionOverride
    ↓
BullMQ / DatabasePublishQueue fires at scheduledAt
    ↓
ScheduledPostProcessor
  - resolves strategy from PublishStrategyRegistry
  - fetches presigned media URL
  - calls strategy.publish(context)
    ↓
ScheduledPost (DONE) + {Platform}Post (POSTED)
    ↓
Analytics snapshots collected by cron
```

**Scheduler modes (env `SCHEDULER_DRIVER`):**
- `queue` — BullMQ delayed jobs (requires Redis, recommended for production)
- `database` — polls `scheduled_posts` every 1 minute (free-tier friendly)

---

## AI Features

| Feature | Model | Trigger |
|---|---|---|
| Caption generation | Gemini 2.5 Flash | `/v1/captions/generate` |
| Caption suggestions | Gemini 2.5 Flash | `/v1/captions/suggest` |
| Engagement insights | Gemini 2.5 Flash | Analytics refresh cron |
| Post recommendations | Gemini 2.5 Flash | Analytics refresh cron |
| Image generation | HuggingFace Inference | `/v1/image-generator/generate` |

Insights use a TTL-based cache:
- Free plan: computed on-demand (`AI_INSIGHTS_FREE_TTL_MINUTES=0`)
- Paid plans: refreshed hourly by the analytics cron job

---

## Background Jobs & Workers

### Process Roles

```
# HTTP server
npx tsx src/main.ts

# BullMQ consumer (publish jobs)
npx tsx src/worker.ts

# Cron scheduler
npx tsx src/cron.ts
```

### Registered Cron Jobs

| Job | Schedule | Purpose |
|---|---|---|
| Instagram token refresh | `0 2 * * *` (2am daily) | Refresh long-lived IG tokens before expiry |
| Bluesky session refresh | `0 4 * * *` (4am daily) | Refresh AT Protocol JWT sessions |
| Mastodon token validation | `0 3 * * *` (3am daily) | Mark expired Mastodon tokens |
| **Reddit token refresh** | `*/30 * * * *` (every 30 min) | Refresh 1-hour Reddit access tokens |
| Analytics refresh | `0 */6 * * *` (every 6h) | Pull platform metrics + regenerate AI insights |
| Status sync | periodic | Sync post/analytics status from platforms |
| Quota check | periodic | Monitor API rate limit headroom |
| Credits reset | daily/monthly | Reset user credit balances |
| Database scheduler | `*/1 * * * *` | Poll due posts (when `SCHEDULER_DRIVER=database`) |

---

## Publish Strategy Registry

```typescript
// apps/api/src/workers/strategies/strategy.registry.ts

strategies.register('instagram', new InstagramPublishStrategy())
strategies.register('bluesky',   new BlueskyPublishStrategy())
strategies.register('mastodon',  new MastodonPublishStrategy())
strategies.register('reddit',    new RedditPublishStrategy())
```

Each strategy implements:

```typescript
interface IPublishStrategy {
  publish(context: PublishContext): Promise<string>
}

type PublishContext = {
  userId: string
  mediaUrl: string
  mediaUrls?: string[]
  caption: string
  mimeType: string
  mimeTypes?: string[]
  platform: string
}
```

The registry is instantiated in all three process entry points (`main.ts`, `worker.ts`, `cron.ts`) so strategies are available wherever publishing can occur.

---

## Infrastructure & DevOps

### Local Services (docker-compose)

```yaml
postgres:  PostgreSQL 16  — port 5432
minio:     MinIO          — port 9000 (S3), 9001 (console)
redis:     Redis 7        — port 6379
```

All three services have health checks and persistent named volumes.

### Production Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel (preview per branch, production on main) |
| API | Vercel (Fluid Compute, `SCHEDULER_DRIVER=database`) |
| Database | Neon Postgres (via Vercel Marketplace) |
| Object Storage | Cloudflare R2 |
| Cron jobs | cron-job.org (all 9 jobs, `x-scheduler-token` auth) |

Vercel preview URLs are automatically allowed via `ALLOW_VERCEL_PREVIEW_ORIGINS=true` + `VERCEL_PREVIEW_SUFFIX=.vercel.app`.

### Build Pipeline (Turbo)

```json
{
  "build":  { "outputs": ["dist/**"] },
  "dev":    { "persistent": true, "cache": false },
  "lint":   {}
}
```

---

## Security

This section documents every security control in the codebase — what it is, where it lives, and why it exists.

---

### 1. Authentication — Clerk JWT

**Location:** `apps/api/src/middleware/auth.ts`

All protected routes use the `requireAuth` middleware. It:
1. Extracts the `Authorization: Bearer <token>` header
2. Verifies the JWT with Clerk's backend SDK
3. Looks up the internal `userId` from Clerk's `clerkId`
4. Attaches the user object to `res.locals.user`

Routes call `getAuthUser(res)` to retrieve the verified user — if called without the middleware it throws, preventing accidental unauthenticated access.

```typescript
// Every protected route starts with:
router.get('/...', requireAuth, async (req, res, next) => { ... })
```

Admin-only routes use an additional `adminOnly` middleware.

---

### 2. OAuth Token Encryption at Rest

**Location:** `apps/api/src/shared/security/token-cipher.ts`

All third-party OAuth tokens (Instagram, Bluesky, Reddit, Mastodon) are encrypted before being stored in the database and decrypted only at the moment they are used.

- **Algorithm:** AES-256 (256-bit key)
- **Key:** `TOKEN_ENCRYPTION_KEY` environment variable — must be exactly 64 hex characters (32 bytes)
- **Functions:** `encryptToken(plaintext)` → `encryptedToken`, `decryptToken(encrypted)` → `plaintext`

This means a database dump does not expose any live OAuth credentials. An attacker must also have the encryption key.

```typescript
// Storing a new connection:
encryptedToken: encryptToken(accessToken),
encryptedRefreshToken: encryptToken(refreshToken),

// Using a connection:
const accessToken = decryptToken(connection.encryptedToken)
```

---

### 3. Rate Limiting

**Location:** `apps/api/src/shared/security/rate-limit.middleware.ts`

Two rate limiters are applied:

| Limiter | Scope | Applied to |
|---|---|---|
| `generalRateLimiter` | All requests | Entire Express app (global) |
| `authRateLimiter` | OAuth endpoints | `/auth-url` and `/callback` routes |

The auth rate limiter is stricter to prevent OAuth flow abuse and brute-force state enumeration.

When running behind a reverse proxy (Railway, Render), `app.set('trust proxy', 1)` is set so rate limiting is based on the real client IP from `X-Forwarded-For`, not the proxy IP.

---

### 4. CORS

**Location:** `apps/api/src/app.ts` — `cors()` middleware

Origin validation logic:

1. **Exact match** — `WEB_ORIGIN`, `FRONTEND_URL`, and any `WEB_ORIGINS` comma-separated list
2. **Localhost dev** — `localhost:3000`, `localhost:5173`, `localhost:5174` always allowed
3. **Vercel preview domains** — if `ALLOW_VERCEL_PREVIEW_ORIGINS=true`, any origin ending in `VERCEL_PREVIEW_SUFFIX` (default `.vercel.app`) is allowed
4. **Everything else** — rejected with `CORS blocked origin: {origin}`

`credentials: true` is set so the browser sends cookies and `Authorization` headers cross-origin.

---

### 5. OAuth State Parameter (CSRF Protection)

**Location:** `apps/api/src/modules/{platform}/` — each `*-oauth-state.service.ts`

Every OAuth flow embeds a cryptographically random nonce in the `state` parameter to prevent CSRF attacks on the callback endpoint.

```typescript
const payload = {
  userId,
  nonce: randomUUID(),   // <-- prevents CSRF
  redirectTo,
}
const state = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
```

The state is base64url-encoded JSON. On callback:
- The state is decoded and the `userId` is extracted
- The nonce ties this specific callback to this specific auth initiation
- `redirectTo` is validated to only allow paths starting with `/` — preventing open redirect attacks

```typescript
// Safe redirect guard in auth routes:
if (redirectTo.startsWith('/')) {
  return new URL(redirectTo, webOriginValue)
}
// Falls back to /settings/integrations for anything else
return new URL('/settings/integrations', webOriginValue)
```

---

### 6. Redirect Safety (Open Redirect Prevention)

**Location:** `apps/api/src/modules/{platform}/routes/auth.routes.ts` — `buildSafeRedirectUrl()`

After OAuth callbacks, the API redirects the browser back to the frontend. The redirect URL is constructed as:

```typescript
function buildSafeRedirectUrl(redirectTo: string | undefined, webOrigin: string) {
  if (!redirectTo) return new URL('/settings/integrations', webOrigin)
  if (redirectTo.startsWith('/')) return new URL(redirectTo, webOrigin)
  return new URL('/settings/integrations', webOrigin)   // reject absolute URLs
}
```

This means:
- Only relative paths (starting with `/`) are accepted
- Absolute URLs are silently dropped and replaced with the safe default
- The base is always the server's own `WEB_ORIGIN` — not user-supplied

---

### 7. Input Validation — Zod Schemas

**Location:** `*.types.ts` in every module

All incoming request data (query params, body, path params) is parsed through Zod schemas before use. Invalid data throws a `ZodError`, caught by the central error middleware and returned as a structured 400 response.

```typescript
// Example: Reddit auth URL request
export const authUrlQuerySchema = z.object({
  userId: z.string().min(1),
  redirectTo: z.string().optional(),
})

// In route handler:
const query = authUrlQuerySchema.parse(req.query)
// If parse fails → ZodError → 400 response, handler never runs
```

This prevents:
- SQL injection via ORM (Prisma parameterises all queries; Zod ensures types are correct before reaching Prisma)
- Type coercion attacks (Zod catches unexpected shapes before any business logic runs)
- Missing required field bugs that could expose internal errors

---

### 8. Centralised Error Handling

**Location:** `apps/api/src/middleware/error.middleware.ts`

All unhandled errors are caught by a single Express error middleware at the end of the middleware chain. It:
- Logs the error server-side
- Returns a sanitised JSON response (never raw stack traces in production)
- Maps known error types (ZodError, known HTTP errors) to appropriate status codes

This prevents internal implementation details (file paths, database schema, stack traces) from leaking to clients.

---

### 9. Request Context Middleware

**Location:** `apps/api/src/middleware/request-context.middleware.ts`

Attaches a unique request ID to every request for tracing. Raw request bodies are preserved (`req.rawBody`) for webhook signature verification (Clerk webhooks use `CLERK_WEBHOOK_SECRET` to verify payloads via HMAC).

---

### 10. Webhook Signature Verification

**Location:** Clerk webhook handler

Incoming Clerk webhooks (user creation, deletion events) are verified using `CLERK_WEBHOOK_SECRET` via HMAC signature checking. Requests with invalid signatures are rejected before any handler logic runs.

---

### 11. Reddit-Specific: Basic Auth for Token Exchange

**Location:** `apps/api/src/modules/reddit/reddit-auth-api.client.ts`

Reddit's token endpoint requires HTTP Basic authentication (`client_id:client_secret` base64-encoded), not a form body or bearer token. The client correctly implements this:

```typescript
const credentials = Buffer.from(`${REDDIT_APP_ID}:${REDDIT_APP_SECRET}`).toString('base64')
headers: { Authorization: `Basic ${credentials}` }
```

Reddit also **requires a `User-Agent` header** on every API call — missing it causes rate limiting or rejection. The `REDDIT_USER_AGENT` constant is injected into every Reddit API call automatically.

---

### 12. Mastodon-Specific: Per-Instance App Registration Cache

**Location:** `apps/api/src/modules/mastodon/mastodon-auth-api.client.ts`

Because Mastodon is federated (each instance is a separate server), the app must register OAuth credentials with each instance the user connects from. An in-memory `Map<instanceUrl, {clientId, clientSecret}>` caches registrations for the process lifetime to avoid redundant registration calls. This cache is per-process and is lost on restart (safe — re-registration just creates a new app entry on the instance).

---

### 13. Secret Management Summary

| Secret | Stored | Used for |
|---|---|---|
| `TOKEN_ENCRYPTION_KEY` | Env var (never committed) | AES-256 encryption of all OAuth tokens |
| `CLERK_SECRET_KEY` | Env var | JWT verification |
| `CLERK_WEBHOOK_SECRET` | Env var | Webhook HMAC validation |
| `INSTAGRAM_APP_SECRET` | Env var | OAuth token exchange |
| `REDDIT_APP_SECRET` | Env var | OAuth Basic auth for token exchange |
| `GEMINI_API_KEY` | Env var | AI API calls |
| `HF_API_TOKEN` | Env var | HuggingFace API |
| `MINIO_SECRET_KEY` / R2 key | Env var | Object storage |
| DB passwords / Redis URL | Env var | Database & queue access |

`.env.local` and `.env.production` are not committed to the repository (in `.gitignore`). `.env.example` contains only placeholder values.

---

## Environment Configuration

The API loads environment files in priority order (first loaded wins):

```
1. .env.local          ← highest priority (local overrides)
2. .env.production      ← loaded when NODE_ENV=production
   OR .env.development  ← loaded when NODE_ENV=development
3. .env                ← lowest priority (shared defaults)
```

All variables are validated at startup with Zod. If any required variable is missing or invalid, the process throws immediately with a clear error listing the offending fields — preventing silent misconfiguration.

Key groups:

```env
# Core
PORT, DATABASE_URL, REDIS_URL

# Auth
CLERK_SECRET_KEY, CLERK_WEBHOOK_SECRET

# Security
TOKEN_ENCRYPTION_KEY          # 64 hex chars (32 bytes) — AES-256

# Platform OAuth
INSTAGRAM_APP_ID, INSTAGRAM_APP_SECRET, INSTAGRAM_REDIRECT_URI
REDDIT_APP_ID, REDDIT_APP_SECRET, REDDIT_REDIRECT_URI, REDDIT_USER_AGENT
MASTODON_REDIRECT_URI
BLUESKY_SERVICE_URL

# AI
GEMINI_API_KEY, GEMINI_MODEL
GEMINI_INSIGHTS_API_KEY, GEMINI_INSIGHTS_MODEL
HF_API_TOKEN

# Storage
MINIO_ENDPOINT, MINIO_PORT, MINIO_ACCESS_KEY, MINIO_SECRET_KEY, MINIO_BUCKET

# Scheduler
SCHEDULER_DRIVER             # 'queue' (BullMQ) | 'database' (polling)
SCHEDULER_PROCESS_BATCH_SIZE # default 10

# CORS
WEB_ORIGIN, WEB_ORIGINS
ALLOW_VERCEL_PREVIEW_ORIGINS, VERCEL_PREVIEW_SUFFIX
TRUST_PROXY
```
