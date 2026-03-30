# Mastodon Integration Guide

> Based on `SOCIAL_INTEGRATION_ARCHITECTURE.md` — follow the Instagram reference implementation. All patterns (Facade, Strategy, Repository) apply here.

---

## Overview

| Capability | Status | Notes |
|---|---|---|
| Post programmatically | ✅ Free | Fully open API, same as official apps use |
| Get analytics | ✅ Free | Post stats and account metrics available |
| Auth method | ✅ Standard OAuth 2.0 | Per-instance app registration required |
| Token refresh | ⚠️ Minimal | Access tokens don't expire by default |
| Multi-account | ✅ Supported | Users can connect accounts from different instances |

> Mastodon is **the most developer-friendly** of the three platforms. Third-party devs get the same API access as the official app, with no artificial restrictions beyond rate limiting and pagination.

---

## Important: Per-Instance Architecture

Mastodon is **federated** — there is no single API host. Each instance (`mastodon.social`, `fosstodon.org`, `hachyderm.io`, etc.) is its own server with its own OAuth app registration.

Two key implications:

1. **Your app must be registered dynamically on each instance** the user connects from, via `POST /api/v1/apps`.
2. **`instanceUrl` must be stored per connection** and used as the base URL for all API calls.

---

## Module Directory

```
apps/api/src/modules/mastodon/
│
├── mastodon.module.ts
├── mastodon.controller.ts
│
├── routes/
│   ├── auth.routes.ts                    # GET /connect?instance=mastodon.social + /callback
│   ├── connections.routes.ts
│   ├── publishing.routes.ts
│   └── analytics.routes.ts
│
├── mastodon.service.ts                   # Facade
│
├── mastodon-auth.service.ts              # Dynamic app registration + OAuth URL builder
├── mastodon-oauth-callback.service.ts    # Code exchange, token + account fetch
├── mastodon-oauth-state.service.ts       # Encode/decode state (userId + instanceUrl)
├── mastodon-connection-management.service.ts
│
├── mastodon-publishing.service.ts        # Facade
├── mastodon-text-post.service.ts         # Text/link posts
├── mastodon-image-post.service.ts        # Posts with image attachments
├── mastodon-video-post.service.ts        # Posts with video attachments
├── mastodon-media-polling.service.ts     # Poll /api/v1/media/:id until ready
│
├── mastodon-analytics.service.ts         # Facade
├── mastodon-post-insights.service.ts     # Per-post metrics
├── mastodon-account-insights.service.ts  # Account-level metrics
│
├── mastodon-token-refresh.service.ts     # Stub — tokens rarely expire
├── mastodon-token-refresh.job.ts
│
├── mastodon.repository.ts                # Facade
├── mastodon-connection.repository.ts
├── mastodon-connection-record.repository.ts
├── mastodon-primary-connection.repository.ts
├── mastodon-content.repository.ts
│
├── mastodon.client.ts                    # Facade
├── mastodon-auth-api.client.ts           # /api/v1/apps, /oauth/token
├── mastodon-account-api.client.ts        # /api/v1/accounts/verify_credentials
├── mastodon-media-api.client.ts          # /api/v2/media, /api/v1/statuses
│
├── mastodon.types.ts
├── mastodon.error.ts
├── mastodon-api.constants.ts
└── mastodon-access.ts
```

---

## Authentication

Standard OAuth 2.0 redirect flow, with the addition of **dynamic per-instance app registration**.

### Auth Flow

```
1. User provides their instance URL (e.g. mastodon.social)
      ↓
2. POST https://<instance>/api/v1/apps → get client_id + client_secret
      ↓
3. Build OAuth URL with encoded state (userId + instanceUrl)
      ↓
4. User approves on their Mastodon instance
      ↓
5. Callback: code + state received
      ↓
6. POST https://<instance>/oauth/token → exchange code for access token
      ↓
7. GET https://<instance>/api/v1/accounts/verify_credentials → fetch profile
      ↓
8. Encrypt token + store in DB with instanceUrl
      ↓
9. Set isPrimary=true if first connection
```

### Dynamic App Registration

```typescript
// mastodon-auth-api.client.ts
async registerApp(instanceUrl: string) {
  const res = await fetch(`https://${instanceUrl}/api/v1/apps`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_name: 'YourAppName',
      redirect_uris: MASTODON_REDIRECT_URI,
      scopes: 'read write',
      website: 'https://yourapp.com',
    }),
  })
  return res.json() // { client_id, client_secret }
}
```

> Cache `client_id` / `client_secret` per instance (DB table or Redis) to avoid re-registering on every connect.

### State Must Include instanceUrl

```typescript
// mastodon-oauth-state.service.ts
encodeState(userId: string, instanceUrl: string): string
decodeState(state: string): { userId: string, instanceUrl: string }
```

The callback has no other way to know which instance to call for token exchange.

---

## Token Management

Mastodon access tokens **do not expire** on most instances. Token management is mostly reactive.

| Token | Lifetime | Stored as | Used for |
|---|---|---|---|
| Access token | Indefinite (typically) | `encryptedToken` | All API calls |

```typescript
// mastodon-token-refresh.service.ts
async refreshExpiringTokens() {
  // Mastodon tokens generally do not expire.
  // Handle 401s reactively in the client layer.
  const expired = await this.repository.findByStatus('TOKEN_EXPIRED')
  for (const connection of expired) {
    // No programmatic refresh — user must reconnect
    await this.repository.markStatus(connection.id, 'REFRESH_FAILED')
  }
}

// mastodon-token-refresh.job.ts
export function scheduleMastodonTokenRefreshJob(service) {
  return cron.schedule('0 3 * * *', () => service.refreshExpiringTokens())
}
```

---

## Publishing

| Service file | Post type |
|---|---|
| `mastodon-text-post.service.ts` | Text / link posts |
| `mastodon-image-post.service.ts` | Posts with image attachments (up to 4) |
| `mastodon-video-post.service.ts` | Posts with video attachment |

Mastodon uses **async media processing** similar to Instagram. Upload media first, poll until ready, then attach to the status.

### Image Post Flow

```typescript
// mastodon-image-post.service.ts
async publishImagePost(instanceUrl: string, accessToken: string, imageBuffer: Buffer, caption: string) {
  // 1. Upload media
  const formData = new FormData()
  formData.append('file', new Blob([imageBuffer]))
  const mediaRes = await fetch(`https://${instanceUrl}/api/v2/media`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: formData,
  })
  const media = await mediaRes.json() // { id, url, processing_url? }

  // 2. Poll until processing complete (202 = still processing)
  const mediaId = await this.pollingService.waitUntilReady(instanceUrl, accessToken, media.id)

  // 3. Publish status with media
  await fetch(`https://${instanceUrl}/api/v1/statuses`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: caption, media_ids: [mediaId] }),
  })
}
```

### Publish Strategy

```typescript
// apps/api/src/workers/strategies/mastodon.strategy.ts
export class MastodonPublishStrategy implements IPublishStrategy {
  async publish(context: PublishContext): Promise<string> {
    if (context.mimeType.startsWith('video/')) return this.publishingService.publishVideoPost(context)
    if (context.mimeType.startsWith('image/')) return this.publishingService.publishImagePost(context)
    return this.publishingService.publishTextPost(context)
  }
}
```

Register in `background.ts`:
```typescript
strategies.register('mastodon', new MastodonPublishStrategy())
```

---

## Analytics

Mastodon provides post and account metrics with no special approval required.

| Scope | Endpoint | Available metrics |
|---|---|---|
| Per-post | `GET /api/v1/statuses/:id` | `replies_count`, `reblogs_count`, `favourites_count` |
| Account | `GET /api/v1/accounts/verify_credentials` | `followers_count`, `following_count`, `statuses_count` |

```typescript
// mastodon-post-insights.service.ts
async fetchPostInsights(instanceUrl: string, accessToken: string, statusId: string) {
  const res = await fetch(`https://${instanceUrl}/api/v1/statuses/${statusId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  const status = await res.json()
  return {
    repliesCount: status.replies_count,
    reblogsCount: status.reblogs_count,
    favouritesCount: status.favourites_count,
  }
}
```

Register in `analyticsService.refreshAllConnectedUsers()`:
```typescript
await Promise.allSettled([
  this.mastodonAnalyticsService.refreshOverview(userId, '7days'),
  this.mastodonAnalyticsService.refreshOverview(userId, 'monthly'),
  this.mastodonAnalyticsService.refreshPostInsights(userId),
])
```

---

## Database Schema

```prisma
model MastodonConnection {
  id                  String
  userId              String
  mastodonAccountId   String                        // provider's account ID (numeric string)
  instanceUrl         String                        // e.g. mastodon.social — required for every API call
  encryptedToken      String                        // access token (encrypted)
  username            String?
  displayName         String?
  followersCount      Int?
  isPrimary           Boolean   @default(false)
  status              MastodonConnectionStatus      // CONNECTED | DISCONNECTED | TOKEN_EXPIRED | REFRESH_FAILED
  connectedAt         DateTime
  updatedAt           DateTime

  posts             MastodonPost[]
  insightSnapshots  MastodonInsightSnapshot[]

  @@unique([userId, mastodonAccountId, instanceUrl])
}

model MastodonPost {
  id                String
  connectionId      String
  mastodonStatusId  String?            // provider status ID
  mastodonUrl       String?            // permalink
  caption           String
  mediaUrls         Json
  mediaType         MastodonMediaType  // TEXT | IMAGE | VIDEO
  status            MastodonPostStatus // DRAFT | POSTED | FAILED
  postedAt          DateTime?
  errorMessage      String?
}

model MastodonInsightSnapshot {
  id           String
  connectionId String
  mediaId      String?   // null for account-level
  scope        String    // 'post' | 'account' | '7days' | 'monthly'
  payload      Json
  fetchedAt    DateTime
}
```

```bash
pnpm db:migrate
```

---

## Environment Variables

```env
MASTODON_REDIRECT_URI=https://yourapp.com/v1/mastodon/callback

# Shared
TOKEN_ENCRYPTION_KEY=
```

> No fixed `APP_ID` / `APP_SECRET` — credentials are obtained per-instance at connect time.

---

## Module Registration

```typescript
// apps/api/src/main.ts
const { router: mastodonRouter } = createMastodonModule()
app.use('/v1/mastodon', mastodonRouter)

// apps/api/src/runtime/background.ts
const jobs = [
  ...createInstagramBackgroundJobs(),
  ...createMastodonBackgroundJobs(),
  analyticsRefreshJob,
]
strategies.register('mastodon', new MastodonPublishStrategy())
```

---

## Frontend Integration

Mastodon uses **Pattern A — OAuth Redirect** (same as Instagram), since it goes through a standard browser-based OAuth flow.

### Connect Flow (Pattern A)

```
User clicks Connect
  → handleConnect detects app.slug === 'mastodon'
  → getMastodonAuthUrl(userId, instanceUrl, redirectTo) → GET /v1/integrations/mastodon/auth-url
  → window.location.href = authUrl         ← redirect to user's Mastodon instance
  → Instance redirects back with ?code=&state=
  → useMastodonOauthCallback detects params, fires callback
  → refetchCatalog() + invalidate queries
```

> Note: Mastodon's connect button should first open a small dialog asking for the user's instance URL (e.g. `mastodon.social`) before redirecting. This is not a full direct-login dialog — it only collects the instance, then redirects. Implement it as a lightweight pre-redirect modal rather than a full Pattern B dialog.

### Frontend Files to Add

```
settings/integrations/
├── api/
│   ├── get-mastodon-auth-url.ts               # GET /v1/integrations/mastodon/auth-url?instance=...
│   ├── get-mastodon-connections.ts            # GET /v1/integrations/mastodon/connections
│   ├── disconnect-mastodon-connection.ts      # DELETE /v1/integrations/mastodon/connections/:id
│   └── set-primary-mastodon-connection.ts     # POST /v1/integrations/mastodon/connections/:id/primary
├── hooks/
│   ├── use-mastodon-connections.ts            # TanStack Query: lists Mastodon connections
│   └── use-mastodon-oauth-callback.ts         # Reads ?code=&state= from URL after redirect
├── mastodon-connect-dialog.tsx                # Instance URL prompt (pre-redirect only)
├── mastodon-oauth-status-alert.tsx            # Result banner after OAuth redirect
├── mastodon-connection-card.tsx               # Mobile card for a connected account
└── mastodon-connection-row.tsx                # Desktop table row for a connected account
```

### `index.tsx` Handler

```typescript
const [mastodonInstanceDialogOpen, setMastodonInstanceDialogOpen] = useState(false)

// In handleConnect:
if (app.slug === 'mastodon') {
  setMastodonInstanceDialogOpen(true)
  return
}

// After user submits instance URL in dialog:
const handleMastodonInstanceSubmit = async (instanceUrl: string) => {
  setConnectingSlug('mastodon')
  const authUrl = await getMastodonAuthUrl(userId, instanceUrl, redirectTo)
  window.location.href = authUrl
}
```

### Enable Connect Button

```typescript
// app-list.tsx
const isConnectAvailable = app.slug === 'instagram' || app.slug === 'bluesky' || app.slug === 'mastodon'
```

### Catalog Status

```typescript
// integration.service.ts
if (provider.slug === 'mastodon') {
  return { ...baseFields, connected: hasMastodonConnection }
}
```

Add `hasMastodonConnection(userId)` to `IntegrationRepository`.

### Query Invalidation

After connecting (in `index.tsx`):
```typescript
refetchCatalog()
void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
void queryClient.invalidateQueries({ queryKey: ['mastodon', 'connections', userId] })
```

After disconnecting / set-primary (in `use-mastodon-connection-actions.ts`):
```typescript
await refetch()
void queryClient.invalidateQueries({ queryKey: ['mastodon', 'connections', userId] })
void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
```

### Dashboard & Content Library Updates

| File | What to add |
|---|---|
| `dashboard/api/analytics.api.ts` | Add `'mastodon'` to `AnalyticsPlatform` union |
| `dashboard/components/top-posts.tsx` | Add `mastodon: 'Mastodon'` to `PLATFORM_LABELS` and `normalizePlatformSlug()` |
| `content-library/types/index.ts` | Add `'Mastodon'` to `PlatformName` union |
| `content-library/hooks/content-library.helpers.ts` | Add to `platformFromSlug()`, `toApiPlatform()`, `normalizePlatform()` |
| `content-planner/types/index.ts` | Add `'Mastodon'` to `ScheduledPost['platform']` union and `platformColors` map |
| `content-planner/hooks/use-content-planner.ts` | Add to `normalizePlatformDisplay()` |

### Frontend Checklist

1. **Seed DB** — add row to `integration-providers.json` with `slug: 'mastodon'`
2. **Catalog status** — update `integration.service.ts` + `integration.repository.ts`
3. **Enable button** — add `|| app.slug === 'mastodon'` to `isConnectAvailable` in `app-list.tsx`
4. **Instance dialog** — create `mastodon-connect-dialog.tsx` (instance URL prompt only)
5. **Connect handler** — add `app.slug === 'mastodon'` branch in `index.tsx` (open dialog → redirect)
6. **API function** — create `api/get-mastodon-auth-url.ts`
7. **OAuth callback hook** — create `hooks/use-mastodon-oauth-callback.ts`
8. **Connection actions hook** — create `use-mastodon-connection-actions.ts` with dual query invalidation
9. **Connected accounts** — create connection card/row components + wire into `connected-accounts.tsx`
10. **Platform references** — update dashboard, content library, and content planner files per table above

---

## Key Differences from Instagram Reference

| Aspect | Instagram | Mastodon |
|---|---|---|
| Auth flow | OAuth 2.0 (single host) | OAuth 2.0 (per-instance dynamic registration) |
| API base URL | Fixed (`graph.facebook.com`) | Variable (`https://<instanceUrl>`) |
| Account identifier | `igUserId` | `mastodonAccountId` + `instanceUrl` |
| Token expiry | Yes (60-day user token) | Typically none |
| Token refresh | Daily cron (proactive) | Reactive on 401 only |
| Media upload | Async container + polling | Async attachment + polling |
| Analytics | Full (post, account, follower) | Post stats + account counts |
| Rate limits | Graph API limits | Per-instance (generally generous) |
| Connect UI | Direct OAuth redirect | Instance URL prompt → OAuth redirect |
