# Social Media Integration Architecture

This document describes how social media integrations are structured in this codebase. Use it as the reference when planning a new provider integration (TikTok, LinkedIn, Twitter/X, YouTube, etc.).

---

## Overview

Each social media provider is implemented as a **self-contained module** under `apps/api/src/modules/<provider>/`. The module plugs into three shared systems:

1. **Scheduler** — platform-agnostic post scheduling (BullMQ or DB polling)
2. **Analytics** — dashboard metrics and snapshot storage
3. **Background jobs** — cron-based token refresh and insight syncing

Instagram is the reference implementation. Every new provider should follow the same structure.

**Currently implemented providers:** `instagram`, `bluesky`, `mastodon`, `reddit`. All four are registered in `apps/api/src/runtime/background.ts` (strategy + background jobs) and exposed in the frontend integrations settings page.

---

## Directory Structure (Reference: Instagram)

```
apps/api/src/modules/instagram/
│
├── instagram.module.ts                        # Wires up all services; exports router + background jobs
├── instagram.controller.ts                    # HTTP entry point; delegates to InstagramService
│
├── routes/
│   ├── auth.routes.ts                         # OAuth connect/callback/disconnect endpoints
│   ├── connections.routes.ts                  # Multi-account management endpoints
│   ├── publishing.routes.ts                   # Publish and schedule post endpoints
│   └── analytics.routes.ts                    # Insights endpoints
│
├── # --- SERVICE LAYER ---
├── instagram.service.ts                       # FACADE: top-level entry point for controller
│
├── # Auth
├── instagram-auth.service.ts                  # OAuth flow coordination
├── instagram-oauth-callback.service.ts        # Code exchange, token resolution
├── instagram-oauth-page-processor.service.ts  # Maps platform pages to accounts
├── instagram-oauth-state.service.ts           # Encode/decode OAuth state param
│
├── # Publishing
├── instagram-publishing.service.ts            # FACADE: dispatches to immediate vs scheduled
├── instagram-post-publishing.service.ts       # FACADE: dispatches by media type
├── instagram-post-scheduling.service.ts       # Scheduled post validation + setup
├── instagram-image-post.service.ts            # Image container → publish workflow
├── instagram-video-post.service.ts            # Video/Reel container → publish workflow
├── instagram-carousel-post.service.ts         # Multi-item carousel workflow
├── instagram-media-polling.service.ts         # Exponential backoff polling for container readiness
│
├── # Analytics
├── instagram-analytics.service.ts             # FACADE: insights + connection management
├── instagram-insights.service.ts              # FACADE: aggregates post/account/follower insights
├── instagram-post-insights.service.ts         # Fetches and stores per-post metrics
├── instagram-account-insights.service.ts      # Fetches account-level metrics
├── instagram-follower-insights.service.ts     # Fetches follower stats/demographics
├── instagram-connection-management.service.ts # Token refresh, list, disconnect, set primary
│
├── # Token management
├── instagram-token-refresh.service.ts         # Refreshes expiring long-lived tokens
├── instagram-token-refresh.job.ts             # Cron job: runs token refresh daily
│
├── # --- DATA ACCESS LAYER ---
├── instagram.repository.ts                    # FACADE: top-level repository entry point
├── instagram-connection.repository.ts         # Delegates connection operations
├── instagram-connection-record.repository.ts  # Prisma queries for connection records
├── instagram-primary-connection.repository.ts # Transaction logic for primary connection
├── instagram-content.repository.ts            # Post records and insight snapshots
│
├── # --- API CLIENT LAYER ---
├── instagram.client.ts                        # FACADE: dispatches to specific API clients
├── instagram-auth-api.client.ts               # Facebook OAuth endpoints
├── instagram-account-api.client.ts            # Account/profile/insights endpoints
├── instagram-media-api.client.ts              # Media container + publish endpoints
│
├── # --- SHARED ---
├── instagram.types.ts                         # Zod schemas + TypeScript types
├── instagram.error.ts                         # Error parsing/normalization
├── instagram-api.constants.ts                 # Base URLs, API version constants
├── instagram-access.ts                        # Helper: resolves connection + decrypts token
├── instagram-insights-helpers.ts              # Shared transforms for insights payloads
└── instagram-oauth-debug.store.ts             # Dev-only OAuth debug trace buffer
```

> Provider-specific media types are allowed: e.g. Reddit ships an extra `reddit-link-post.service.ts` for link submissions — a media type unique to Reddit. Add similar files for your provider if it supports post types outside the image/video/carousel set.

---

## Class Hierarchy

```
InstagramService (Facade — controller talks only to this)
├── InstagramAuthService
│   ├── InstagramOauthStateService
│   └── InstagramOauthCallbackService
│       └── InstagramOauthPageProcessorService
│
├── InstagramPublishingService
│   ├── InstagramPostPublishingService
│   │   ├── InstagramImagePostService
│   │   ├── InstagramVideoPostService
│   │   └── InstagramCarouselPostService
│   │       └── InstagramMediaPollingService (shared)
│   └── InstagramPostSchedulingService
│       └── InstagramMediaPollingService (shared)
│
└── InstagramAnalyticsService
    ├── InstagramInsightsService
    │   ├── InstagramPostInsightsService
    │   ├── InstagramAccountInsightsService
    │   └── InstagramFollowerInsightsService
    └── InstagramConnectionManagementService

InstagramClient (Facade — all HTTP calls go through this)
├── InstagramAuthApiClient
├── InstagramAccountApiClient
└── InstagramMediaApiClient

InstagramRepository (Facade — all DB access goes through this)
├── InstagramConnectionRepository
│   ├── InstagramConnectionRecordRepository
│   └── InstagramPrimaryConnectionRepository
└── InstagramContentRepository
```

---

## Design Patterns Used

| Pattern | Where | Purpose |
|---|---|---|
| **Facade** | Service, Client, Repository layers | Stable API surface; hides internal complexity from callers |
| **Strategy** | `PublishStrategyRegistry` + `IPublishStrategy` | Platform-agnostic publishing dispatch in the scheduler |
| **Repository** | All data access | Abstracts Prisma from business logic |
| **Polling/Retry** | `InstagramMediaPollingService` | Exponential backoff for eventual-consistency APIs |
| **Factory** | `instagram.module.ts` | Wires all dependencies together in one place |

---

## How the Scheduler Connects to a Provider

The scheduler (`apps/api/src/modules/scheduler/`) is **completely platform-agnostic**. It knows nothing about Instagram, TikTok, or any other provider. Each provider plugs in via a **publish strategy**.

### Strategy Interface

```typescript
// apps/api/src/workers/strategies/strategy.registry.ts
interface IPublishStrategy {
  publish(context: PublishContext): Promise<string> // returns mediaId
}

interface PublishContext {
  userId: string
  mediaUrl: string        // primary media URL
  mediaUrls?: string[]    // for carousels
  caption: string
  mimeType: string        // e.g. 'image/jpeg', 'video/mp4'
  mimeTypes?: string[]
  platform: string
}
```

### Strategy Registration

```typescript
// apps/api/src/runtime/background.ts
const strategies = new PublishStrategyRegistry()
strategies.register('instagram', new InstagramPublishStrategy())
// strategies.register('tiktok', new TikTokPublishStrategy())   ← add new provider here
```

### Adding a New Provider to the Scheduler

1. Create `apps/api/src/workers/strategies/<provider>.strategy.ts`
2. Implement `IPublishStrategy`
3. Register it in `background.ts` — **no other scheduler changes needed**

---

## Database Schema

### Per-Provider Tables

Each provider owns its own tables. Instagram uses:

```prisma
model InstagramConnection {
  id                  String
  userId              String
  igUserId            String                      // provider's account ID
  pageId              String                      // intermediate page/channel ID (if applicable)
  encryptedToken      String                      // page/account access token (encrypted)
  encryptedUserToken  String?                     // long-lived user token for refresh (encrypted)
  tokenExpiresAt      DateTime?
  userTokenExpiresAt  DateTime?
  username            String?
  name                String?
  followersCount      Int?
  isPrimary           Boolean   @default(false)   // which account to use by default
  status              InstagramConnectionStatus   // CONNECTED | DISCONNECTED | TOKEN_EXPIRED | REFRESH_FAILED
  connectedAt         DateTime
  updatedAt           DateTime

  posts             InstagramPost[]
  insightSnapshots  InstagramInsightSnapshot[]

  @@unique([userId, igUserId])
}

model InstagramPost {
  id                 String
  connectionId       String
  instagramMediaId   String?     // provider's media ID after publishing
  instagramPermalink String?
  caption            String
  mediaUrls          Json
  mediaType          InstagramMediaType  // IMAGE | VIDEO | REELS | CAROUSEL_ALBUM
  status             InstagramPostStatus // DRAFT | POSTED | FAILED
  postedAt           DateTime?
  errorMessage       String?
}

model InstagramInsightSnapshot {
  id           String
  connectionId String
  mediaId      String?    // null for account-level snapshots
  scope        String     // 'post' | 'account' | 'follower'
  payload      Json       // raw metrics stored as-is
  fetchedAt    DateTime
}
```

### Platform-Agnostic Tables (shared across all providers)

```prisma
model ScheduledPost {
  id            String
  userId        String
  libraryItemId String
  platform      String    // 'instagram' | 'tiktok' | 'linkedin' — matches strategy registry key
  scheduledAt   DateTime
  status        ScheduledPostStatus  // PENDING | PROCESSING | DONE | FAILED | CANCELLED
  jobId         String?   // Redis job ID when using queue mode
  publishedAt   DateTime?
  errorMessage  String?
}
```

---

## Authentication & Token Flow

### Standard OAuth 2.0 Pattern (used by Instagram/Facebook)

```
1. User clicks "Connect"
      ↓
2. Build OAuth URL with encoded state (userId + redirectTo)
      ↓
3. User approves on provider site
      ↓
4. Callback: code + state received
      ↓
5. Exchange code → short-lived token
      ↓
6. Exchange short-lived → long-lived token
      ↓
7. Fetch account/profile details
      ↓
8. Encrypt tokens → store in DB
      ↓
9. Set isPrimary=true (if first connection)
```

### Token Types (Instagram reference)

| Token | Lifetime | Stored as | Used for |
|---|---|---|---|
| Short-lived user | 1 hour | Not stored | Immediate exchange only |
| Long-lived user | 60 days | `encryptedUserToken` | Refresh page tokens |
| Page access | Indefinite | `encryptedToken` | API calls (publish, insights) |

### Token Refresh Job Pattern

```typescript
// <provider>-token-refresh.service.ts
async refreshExpiringTokens() {
  const expiring = await repository.findConnectionsExpiringSoon(10) // 10 days
  for (const connection of expiring) {
    try {
      const newToken = await client.refreshToken(connection.userToken)
      await repository.updateToken(connection.id, newToken)
    } catch {
      await repository.markStatus(connection.id, 'REFRESH_FAILED')
    }
  }
}

// <provider>-token-refresh.job.ts
export function scheduleTokenRefreshJob(service) {
  return cron.schedule('0 3 * * *', () => service.refreshExpiringTokens())
}
```

---

## Analytics & Insight Snapshot Pattern

### How It Works

1. Cron job calls `analyticsService.refreshAllConnectedUsers()` on a schedule
2. For each connected user, fetch metrics from the provider API
3. Store metrics as a **snapshot** (append-only) in `<Provider>InsightSnapshot`
4. Dashboard reads the latest snapshot per scope/range

### Snapshot Scopes

| Scope | What it covers | Key field |
|---|---|---|
| `'post'` | Per-post metrics (likes, comments, views) | `mediaId` |
| `'account'` | Account-level metrics (impressions, reach) | no `mediaId` |
| `'7days'` / `'monthly'` | Overview aggregates for the dashboard | no `mediaId` |

### Cron Schedule

```typescript
// analytics-refresh.job.ts
cron.schedule(refreshCronExpression(env.ANALYTICS_REFRESH_HOURS), async () => {
  await analyticsService.refreshAllConnectedUsers()
})
```

`ANALYTICS_REFRESH_HOURS` env var controls frequency. Set to `6` for every 6 hours, `24` for daily.

### What `refreshAllConnectedUsers` Must Do

```typescript
async refreshAllConnectedUsers() {
  const userIds = await repository.listConnectedUserIds()
  for (const userId of userIds) {
    await Promise.allSettled([
      this.refreshOverview(userId, '7days'),      // account-level overview
      this.refreshOverview(userId, 'monthly'),    // account-level overview
      this.refreshPostInsights(userId),           // per-post metrics (scope: 'post')
    ])
  }
}
```

---

## Multi-Connection Support

Each user can connect **multiple accounts** from the same provider (e.g. two Instagram business accounts).

### Key Concepts

- **`isPrimary`** — one connection is marked as the default for all API calls
- **`igUserId` (or equivalent)** — provider's unique account identifier, used to target a specific account
- **Fallback logic** — when the primary is disconnected, the most recently connected account is auto-promoted

### Connection Resolution Helper

```typescript
// instagram-access.ts
export async function resolveAccessContext(repository, userId, igUserId?) {
  const connection = igUserId
    ? await repository.getConnection(userId, igUserId)
    : await repository.getPrimaryConnection(userId)

  const accessToken = decryptToken(connection.encryptedToken)
  return { connection, accessToken }
}
```

Every new provider should have an equivalent of this helper.

---

## Background Jobs Per Provider

Each provider registers its own background jobs in `createInstagramBackgroundJobs()` and those are loaded in `background.ts`.

```typescript
// instagram.module.ts
export function createInstagramBackgroundJobs() {
  const repository = new InstagramRepository()
  const client = new InstagramClient()
  const tokenRefreshService = new InstagramTokenRefreshService(repository, client)
  return [scheduleInstagramTokenRefreshJob(tokenRefreshService)]
}

// background.ts
const jobs = [
  ...createInstagramBackgroundJobs(),
  // ...createTikTokBackgroundJobs(),   ← add new provider here
  analyticsRefreshJob,
  creditsResetJob,
]
```

---

## Step-by-Step: Adding a New Provider

Use this checklist when implementing a new social media integration.

### 1. Module scaffold

Create `apps/api/src/modules/<provider>/` with:

- `<provider>.module.ts` — wires everything, exports router + background jobs
- `<provider>.controller.ts` — HTTP handlers
- `routes/auth.routes.ts`
- `routes/connections.routes.ts`
- `routes/publishing.routes.ts`
- `routes/analytics.routes.ts`

### 2. OAuth + Connection

- `<provider>-auth.service.ts` — build auth URL, handle callback
- `<provider>-oauth-callback.service.ts` — token exchange, account fetch
- `<provider>-connection-management.service.ts` — list, disconnect, set primary
- `<provider>.repository.ts` + sub-repositories
- `<provider>-access.ts` — connection + token resolution helper

### 3. Token Refresh

- `<provider>-token-refresh.service.ts`
- `<provider>-token-refresh.job.ts`
- Register job in `createProviderBackgroundJobs()`

### 4. Publishing

- `<provider>-publishing.service.ts` — facade
- `<provider>-<mediatype>-post.service.ts` — one per media type the provider supports
- `<provider>-media-polling.service.ts` — if the provider uses async media containers

### 5. Publish Strategy (connects to scheduler)

```typescript
// apps/api/src/workers/strategies/<provider>.strategy.ts
export class TikTokPublishStrategy implements IPublishStrategy {
  async publish(context: PublishContext): Promise<string> {
    // determine media type from context.mimeType
    // call TikTokPublishingService
    // return mediaId
  }
}
```

Register in `background.ts`:
```typescript
strategies.register('tiktok', new TikTokPublishStrategy())
```

### 6. Analytics

- `<provider>-analytics.service.ts` — facade
- `<provider>-post-insights.service.ts` — per-post metrics
- `<provider>-account-insights.service.ts` — account metrics
- Add `refreshPostInsights(userId)` equivalent to analytics service
- Register in `analyticsService.refreshAllConnectedUsers()`

### 7. Database

Add to `prisma/schema.prisma`:
```prisma
model <Provider>Connection { ... }
model <Provider>Post { ... }
model <Provider>InsightSnapshot { ... }
```

Run `pnpm db:migrate` after schema changes.

### 8. API Client

- `<provider>.client.ts` — facade
- `<provider>-auth-api.client.ts` — OAuth endpoints
- `<provider>-account-api.client.ts` — profile/insights endpoints
- `<provider>-media-api.client.ts` — publish endpoints

### 9. Shared constants + types

- `<provider>.types.ts` — Zod schemas for all request/response shapes
- `<provider>.error.ts` — normalize provider API errors to readable messages
- `<provider>-api.constants.ts` — base URLs, API version

### 10. Register the module

In `apps/api/src/main.ts` (or wherever routes are mounted):
```typescript
const { router: providerRouter } = createProviderModule()
app.use('/v1/<provider>', providerRouter)
```

In `apps/api/src/runtime/background.ts`:
```typescript
const jobs = [
  ...createInstagramBackgroundJobs(),
  ...createTikTokBackgroundJobs(),   // ← add here
]
strategies.register('tiktok', new TikTokPublishStrategy())
```

---

## Known Architectural Limitations to Fix Before Scaling

These are existing issues in the Instagram implementation that should be addressed before or during new provider work:

| Issue | Location | Fix |
|---|---|---|
| Instagram 75-day schedule limit hardcoded in generic scheduler | `scheduler.service.ts` | Move to `IPublishStrategy.getConfig()` |
| `REELS` media type leaks into generic `PublishContext` | `instagram.strategy.ts` | Map VIDEO → REELS inside the strategy, not in shared code |
| Analytics module queries Instagram tables directly | `analytics.content.service.ts` | Abstract to per-provider analytics service or shared `post_metrics` table |
| No interface on publishing services | All `*-post.service.ts` files | Add `IMediaPostService` interface for testability |
| Notification service hardcoded instantiation | `instagram.service.ts`, `scheduled-post.processor.ts` | Inject `INotificationService` |

---

## Environment Variables Per Provider

Each provider needs its own set of env vars. Follow this naming convention:

```env
# OAuth credentials
<PROVIDER>_APP_ID=
<PROVIDER>_APP_SECRET=
<PROVIDER>_REDIRECT_URI=

# Token encryption
TOKEN_ENCRYPTION_KEY=   # shared across providers

# Optional: provider-specific config
<PROVIDER>_API_VERSION=
```

---

## File Naming Convention

```
<provider>-<domain>-<type>.ts

Examples:
  instagram-auth.service.ts
  instagram-post-publishing.service.ts
  instagram-media-api.client.ts
  instagram-connection-record.repository.ts
  instagram-token-refresh.job.ts
```

Keep all files for a provider inside its own module folder. Nothing from one provider's module should import directly from another provider's module.

---

## Platform References Across the Frontend

When adding a new provider, these files outside the integrations settings page must also be updated. Missing any one of these causes stale data, silently ignored platforms, or broken UI.

### Dashboard Analytics (`features/dashboard/`)

| File | What to update |
|---|---|
| `api/analytics.api.ts` | Add slug to `AnalyticsPlatform` union type |
| `components/top-posts.tsx` | Add entry to `PLATFORM_LABELS` map and `normalizePlatformSlug()` |
| `components/performance-chart.tsx` | Check if it references `AnalyticsPlatform` — update if needed |

```typescript
// analytics.api.ts — current live union
export type AnalyticsPlatform =
  | 'all'
  | 'instagram'
  | 'tiktok'
  | 'linkedin'
  | 'twitter'
  | 'facebook'
  | 'youtube'
  | 'bluesky'
  | 'mastodon'
  | 'reddit'
  // ← add new provider slug here

// top-posts.tsx
const PLATFORM_LABELS: Record<AnalyticsPlatform, string> = {
  bluesky: 'Bluesky',
  mastodon: 'Mastodon',
  reddit: 'Reddit',
  // ← add new provider label here
}

function normalizePlatformSlug(value: string): AnalyticsPlatform | null {
  if (normalized === 'bluesky') return 'bluesky'
  if (normalized === 'mastodon') return 'mastodon'
  if (normalized === 'reddit') return 'reddit'
  // ← add new provider slug here
}
```

### Content Library (`features/content-library/`)

| File | What to update |
|---|---|
| `types/index.ts` | Add display name to `PlatformName` union type |
| `hooks/content-library.helpers.ts` | Add to `toApiPlatform()`, `platformFromSlug()`, `normalizePlatform()` |

```typescript
// types/index.ts — current live union
export type PlatformName =
  | 'Instagram'
  | 'TikTok'
  | 'LinkedIn'
  | 'Twitter'
  | 'Facebook'
  | 'Bluesky'
  | 'Mastodon'
  | 'Reddit'
  // ← add new provider display name here

// content-library.helpers.ts
export function platformFromSlug(slug: string): PlatformName | null {
  if (slug === 'bluesky') return 'Bluesky'
  if (slug === 'mastodon') return 'Mastodon'
  if (slug === 'reddit') return 'Reddit'
  // ← add new provider slug here
}
export function toApiPlatform(platform: PlatformName): string {
  if (platform === 'Bluesky') return 'bluesky'
  if (platform === 'Mastodon') return 'mastodon'
  if (platform === 'Reddit') return 'reddit'
  // ← add new provider here
}
// also add to normalizePlatform() (private)
```

### Content Planner (`features/content-planner/`)

| File | What to update |
|---|---|
| `types/index.ts` | Add display name to `ScheduledPost['platform']` union and `platformColors` map |
| `hooks/use-content-planner.ts` | Add to `normalizePlatformDisplay()` |

```typescript
// types/index.ts
export type ScheduledPost = {
  platform: 'Instagram' | 'Bluesky'  // ← add here
}
export const platformColors = {
  Bluesky: 'border-l-sky-400',  // ← add here
}

// use-content-planner.ts
function normalizePlatformDisplay(platform: string): ScheduledPost['platform'] {
  if (p === 'bluesky') return 'Bluesky'  // ← add here
}
```

> **Platform options in the planner are dynamic** — they come from `useIntegrationsCatalog()` filtered to `app.connected`. No hardcoding needed per-provider.

### Image Generator (`features/image-generator/`)

No changes needed — already uses slug-based dynamic loading from the integrations catalog.

---

## Frontend Integration Architecture

The integrations settings page (`apps/web/src/features/settings/integrations/`) handles connecting, listing, and managing all provider accounts. Adding frontend support for a new provider requires touching specific files in a predictable pattern.

### Frontend Directory Structure

```
apps/web/src/features/settings/integrations/
│
├── index.tsx                                    # Page root — all connect handlers live here
├── app-list.tsx                                 # Renders provider cards, Connect/Coming soon buttons
│
├── # Per-provider connect UI
├── <provider>-connect-dialog.tsx                # For direct-login providers (e.g. Bluesky)
│                                                # OAuth providers don't need a dialog
│
├── # Per-provider account management
├── <provider>-connection-card.tsx               # Mobile card view for a connected account
├── <provider>-connection-row.tsx                # Desktop table row for a connected account
│
├── # Shared account management
├── connected-accounts.tsx                       # Aggregates all connected providers
├── connected-accounts-table.tsx                 # Table view of all connected accounts
├── connected-provider-card.tsx                  # Generic card wrapper per provider group
├── connected-provider-row.tsx                   # Generic row wrapper per provider group
├── connected-account-badges.tsx                 # Status badges (Connected / Token Expired / etc.)
├── connected-accounts-view-toggle.tsx           # Grid / table toggle
│
├── # Toolbar and header
├── integrations-header.tsx                      # Page title
├── integrations-toolbar.tsx                     # Search, filter by type/category/sort
├── integration-icon.tsx                         # Renders iconUrl (catalog) or logo (static)
│
├── # OAuth-specific
├── instagram-oauth-status-alert.tsx             # Alert shown after OAuth callback redirect
│
├── api/
│   ├── get-integrations-catalog.ts              # GET /v1/integrations/catalog (public, DB-driven)
│   ├── get-instagram-auth-url.ts                # GET /v1/integrations/instagram/auth-url
│   ├── connect-bluesky.ts                       # POST /v1/integrations/bluesky/connect
│   ├── get-instagram-connections.ts             # GET /v1/integrations/instagram/connections
│   ├── disconnect-instagram-connection.ts       # DELETE /v1/integrations/instagram/connections/:id
│   ├── set-primary-instagram-connection.ts      # POST /v1/integrations/instagram/connections/:id/primary
│   └── get-instagram-follower-stats.ts          # GET /v1/integrations/instagram/follower-stats
│
├── hooks/
│   ├── use-integrations-catalog.ts              # TanStack Query: loads and maps catalog to App[]
│   ├── use-integrations-filter.ts               # Client-side filter/sort/search state
│   ├── use-instagram-connections.ts             # TanStack Query: lists Instagram connections
│   └── use-instagram-oauth-callback.ts          # Reads ?code=&state= from URL after OAuth redirect
│
├── data/
│   └── apps.tsx                                 # Static fallback list (only used if catalog fails)
│
└── types/
    └── index.ts                                 # App, AppType shared types
```

### Integration Catalog (How Provider Cards Are Populated)

The catalog is **database-driven** — it comes from `GET /v1/integrations/catalog`, which queries the `integrationProvider` table. The `slug` field from the DB drives all conditional logic in the frontend.

```
DB: integrationProvider.slug → API response → useIntegrationsCatalog → App.slug
                                                                           ↓
                                                             app-list.tsx: isConnectAvailable
                                                             index.tsx: handleConnect routing
```

**To make a new provider appear in the catalog**, a row must exist in `integrationProvider` with `isActive: true`. The seed file is `apps/api/prisma/data/integration-providers.json`.

**To show `connected: true`** for a provider, update `IntegrationService.getCatalog()` in `integration.service.ts`:
```typescript
if (provider.slug === 'yourprovider') {
  return { ...baseFields, connected: hasYourProviderConnection }
}
```
And add `hasYourProviderConnection(userId)` to `IntegrationRepository`.

### Connect Button Gate

`app-list.tsx` controls which providers show "Connect" vs "Coming soon":

```typescript
const isConnectAvailable =
  app.slug === 'instagram' ||
  app.slug === 'bluesky' ||
  app.slug === 'mastodon' ||
  app.slug === 'reddit'
//  ↑ add new provider slug here
```

### Two Connect Flow Patterns

#### Pattern A — OAuth Redirect (Instagram, Facebook, LinkedIn, etc.)

```
User clicks Connect
  → handleConnect detects app.slug === 'instagram'
  → getInstagramAuthUrl(userId, redirectTo) → GET /v1/integrations/instagram/auth-url
  → window.location.href = authUrl         ← redirect to provider OAuth page
  → Provider redirects back with ?code=&state=
  → useInstagramOauthCallback detects params, fires callback
  → refetchCatalog() + invalidate queries
```

**Frontend files to add:**
- `api/get-<provider>-auth-url.ts` — fetch auth URL from backend
- `hooks/use-<provider>-oauth-callback.ts` — detect redirect params + trigger success handler
- `<provider>-oauth-status-alert.tsx` — optional: show result banner after redirect

**`index.tsx` handler:**
```typescript
if (app.slug === 'yourprovider') {
  setConnectingSlug(app.slug)
  const authUrl = await getYourProviderAuthUrl(userId, redirectTo)
  window.location.href = authUrl
  return
}
```

#### Pattern B — Direct Login Modal (Bluesky, Mastodon, etc.)

Used when the provider uses username+password or API key auth instead of OAuth redirect.

```
User clicks Connect
  → handleConnect detects app.slug === 'bluesky'
  → setBlueskyDialogOpen(true)             ← open modal, NO redirect
  → User submits identifier + app password
  → POST /v1/integrations/bluesky/connect
  → Success: dialog closes, refetchCatalog()
  → Failure: toast error, dialog stays open
```

**Frontend files to add:**
- `<provider>-connect-dialog.tsx` — form dialog with provider-specific credential fields
- `api/connect-<provider>.ts` — POST call using `apiClient` (has Bearer token interceptor)

**`index.tsx` handler:**
```typescript
const [yourProviderDialogOpen, setYourProviderDialogOpen] = useState(false)

// In handleConnect:
if (app.slug === 'yourprovider') {
  setYourProviderDialogOpen(true)
  return
}

// Separate submit handler:
const handleYourProviderConnect = async (credentials) => {
  try {
    setConnectingSlug('yourprovider')
    await connectYourProvider(credentials)
    toast.success('Connected successfully.')
    setYourProviderDialogOpen(false)
    refetchCatalog()
    void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
  } catch {
    toast.error('Failed to connect. Check your credentials.')
  } finally {
    setConnectingSlug(null)
  }
}
```

### Connected Accounts Section

The "Connected accounts" section below the catalog shows all live connections with disconnect/set-primary actions. Each provider needs its own connection card/row components.

**Pattern (Instagram reference):**
- `use-instagram-connections.ts` — TanStack Query hook: `GET /v1/integrations/instagram/connections`
- `instagram-connection-card.tsx` — mobile card for one connection
- `instagram-connection-row.tsx` — desktop table row for one connection
- `connected-accounts.tsx` — aggregates all providers, renders `ConnectedProviderCard` per provider

**To add a new provider's connected accounts:**
1. Create `api/get-<provider>-connections.ts`
2. Create `hooks/use-<provider>-connections.ts`
3. Create `<provider>-connection-card.tsx` + `<provider>-connection-row.tsx`
4. Mount them inside `connected-accounts.tsx`

### API Authentication

All authenticated calls use the shared `apiClient` (axios, `apps/web/src/lib/api-client.ts`), which injects `Authorization: Bearer <token>` automatically via an interceptor. Import it directly in API functions:

```typescript
import { apiClient } from '@/lib/api-client'

export async function connectYourProvider(params) {
  const response = await apiClient.post('/v1/integrations/yourprovider/connect', params)
  return response.data
}
```

Unauthenticated endpoints (like the catalog) use plain `fetch()`.

### Query Invalidation After Connect / Disconnect

After any mutation (connect, disconnect, set-primary), **two query keys must be invalidated** to keep the UI in sync without requiring a page refresh:

| Query key | What it drives |
|---|---|
| `['integrations', 'catalog', userId]` | The top provider card (Connect button → Connected) |
| `['<provider>', 'connections', userId]` | The Connected Accounts section (add/remove cards) |

**After connecting** (in `index.tsx` handler):
```typescript
refetchCatalog()
void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
void queryClient.invalidateQueries({ queryKey: ['yourprovider', 'connections', userId] })
```

**After disconnecting / set-primary** (in `use-<provider>-connection-actions.ts`):
```typescript
await refetch()  // immediate refetch of the connection list
void queryClient.invalidateQueries({ queryKey: ['yourprovider', 'connections', userId] })
void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
```

Missing either invalidation causes the user to see stale state (card still says "Connected" after disconnect, or new connection doesn't appear in the list after connecting).

### Code Organisation for Connection Actions

Keep each provider's mutation logic in a dedicated `use-<provider>-connection-actions.ts` hook, not inside the component. The hook should:
- Hold `actingConnectionId` state for per-row loading
- Call `useQueryClient()` and `useAuthStore()` internally (no need to pass them as props)
- Invalidate both query keys after every mutation

```
use-instagram-connection-actions.ts   ← Instagram mutations
use-bluesky-connection-actions.ts     ← Bluesky mutations
use-<provider>-connection-actions.ts  ← new provider mutations
```

### Frontend Checklist for a New Provider

1. **Seed DB** — add row to `apps/api/prisma/data/integration-providers.json` with correct `slug`
2. **Catalog status** — update `integration.service.ts` + `integration.repository.ts` to reflect `connected: true/false`
3. **Enable button** — add `|| app.slug === 'yourprovider'` to `isConnectAvailable` in `app-list.tsx`
4. **Connect flow** — choose OAuth (Pattern A) or Direct Login (Pattern B) and implement handler in `index.tsx`
5. **API function** — create `api/connect-<provider>.ts` or `api/get-<provider>-auth-url.ts`
6. **Dialog** (Pattern B only) — create `<provider>-connect-dialog.tsx`
7. **OAuth callback** (Pattern A only) — create `hooks/use-<provider>-oauth-callback.ts`
8. **Connection actions hook** — create `use-<provider>-connection-actions.ts` with `useQueryClient` + dual invalidation
9. **Connected accounts** — create connection card/row components + wire into `connected-accounts.tsx`
10. **Follower/profile stats** (optional) — if provider exposes a follower count API, extract into `hooks/use-<provider>-follower-stats.ts` (never inline queries inside a component body)
