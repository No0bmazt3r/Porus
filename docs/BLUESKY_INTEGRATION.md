# Bluesky Integration Guide

> Based on `SOCIAL_INTEGRATION_ARCHITECTURE.md` — follow the Instagram reference implementation. All patterns (Facade, Strategy, Repository) apply here.

---

## Overview

| Capability | Status | Notes |
|---|---|---|
| Post programmatically | ✅ Free | AT Protocol is fully open |
| Get analytics | ⚠️ Limited | No native analytics API — profile counts only |
| Auth method | ✅ AT Protocol session | Identifier + app password (no OAuth redirect) |
| Token refresh | ✅ Required | Access JWTs expire ~2 hours |
| Multi-account | ✅ Supported | Via `did` (Decentralized Identifier) |

---

## Module Directory

```
apps/api/src/modules/bluesky/
│
├── bluesky.module.ts
├── bluesky.controller.ts
│
├── routes/
│   ├── auth.routes.ts                    # POST /connect only — no redirect callback
│   ├── connections.routes.ts
│   ├── publishing.routes.ts
│   └── analytics.routes.ts               # stub — profile counts only
│
├── bluesky.service.ts                    # Facade
│
├── bluesky-auth.service.ts               # Session creation via @atproto/api
├── bluesky-oauth-callback.service.ts     # n/a — kept for structural consistency
├── bluesky-connection-management.service.ts
│
├── bluesky-publishing.service.ts         # Facade
├── bluesky-text-post.service.ts          # Plain text posts (with optional link card)
├── bluesky-image-post.service.ts         # Posts with image blobs (up to 4)
│
├── bluesky-analytics.service.ts          # Facade — returns profile-only data
│
├── bluesky-token-refresh.service.ts
├── bluesky-token-refresh.job.ts
│
├── bluesky.repository.ts                 # Facade
├── bluesky-connection.repository.ts
├── bluesky-connection-record.repository.ts
├── bluesky-primary-connection.repository.ts
├── bluesky-content.repository.ts
│
├── bluesky.client.ts                     # Facade — wraps @atproto/api
├── bluesky-auth-api.client.ts
├── bluesky-account-api.client.ts
├── bluesky-media-api.client.ts
│
├── bluesky.types.ts
├── bluesky.error.ts
├── bluesky-api.constants.ts
└── bluesky-access.ts
```

---

## Authentication

Bluesky uses the **AT Protocol** — not standard OAuth 2.0. There is no browser redirect. Authentication is done with an **identifier + app password** directly via the `@atproto/api` SDK.

### Auth Flow

```
1. User provides Bluesky handle + app password
      ↓
2. agent.login({ identifier, password })
      ↓
3. ATP returns session: { did, handle, accessJwt, refreshJwt }
      ↓
4. Encrypt accessJwt + refreshJwt → store in DB
      ↓
5. Set isPrimary=true if first connection
```

> **UX note:** Direct users to generate an **App Password** at `bsky.app/settings/app-passwords` instead of using their main account password.

### Auth Service Sketch

```typescript
// bluesky-auth.service.ts
import { BskyAgent } from '@atproto/api'

async connect(userId: string, identifier: string, appPassword: string) {
  const agent = new BskyAgent({ service: BSKY_SERVICE_URL })
  const { data } = await agent.login({ identifier, password: appPassword })
  // data: { did, handle, accessJwt, refreshJwt }

  await this.repository.upsertConnection(userId, {
    bskyDid: data.did,
    handle: data.handle,
    encryptedToken: encrypt(data.accessJwt),
    encryptedRefreshToken: encrypt(data.refreshJwt),
  })
}
```

### Route Difference from Instagram

`auth.routes.ts` exposes **POST `/connect`** (handle + app password in request body) instead of the standard GET `/connect` → redirect → GET `/callback` pattern. No callback route is needed.

---

## Token Management

| Token | Lifetime | Stored as | Used for |
|---|---|---|---|
| `accessJwt` | ~2 hours | `encryptedToken` | All API calls |
| `refreshJwt` | ~90 days | `encryptedRefreshToken` | Refresh access token |

### Token Refresh

```typescript
// bluesky-token-refresh.service.ts
async refreshExpiringTokens() {
  const expiring = await this.repository.findConnectionsExpiringSoon(7)
  for (const connection of expiring) {
    try {
      const agent = new BskyAgent({ service: BSKY_SERVICE_URL })
      await agent.resumeSession({
        did: connection.bskyDid,
        handle: connection.handle,
        accessJwt: decrypt(connection.encryptedToken),
        refreshJwt: decrypt(connection.encryptedRefreshToken),
        active: true,
      })
      await this.repository.updateToken(connection.id, {
        encryptedToken: encrypt(agent.session!.accessJwt),
        encryptedRefreshToken: encrypt(agent.session!.refreshJwt),
      })
    } catch {
      await this.repository.markStatus(connection.id, 'REFRESH_FAILED')
    }
  }
}

// bluesky-token-refresh.job.ts
export function scheduleBlueskyTokenRefreshJob(service) {
  return cron.schedule('0 3 * * *', () => service.refreshExpiringTokens())
}
```

---

## Publishing

| Service file | Post type |
|---|---|
| `bluesky-text-post.service.ts` | Plain text (with optional link card) |
| `bluesky-image-post.service.ts` | Text + up to 4 images as blobs |

Bluesky publishing is **synchronous** — no async media containers, no polling service needed.

### Image Post Flow

```typescript
// bluesky-image-post.service.ts
async publishImagePost(agent: BskyAgent, imageBuffer: Buffer, mimeType: string, caption: string) {
  // 1. Upload blob first (synchronous)
  const { data: blob } = await agent.uploadBlob(imageBuffer, { encoding: mimeType })

  // 2. Attach blob to post record
  await agent.post({
    text: caption,
    embed: {
      $type: 'app.bsky.embed.images',
      images: [{ image: blob.blob, alt: '' }],
    },
    createdAt: new Date().toISOString(),
  })
}
```

### Publish Strategy

```typescript
// apps/api/src/workers/strategies/bluesky.strategy.ts
export class BlueskyPublishStrategy implements IPublishStrategy {
  async publish(context: PublishContext): Promise<string> {
    const isImage = context.mimeType.startsWith('image/')
    return isImage
      ? this.publishingService.publishImagePost(context)
      : this.publishingService.publishTextPost(context)
  }
}
```

Register in `background.ts`:
```typescript
strategies.register('bluesky', new BlueskyPublishStrategy())
```

---

## Analytics

> ⚠️ **Bluesky has no official analytics API.** The AT Protocol does not expose impressions, reach, or follower demographics.

### Approach

- `refreshPostInsights()` is a **no-op** — return early
- `refreshOverview()` fetches basic profile counts from `agent.getProfile()`
- Direct users to third-party tools for anything deeper

```typescript
// bluesky-analytics.service.ts
async refreshPostInsights(userId: string) {
  return // No post-level analytics available
}

async refreshOverview(userId: string) {
  const { connection, agent } = await resolveAccessContext(this.repository, userId)
  const { data } = await agent.getProfile({ actor: connection.bskyDid })
  await this.repository.upsertInsightSnapshot(connection.id, {
    scope: 'account',
    payload: {
      followersCount: data.followersCount,
      followsCount: data.followsCount,
      postsCount: data.postsCount,
    },
  })
}
```

Register in `analyticsService.refreshAllConnectedUsers()`:
```typescript
await Promise.allSettled([
  this.blueskyAnalyticsService.refreshOverview(userId),
  // refreshPostInsights is a no-op, safe to omit
])
```

---

## Database Schema

```prisma
model BlueskyConnection {
  id                     String
  userId                 String
  bskyDid                String                       // AT Protocol DID — unique account ID
  handle                 String?                      // e.g. alice.bsky.social
  encryptedToken         String                       // accessJwt (encrypted)
  encryptedRefreshToken  String?                      // refreshJwt (encrypted)
  tokenExpiresAt         DateTime?
  followersCount         Int?
  isPrimary              Boolean   @default(false)
  status                 BlueskyConnectionStatus      // CONNECTED | DISCONNECTED | TOKEN_EXPIRED | REFRESH_FAILED
  connectedAt            DateTime
  updatedAt              DateTime

  posts             BlueskyPost[]
  insightSnapshots  BlueskyInsightSnapshot[]

  @@unique([userId, bskyDid])
}

model BlueskyPost {
  id           String
  connectionId String
  bskyUri      String?           // AT URI: at://did/app.bsky.feed.post/rkey
  bskyCid      String?           // Content hash
  caption      String
  mediaUrls    Json
  mediaType    BlueskyMediaType  // TEXT | IMAGE
  status       BlueskyPostStatus // DRAFT | POSTED | FAILED
  postedAt     DateTime?
  errorMessage String?
}

model BlueskyInsightSnapshot {
  id           String
  connectionId String
  scope        String    // 'account' only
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
BLUESKY_SERVICE_URL=https://bsky.social   # or a custom PDS URL

# Shared across all providers
TOKEN_ENCRYPTION_KEY=
```

> No `APP_ID` or `APP_SECRET` needed — Bluesky does not require OAuth app credentials.

---

## Module Registration

```typescript
// apps/api/src/main.ts
const { router: blueskyRouter } = createBlueskyModule()
app.use('/v1/bluesky', blueskyRouter)

// apps/api/src/runtime/background.ts
const jobs = [
  ...createInstagramBackgroundJobs(),
  ...createBlueskyBackgroundJobs(),
  analyticsRefreshJob,
]
strategies.register('bluesky', new BlueskyPublishStrategy())
```

---

## Frontend Integration

Bluesky auth is **not** an OAuth redirect — it uses a modal form instead. The frontend integration involves four changes.

### Frontend Directory

```
apps/web/src/features/settings/integrations/
│
├── bluesky-connect-dialog.tsx          # Modal with identifier + app password inputs
├── api/
│   └── connect-bluesky.ts             # POST /v1/integrations/bluesky/connect
├── app-list.tsx                        # isConnectAvailable gate
└── index.tsx                          # handleConnect + handleBlueskyConnect
```

### 1. API Function

```typescript
// api/connect-bluesky.ts
import { apiClient } from '@/lib/api-client'

export async function connectBluesky(identifier: string, appPassword: string) {
  const response = await apiClient.post<{ message: string; bskyDid: string }>(
    '/v1/integrations/bluesky/connect',
    { identifier, appPassword }
  )
  return response.data
}
```

`apiClient` is the shared axios instance with the Bearer token interceptor. No manual auth header needed.

### 2. Enable the Connect Button

```typescript
// app-list.tsx — line: isConnectAvailable
const isConnectAvailable = app.slug === 'instagram' || app.slug === 'bluesky'
```

This controls the "Coming soon" vs "Connect" button state.

### 3. Connect Dialog

`bluesky-connect-dialog.tsx` — a shadcn Dialog with:
- **Handle or email** input (`identifier`)
- **App Password** input (`appPassword`, type=password)
- Cancel / Connect buttons with loading state
- Resets fields on close

```tsx
<BlueskyConnectDialog
  open={blueskyDialogOpen}
  onOpenChange={setBlueskyDialogOpen}
  onConnect={handleBlueskyConnect}
  isConnecting={connectingSlug === 'bluesky'}
/>
```

### 4. Connect Handler in `index.tsx`

```typescript
const handleConnect = async (app: App) => {
  // ...
  if (app.slug === 'bluesky') {
    setBlueskyDialogOpen(true)   // open modal, no redirect
    return
  }
  if (app.slug === 'instagram') {
    // ... existing OAuth redirect flow
  }
}

const handleBlueskyConnect = async (identifier: string, appPassword: string) => {
  try {
    setConnectingSlug('bluesky')
    await connectBluesky(identifier, appPassword)
    toast.success('Bluesky account connected successfully.')
    setBlueskyDialogOpen(false)
    refetchCatalog()
    void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
  } catch {
    toast.error('Failed to connect Bluesky. Check your handle and app password.')
  } finally {
    setConnectingSlug(null)
  }
}
```

### 5. Catalog Connected Status

The integration catalog (`/v1/integrations/catalog`) is database-driven. For Bluesky to show `connected: true`, the backend `IntegrationService.getCatalog()` must handle the `bluesky` slug:

```typescript
// integration.service.ts
if (provider.slug === 'bluesky') {
  return { ...baseFields, connected: hasBlueskyConnection }
}
```

`hasBlueskyConnection` queries `bluesky_connections` where `userId` + `status = 'CONNECTED'`.

### UX Flow

```
User clicks "Connect" on Bluesky card
  → BlueskyConnectDialog opens
  → User enters handle (e.g. user.bsky.social) + App Password
  → POST /v1/integrations/bluesky/connect
  → Success: dialog closes, card shows "Connected"
  → Failure: toast error, dialog stays open for retry
```

> **Note for users:** App Passwords are created at `bsky.app → Settings → Privacy and Security → App Passwords`. Never use the main account password.

---

## Key Differences from Instagram Reference

| Aspect | Instagram | Bluesky |
|---|---|---|
| Auth flow | OAuth 2.0 redirect + callback | Direct login (identifier + app password) |
| Callback route | Required | Not needed |
| Frontend connect | Redirect to external URL | Modal dialog in-app |
| Token type | Page access token | JWT pair (accessJwt + refreshJwt) |
| Account identifier | `igUserId` | `bskyDid` |
| Media upload | Async container + polling | Synchronous blob upload |
| Analytics | Full (post, account, follower) | Profile counts only |
| API library | REST (Facebook Graph API) | `@atproto/api` SDK |
