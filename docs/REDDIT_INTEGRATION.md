# Reddit Integration Guide

> Based on `SOCIAL_INTEGRATION_ARCHITECTURE.md` — follow the Instagram reference implementation. All patterns (Facade, Strategy, Repository) apply here.

---

## Overview

| Capability | Status | Notes |
|---|---|---|
| Post programmatically | ✅ Free (limited) | Basic posting is free; rate limits apply |
| Get analytics | ⚠️ Limited | Post score and comment count only — no reach/impression data |
| Auth method | ✅ Standard OAuth 2.0 | Reddit's own OAuth with refresh tokens |
| Token refresh | ✅ Required | Access tokens expire after 1 hour |
| Multi-account | ✅ Supported | Via Reddit username |

> **Context:** Reddit's 2023 API pricing changes priced out many third-party apps. However, **basic posting and read access remain free** within the standard OAuth tier. Analytics are thin — Reddit exposes vote score and comment counts but no reach or impression data.

---

## Module Directory

```
apps/api/src/modules/reddit/
│
├── reddit.module.ts
├── reddit.controller.ts
│
├── routes/
│   ├── auth.routes.ts                    # GET /connect, GET /callback
│   ├── connections.routes.ts
│   ├── publishing.routes.ts
│   └── analytics.routes.ts               # limited — score + comments only
│
├── reddit.service.ts                     # Facade
│
├── reddit-auth.service.ts                # OAuth URL builder
├── reddit-oauth-callback.service.ts      # Code exchange, account fetch
├── reddit-oauth-state.service.ts         # Encode/decode state param
├── reddit-connection-management.service.ts
│
├── reddit-publishing.service.ts          # Facade
├── reddit-text-post.service.ts           # Self/text posts
├── reddit-link-post.service.ts           # Link/URL posts
├── reddit-image-post.service.ts          # Image posts (via Reddit image upload)
├── reddit-video-post.service.ts          # Video posts
│
├── reddit-analytics.service.ts           # Facade
├── reddit-post-insights.service.ts       # score, upvote_ratio, num_comments
├── reddit-account-insights.service.ts    # karma, account age
│
├── reddit-token-refresh.service.ts
├── reddit-token-refresh.job.ts
│
├── reddit.repository.ts                  # Facade
├── reddit-connection.repository.ts
├── reddit-connection-record.repository.ts
├── reddit-primary-connection.repository.ts
├── reddit-content.repository.ts
│
├── reddit.client.ts                      # Facade
├── reddit-auth-api.client.ts             # /api/v1/access_token, authorize
├── reddit-account-api.client.ts          # /api/v1/me, /r/<sub>/about
├── reddit-media-api.client.ts            # /api/submit, /api/upload_sr_img
│
├── reddit.types.ts
├── reddit.error.ts
├── reddit-api.constants.ts
└── reddit-access.ts
```

---

## Authentication

Reddit uses **standard OAuth 2.0** with a browser redirect. Tokens are short-lived (1 hour) but come with a long-lived refresh token.

### Auth Flow

```
1. User clicks "Connect"
      ↓
2. Build Reddit authorize URL with encoded state (userId)
      ↓
3. User approves on reddit.com
      ↓
4. Callback: code + state received
      ↓
5. POST https://www.reddit.com/api/v1/access_token (Basic auth with client_id:client_secret)
   → exchange code for { access_token, refresh_token, expires_in }
      ↓
6. GET https://oauth.reddit.com/api/v1/me → fetch account info
      ↓
7. Encrypt both tokens → store in DB
      ↓
8. Set isPrimary=true if first connection
```

### Token Exchange

```typescript
// reddit-auth-api.client.ts
async exchangeCode(code: string) {
  const credentials = Buffer.from(`${REDDIT_APP_ID}:${REDDIT_APP_SECRET}`).toString('base64')
  const res = await fetch('https://www.reddit.com/api/v1/access_token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': REDDIT_USER_AGENT, // required by Reddit API
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDDIT_REDIRECT_URI,
    }),
  })
  return res.json() // { access_token, refresh_token, expires_in, scope }
}
```

> **Important:** Reddit requires a `User-Agent` header on every request in the format `platform:app_id:version (by /u/username)`. Set this as a constant and include it in every API call.

### Required OAuth Scopes

```
submit      — post to subreddits
read        — read posts and comments (for analytics)
identity    — get account info (/api/v1/me)
```

---

## Token Management

Reddit access tokens expire after **1 hour**. Refresh tokens are long-lived (permanent unless revoked).

| Token | Lifetime | Stored as | Used for |
|---|---|---|---|
| Access token | 1 hour | `encryptedToken` | All API calls |
| Refresh token | Permanent | `encryptedRefreshToken` | Refresh access token |

### Token Refresh

```typescript
// reddit-token-refresh.service.ts
async refreshExpiringTokens() {
  const expiring = await this.repository.findConnectionsExpiringSoon(0.1) // ~6 minutes
  for (const connection of expiring) {
    try {
      const credentials = Buffer.from(`${REDDIT_APP_ID}:${REDDIT_APP_SECRET}`).toString('base64')
      const res = await fetch('https://www.reddit.com/api/v1/access_token', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': REDDIT_USER_AGENT,
        },
        body: new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: decrypt(connection.encryptedRefreshToken),
        }),
      })
      const { access_token, expires_in } = await res.json()
      await this.repository.updateToken(connection.id, {
        encryptedToken: encrypt(access_token),
        tokenExpiresAt: new Date(Date.now() + expires_in * 1000),
      })
    } catch {
      await this.repository.markStatus(connection.id, 'REFRESH_FAILED')
    }
  }
}

// reddit-token-refresh.job.ts
export function scheduleRedditTokenRefreshJob(service) {
  // Run every 30 minutes to catch expiring tokens before they expire
  return cron.schedule('*/30 * * * *', () => service.refreshExpiringTokens())
}
```

> Token refresh should run **more frequently** than other providers (every 30 minutes vs daily) because access tokens only last 1 hour.

---

## Publishing

Reddit posts are **subreddit-specific** — users must specify which subreddit to post to. Store `subreddit` as part of the post record.

| Service file | Post type |
|---|---|
| `reddit-text-post.service.ts` | Self/text posts (`is_self: true`) |
| `reddit-link-post.service.ts` | Link/URL posts |
| `reddit-image-post.service.ts` | Image posts (via Reddit's media upload) |
| `reddit-video-post.service.ts` | Video posts |

### Text Post Flow

```typescript
// reddit-text-post.service.ts
async publishTextPost(accessToken: string, subreddit: string, title: string, text: string) {
  const res = await fetch('https://oauth.reddit.com/api/submit', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': REDDIT_USER_AGENT,
    },
    body: new URLSearchParams({
      kind: 'self',
      sr: subreddit,
      title,
      text,
      resubmit: 'true',
    }),
  })
  const data = await res.json()
  return data.json.data.id  // Reddit post ID
}
```

### Image/Video Upload Note

Reddit image and video uploads use a multi-step flow:
1. `POST /api/media/asset.json` — get upload URL + fields
2. Upload file to S3 using the returned presigned URL
3. `POST /api/submit` with `kind: 'image'` and the asset URL

Consider whether to implement this immediately or stub with link posts for v1.

### Publish Strategy

```typescript
// apps/api/src/workers/strategies/reddit.strategy.ts
export class RedditPublishStrategy implements IPublishStrategy {
  async publish(context: PublishContext): Promise<string> {
    if (context.mimeType.startsWith('video/')) return this.publishingService.publishVideoPost(context)
    if (context.mimeType.startsWith('image/')) return this.publishingService.publishImagePost(context)
    if (context.mediaUrl) return this.publishingService.publishLinkPost(context)
    return this.publishingService.publishTextPost(context)
  }
}
```

Register in `background.ts`:
```typescript
strategies.register('reddit', new RedditPublishStrategy())
```

---

## Analytics

Reddit analytics are minimal. There is no reach, impression, or follower demographic data available through the API.

### Available Metrics

| Scope | Endpoint | Metrics |
|---|---|---|
| Per-post | `GET /by_id/t3_<id>` | `score`, `upvote_ratio`, `num_comments`, `ups`, `downs` |
| Account | `GET /api/v1/me` | `link_karma`, `comment_karma`, `total_karma` |

```typescript
// reddit-post-insights.service.ts
async fetchPostInsights(accessToken: string, postId: string) {
  const res = await fetch(`https://oauth.reddit.com/by_id/t3_${postId}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'User-Agent': REDDIT_USER_AGENT,
    },
  })
  const data = await res.json()
  const post = data.data.children[0].data
  return {
    score: post.score,
    upvoteRatio: post.upvote_ratio,
    numComments: post.num_comments,
    ups: post.ups,
  }
}
```

Register in `analyticsService.refreshAllConnectedUsers()`:
```typescript
await Promise.allSettled([
  this.redditAnalyticsService.refreshOverview(userId),
  this.redditAnalyticsService.refreshPostInsights(userId),
])
```

---

## Database Schema

```prisma
model RedditConnection {
  id                     String
  userId                 String
  redditUsername         String                      // Reddit username (unique account ID)
  encryptedToken         String                      // access token (encrypted)
  encryptedRefreshToken  String                      // refresh token (encrypted)
  tokenExpiresAt         DateTime                    // 1 hour from issue
  linkKarma              Int?
  commentKarma           Int?
  isPrimary              Boolean   @default(false)
  status                 RedditConnectionStatus      // CONNECTED | DISCONNECTED | TOKEN_EXPIRED | REFRESH_FAILED
  connectedAt            DateTime
  updatedAt              DateTime

  posts             RedditPost[]
  insightSnapshots  RedditInsightSnapshot[]

  @@unique([userId, redditUsername])
}

model RedditPost {
  id             String
  connectionId   String
  redditPostId   String?            // Reddit's t3_ post ID
  redditUrl      String?            // permalink
  subreddit      String             // target subreddit (required)
  title          String             // Reddit requires explicit post titles
  caption        String?            // body text (self posts only)
  mediaUrls      Json
  mediaType      RedditMediaType    // TEXT | LINK | IMAGE | VIDEO
  status         RedditPostStatus   // DRAFT | POSTED | FAILED
  postedAt       DateTime?
  errorMessage   String?
}

model RedditInsightSnapshot {
  id           String
  connectionId String
  mediaId      String?   // redditPostId; null for account-level
  scope        String    // 'post' | 'account'
  payload      Json
  fetchedAt    DateTime
}
```

```bash
pnpm db:migrate
```

---

## Schema Note: Post Title Field

Unlike Instagram or Mastodon, Reddit requires an explicit **post title** separate from the caption/body. Add `title` to your publishing UI and `PublishContext` extension for Reddit posts.

---

## Environment Variables

```env
REDDIT_APP_ID=
REDDIT_APP_SECRET=
REDDIT_REDIRECT_URI=https://yourapp.com/v1/reddit/callback
REDDIT_USER_AGENT=web:com.yourapp:v1.0.0 (by /u/yourRedditAccount)

# Shared
TOKEN_ENCRYPTION_KEY=
```

> The `User-Agent` is **required** by Reddit's API. Without it, requests will be rate-limited or rejected. Follow the format: `platform:app_id:version (by /u/username)`.

---

## Rate Limiting

Reddit enforces **60 requests per minute** per OAuth client. Key rules:

- Include `X-Ratelimit-Remaining` and `X-Ratelimit-Reset` response headers in your client's error handling
- Back off and retry when `X-Ratelimit-Remaining` hits 0
- Reddit also enforces **posting cooldowns** per subreddit — some subs require account age or karma thresholds

---

## Module Registration

```typescript
// apps/api/src/main.ts
const { router: redditRouter } = createRedditModule()
app.use('/v1/reddit', redditRouter)

// apps/api/src/runtime/background.ts
const jobs = [
  ...createInstagramBackgroundJobs(),
  ...createRedditBackgroundJobs(),
  analyticsRefreshJob,
]
strategies.register('reddit', new RedditPublishStrategy())
```

---

## Frontend Integration

Reddit uses **Pattern A — OAuth Redirect**, since it follows standard OAuth 2.0 with a browser redirect.

### Connect Flow (Pattern A)

```
User clicks Connect
  → handleConnect detects app.slug === 'reddit'
  → getRedditAuthUrl(userId, redirectTo) → GET /v1/integrations/reddit/auth-url
  → window.location.href = authUrl         ← redirect to reddit.com
  → Reddit redirects back with ?code=&state=
  → useRedditOauthCallback detects params, fires callback
  → refetchCatalog() + invalidate queries
```

### Frontend Files to Add

```
settings/integrations/
├── api/
│   ├── get-reddit-auth-url.ts               # GET /v1/integrations/reddit/auth-url
│   ├── get-reddit-connections.ts            # GET /v1/integrations/reddit/connections
│   ├── disconnect-reddit-connection.ts      # DELETE /v1/integrations/reddit/connections/:id
│   └── set-primary-reddit-connection.ts     # POST /v1/integrations/reddit/connections/:id/primary
├── hooks/
│   ├── use-reddit-connections.ts            # TanStack Query: lists Reddit connections
│   └── use-reddit-oauth-callback.ts         # Reads ?code=&state= from URL after redirect
├── reddit-oauth-status-alert.tsx            # Result banner after OAuth redirect
├── reddit-connection-card.tsx               # Mobile card for a connected account
└── reddit-connection-row.tsx                # Desktop table row for a connected account
```

### `index.tsx` Handler

```typescript
// In handleConnect:
if (app.slug === 'reddit') {
  setConnectingSlug(app.slug)
  const authUrl = await getRedditAuthUrl(userId, redirectTo)
  window.location.href = authUrl
  return
}
```

### Enable Connect Button

```typescript
// app-list.tsx
const isConnectAvailable = app.slug === 'instagram' || app.slug === 'bluesky' || app.slug === 'reddit'
```

### Catalog Status

```typescript
// integration.service.ts
if (provider.slug === 'reddit') {
  return { ...baseFields, connected: hasRedditConnection }
}
```

Add `hasRedditConnection(userId)` to `IntegrationRepository`.

### Query Invalidation

After connecting (in `index.tsx`):
```typescript
refetchCatalog()
void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
void queryClient.invalidateQueries({ queryKey: ['reddit', 'connections', userId] })
```

After disconnecting / set-primary (in `use-reddit-connection-actions.ts`):
```typescript
await refetch()
void queryClient.invalidateQueries({ queryKey: ['reddit', 'connections', userId] })
void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
```

### Dashboard & Content Library Updates

| File | What to add |
|---|---|
| `dashboard/api/analytics.api.ts` | Add `'reddit'` to `AnalyticsPlatform` union |
| `dashboard/components/top-posts.tsx` | Add `reddit: 'Reddit'` to `PLATFORM_LABELS` and `normalizePlatformSlug()` |
| `content-library/types/index.ts` | Add `'Reddit'` to `PlatformName` union |
| `content-library/hooks/content-library.helpers.ts` | Add to `platformFromSlug()`, `toApiPlatform()`, `normalizePlatform()` |
| `content-planner/types/index.ts` | Add `'Reddit'` to `ScheduledPost['platform']` union and `platformColors` map |
| `content-planner/hooks/use-content-planner.ts` | Add to `normalizePlatformDisplay()` |

### Frontend Checklist

1. **Seed DB** — add row to `integration-providers.json` with `slug: 'reddit'`
2. **Catalog status** — update `integration.service.ts` + `integration.repository.ts`
3. **Enable button** — add `|| app.slug === 'reddit'` to `isConnectAvailable` in `app-list.tsx`
4. **Connect handler** — add `app.slug === 'reddit'` branch in `index.tsx` (direct OAuth redirect)
5. **API function** — create `api/get-reddit-auth-url.ts`
6. **OAuth callback hook** — create `hooks/use-reddit-oauth-callback.ts`
7. **Connection actions hook** — create `use-reddit-connection-actions.ts` with dual query invalidation
8. **Connected accounts** — create connection card/row components + wire into `connected-accounts.tsx`
9. **Platform references** — update dashboard, content library, and content planner files per table above

---

## Key Differences from Instagram Reference

| Aspect | Instagram | Reddit |
|---|---|---|
| Auth flow | OAuth 2.0 | OAuth 2.0 (Basic auth for token exchange) |
| Token lifetime | 60 days (long-lived) | 1 hour (access) + permanent (refresh) |
| Token refresh cadence | Daily cron | Every 30 minutes |
| Account identifier | `igUserId` | `redditUsername` |
| Post structure | caption + media | title (required) + body + subreddit |
| Media upload | Async container + polling | S3 presigned URL upload |
| Analytics | Full (post, account, follower) | Score, ratio, comment count only |
| Rate limits | Graph API limits | 60 req/min; subreddit-level posting limits |
| User-Agent | Not required | **Required** on every request |
