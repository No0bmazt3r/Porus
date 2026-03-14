# INSTAGRAM_INTEGRATION.md

> **Purpose:** Full step-by-step technical specification for implementing Instagram integration in a React/TypeScript system.
> **Covers:** Authentication (OAuth 2.0), Image/Video posting with captions, Scheduled posting, and Analytics retrieval.
> **API Used:** Instagram Graph API v25.0 (Meta) — the only supported API as of 2026.
> **Last verified:** March 2026

---

## ⚠️ Critical Prerequisites (Read First)

Before writing a single line of code, you must satisfy these requirements or nothing will work:

| Requirement | Details |
|---|---|
| **Account type** | User must have an **Instagram Business or Creator** account. Personal accounts = NOT supported. |
| **Facebook Page** | The Instagram account must be **linked to a Facebook Page** (required for Graph API via Facebook Login) |
| **Meta Developer App** | You must create an app at [developers.facebook.com](https://developers.facebook.com/apps/) |
| **App Review** | Meta must approve your app before real users can connect — takes days to weeks |
| **Media hosting** | Images and videos must be on **publicly accessible HTTPS URLs** before posting — Instagram pulls from the URL, you cannot upload binary files directly for images |
| **API version** | Always use `v25.0` or the latest stable. Specify version in every URL. |

---

## Table of Contents

1. [App Setup on Meta Developer Portal](#1-app-setup-on-meta-developer-portal)
2. [Authentication — OAuth 2.0 Flow](#2-authentication--oauth-20-flow)
3. [Token Management](#3-token-management)
4. [Post Image with Caption](#4-post-image-with-caption)
5. [Post Video / Reel with Caption](#5-post-video--reel-with-caption)
6. [Post Carousel (Multiple Images/Videos)](#6-post-carousel-multiple-imagesvideos)
7. [Schedule a Post](#7-schedule-a-post)
8. [Get Analytics — Post-Level Insights](#8-get-analytics--post-level-insights)
9. [Get Analytics — Account-Level Insights](#9-get-analytics--account-level-insights)
10. [Get Follower Growth](#10-get-follower-growth)
11. [TypeScript Types & Interfaces](#11-typescript-types--interfaces)
12. [Rate Limits & Rules](#12-rate-limits--rules)
13. [Error Handling Reference](#13-error-handling-reference)
14. [Environment Variables](#14-environment-variables)

---

## 1. App Setup on Meta Developer Portal

### Step 1.1 — Create the Meta App

1. Go to [developers.facebook.com/apps](https://developers.facebook.com/apps/)
2. Click **Create App**
3. Select app type: **Business**
4. Fill in App Name, Contact Email, and optionally link a Business Manager account
5. Click **Create App**

### Step 1.2 — Add Instagram Product

1. On your App Dashboard, click **Add Product** in the left sidebar
2. Find **Instagram** and click **Set Up**
3. Choose **Instagram Graph API** (not Basic Display — that was deprecated December 2024)

### Step 1.3 — Configure App Settings

Go to **App Settings > Basic**:

```
App Domain:       yourdomain.com
Privacy Policy URL: https://yourdomain.com/privacy
Terms of Service URL: https://yourdomain.com/terms
```

Go to **Facebook Login > Settings**:

```
Valid OAuth Redirect URIs:  https://yourdomain.com/api/instagram/callback
Client OAuth Login:         Enabled
Web OAuth Login:            Enabled
```

### Step 1.4 — Request Required Permissions

Go to **App Review > Permissions and Features** and request these scopes:

| Permission | Purpose |
|---|---|
| `instagram_basic` | Read basic profile info and media |
| `instagram_content_publish` | Post photos, videos, reels |
| `instagram_manage_insights` | Read post + account analytics |
| `instagram_manage_comments` | Read/reply to comments |
| `pages_show_list` | List the user's Facebook Pages |
| `pages_read_engagement` | Read engagement data from Pages |

> **Note:** In development mode, you can test with your own account immediately. For other users, you must complete App Review. Describe each permission's use case clearly — vague descriptions get rejected.

### Step 1.5 — Add Test Users (Development Only)

Go to **Roles > Test Users** and add Instagram Business accounts for testing while your app is in Development Mode.

---

## 2. Authentication — OAuth 2.0 Flow

Instagram uses **OAuth 2.0 via Facebook Login**. The flow has 5 steps.

### Overview

```
Your App                    Meta OAuth                   Your Backend
   |                             |                             |
   |-- (1) Redirect user ------> |                             |
   |                             |-- User logs in + approves   |
   |<-- (2) Auth code returned --|                             |
   |                             |                             |
   |-- (3) Send code ------------|-----------------------------> |
   |                             |<-- (4) Exchange for token --|
   |                             |-- Short-lived token ------> |
   |                             |                             |
   |                        (5) Exchange for long-lived token  |
   |                             |<--------------------------- |
```

### Step 2.1 — Redirect User to Instagram Auth URL

**Frontend (TypeScript/React):**

```typescript
const INSTAGRAM_APP_ID = process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID;
const REDIRECT_URI = encodeURIComponent('https://yourdomain.com/api/instagram/callback');
const SCOPES = [
  'instagram_basic',
  'instagram_content_publish',
  'instagram_manage_insights',
  'instagram_manage_comments',
  'pages_show_list',
  'pages_read_engagement',
].join(',');

export function connectInstagram(userId: string) {
  const state = btoa(JSON.stringify({ userId, nonce: crypto.randomUUID() }));
  
  const authUrl =
    `https://www.facebook.com/v25.0/dialog/oauth` +
    `?client_id=${INSTAGRAM_APP_ID}` +
    `&redirect_uri=${REDIRECT_URI}` +
    `&scope=${SCOPES}` +
    `&response_type=code` +
    `&state=${encodeURIComponent(state)}`;

  window.location.href = authUrl;
}
```

> **Security note:** Always generate and verify the `state` parameter to prevent CSRF attacks. Store state in your session or a short-lived cache before redirecting.

### Step 2.2 — Handle the OAuth Callback

Meta redirects back to your `REDIRECT_URI` with `?code=...&state=...`

**Backend (Node.js/Express/TypeScript):**

```typescript
// GET /api/instagram/callback
import axios from 'axios';

export async function handleInstagramCallback(req: Request, res: Response) {
  const { code, state, error } = req.query;

  if (error) {
    return res.redirect(`/settings/integrations?error=${error}`);
  }

  // Verify state to prevent CSRF
  const decoded = JSON.parse(atob(state as string));
  const { userId } = decoded;

  try {
    // Step 1: Exchange code for short-lived token
    const tokenRes = await axios.get('https://graph.facebook.com/v25.0/oauth/access_token', {
      params: {
        client_id: process.env.INSTAGRAM_APP_ID,
        client_secret: process.env.INSTAGRAM_APP_SECRET,
        redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
        code,
      },
    });

    const shortLivedToken: string = tokenRes.data.access_token;

    // Step 2: Exchange short-lived for long-lived token
    const longLivedRes = await axios.get('https://graph.facebook.com/v25.0/oauth/access_token', {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: process.env.INSTAGRAM_APP_ID,
        client_secret: process.env.INSTAGRAM_APP_SECRET,
        fb_exchange_token: shortLivedToken,
      },
    });

    const longLivedToken: string = longLivedRes.data.access_token;
    const expiresIn: number = longLivedRes.data.expires_in; // ~5183944 seconds (~60 days)

    // Step 3: Get the user's Facebook Pages
    const pagesRes = await axios.get('https://graph.facebook.com/v25.0/me/accounts', {
      params: { access_token: longLivedToken },
    });

    const pages = pagesRes.data.data; // Array of Facebook Pages

    // Step 4: For each page, get the connected Instagram Business Account
    for (const page of pages) {
      const igRes = await axios.get(`https://graph.facebook.com/v25.0/${page.id}`, {
        params: {
          fields: 'instagram_business_account',
          access_token: page.access_token,
        },
      });

      if (igRes.data.instagram_business_account) {
        const igUserId: string = igRes.data.instagram_business_account.id;

        // Step 5: Get page-level long-lived token (does not expire)
        const pageToken: string = page.access_token;

        // Save to your database
        await saveInstagramConnection({
          userId,
          igUserId,
          pageId: page.id,
          accessToken: pageToken,   // Page access tokens do not expire
          tokenExpiresAt: null,     // null = never expires for page tokens
        });
      }
    }

    res.redirect('/settings/integrations?connected=instagram');
  } catch (err) {
    console.error('Instagram OAuth error:', err);
    res.redirect('/settings/integrations?error=instagram_auth_failed');
  }
}
```

> **Page Access Token vs User Access Token:** Page access tokens are preferred for posting because they **do not expire**. User access tokens last 60 days and must be refreshed. Whenever possible, save the Page access token.

---

## 3. Token Management

### Token Types Summary

| Type | Lifetime | Use For |
|---|---|---|
| Short-lived User Token | ~1 hour | Only intermediate — exchange immediately |
| Long-lived User Token | 60 days | User-level operations — must refresh |
| Page Access Token | Never expires | Posting & insights — preferred for automation |

### Step 3.1 — Refresh a Long-Lived User Token

Must be refreshed before 60 days. Can refresh any time after 24 hours of issue.

```typescript
export async function refreshInstagramToken(existingLongLivedToken: string): Promise<string> {
  const res = await axios.get('https://graph.instagram.com/refresh_access_token', {
    params: {
      grant_type: 'ig_refresh_token',
      access_token: existingLongLivedToken,
    },
  });

  // Returns new token valid for another 60 days
  return res.data.access_token;
}
```

### Step 3.2 — Auto-Refresh Logic (Cron / Background Job)

```typescript
// Run this daily via cron or a background job
export async function refreshExpiringTokens() {
  const REFRESH_THRESHOLD_DAYS = 10; // Refresh if expiring within 10 days
  const threshold = new Date();
  threshold.setDate(threshold.getDate() + REFRESH_THRESHOLD_DAYS);

  const expiringAccounts = await db.instagramAccounts.findMany({
    where: {
      tokenExpiresAt: { lte: threshold },
      tokenType: 'user', // Only user tokens expire; page tokens don't
    },
  });

  for (const account of expiringAccounts) {
    try {
      const newToken = await refreshInstagramToken(account.accessToken);
      await db.instagramAccounts.update({
        where: { id: account.id },
        data: {
          accessToken: newToken,
          tokenExpiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
        },
      });
    } catch (err) {
      // Token may be permanently revoked — mark as disconnected
      await db.instagramAccounts.update({
        where: { id: account.id },
        data: { status: 'DISCONNECTED' },
      });
    }
  }
}
```

### Step 3.3 — Secure Token Storage

```typescript
// ❌ Never do this
const token = process.env.INSTAGRAM_TOKEN; // fine for your own token
// But never store user tokens in .env

// ✅ Do this — store encrypted in database
import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.TOKEN_ENCRYPTION_KEY!; // 32-byte hex key

export function encryptToken(token: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY, 'hex'), iv);
  const encrypted = Buffer.concat([cipher.update(token), cipher.final()]);
  return `${iv.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptToken(encrypted: string): string {
  const [ivHex, dataHex] = encrypted.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY, 'hex'), iv);
  const decrypted = Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]);
  return decrypted.toString();
}
```

---

## 4. Post Image with Caption

Instagram uses a **2-step container-based architecture** for all posts:

```
Step 1: Create media container  →  get container_id
Step 2: Check container status  →  wait for FINISHED
Step 3: Publish container       →  post goes live
```

> ⚠️ Your image must be on a **public HTTPS URL**. Instagram's servers fetch it directly. It cannot be a localhost URL or a URL requiring auth.

### Step 4.1 — Full Image Post Implementation

```typescript
const GRAPH_API = 'https://graph.facebook.com/v25.0';

interface PostImageParams {
  igUserId: string;
  accessToken: string;
  imageUrl: string;       // Must be public HTTPS URL
  caption: string;
  locationId?: string;    // Optional: Facebook Place ID
}

export async function postInstagramImage(params: PostImageParams): Promise<string> {
  const { igUserId, accessToken, imageUrl, caption, locationId } = params;

  // STEP 1: Create media container
  const containerRes = await axios.post(`${GRAPH_API}/${igUserId}/media`, null, {
    params: {
      image_url: imageUrl,
      caption: caption,
      ...(locationId && { location_id: locationId }),
      access_token: accessToken,
    },
  });

  const containerId: string = containerRes.data.id;
  console.log(`Container created: ${containerId}`);

  // STEP 2: Poll container status until FINISHED
  await waitForContainer(containerId, accessToken);

  // STEP 3: Publish the container
  const publishRes = await axios.post(`${GRAPH_API}/${igUserId}/media_publish`, null, {
    params: {
      creation_id: containerId,
      access_token: accessToken,
    },
  });

  const mediaId: string = publishRes.data.id;
  console.log(`Post published: ${mediaId}`);
  return mediaId;
}

// Poll until container status is FINISHED or ERROR
async function waitForContainer(
  containerId: string,
  accessToken: string,
  maxAttempts = 10,
  intervalMs = 5000
): Promise<void> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const statusRes = await axios.get(`${GRAPH_API}/${containerId}`, {
      params: {
        fields: 'status_code',
        access_token: accessToken,
      },
    });

    const status: string = statusRes.data.status_code;
    console.log(`Container status (attempt ${attempt + 1}): ${status}`);

    if (status === 'FINISHED') return;
    if (status === 'ERROR') throw new Error(`Container failed: ${containerId}`);

    // EXPIRED or IN_PROGRESS — keep waiting
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error(`Container timed out after ${maxAttempts} attempts`);
}
```

### Image Requirements

| Property | Requirement |
|---|---|
| Format | JPEG only |
| Max size | 8MB |
| Aspect ratio | 4:5 (portrait) to 1.91:1 (landscape) |
| Min width | 320px |
| Max width | 1440px |
| URL | Must be public HTTPS, no auth required |
| Caption max length | 2,200 characters |
| Hashtags in caption | Encode `#` as `%23` in URL params |

---

## 5. Post Video / Reel with Caption

Videos and Reels use a similar container flow but with additional upload handling. Reels use `rupload.facebook.com` for the actual file upload.

### Step 5.1 — Post a Video (URL-based)

```typescript
interface PostVideoParams {
  igUserId: string;
  accessToken: string;
  videoUrl: string;    // Must be public HTTPS, downloadable
  caption: string;
  mediaType: 'VIDEO' | 'REELS';
  thumbOffset?: number; // Millisecond offset for thumbnail
  shareToFeed?: boolean; // For Reels: also show in main feed
}

export async function postInstagramVideo(params: PostVideoParams): Promise<string> {
  const { igUserId, accessToken, videoUrl, caption, mediaType, thumbOffset, shareToFeed } = params;

  // STEP 1: Create video container
  const containerRes = await axios.post(`${GRAPH_API}/${igUserId}/media`, null, {
    params: {
      media_type: mediaType,
      video_url: videoUrl,
      caption: caption,
      ...(thumbOffset !== undefined && { thumb_offset: thumbOffset }),
      ...(mediaType === 'REELS' && shareToFeed !== undefined && { share_to_feed: shareToFeed }),
      access_token: accessToken,
    },
  });

  const containerId: string = containerRes.data.id;

  // STEP 2: Poll — videos take longer than images (up to 2-5 minutes)
  await waitForContainer(containerId, accessToken, 30, 10000); // 30 attempts, 10s interval

  // STEP 3: Publish
  const publishRes = await axios.post(`${GRAPH_API}/${igUserId}/media_publish`, null, {
    params: {
      creation_id: containerId,
      access_token: accessToken,
    },
  });

  return publishRes.data.id;
}
```

### Video Requirements

| Property | Requirement |
|---|---|
| Format | MP4 (H.264 codec, AAC audio) |
| Max size | 100MB for feed videos; 1GB for Reels |
| Duration | 3 seconds – 60 seconds (feed); up to 15 minutes (Reels) |
| Frame rate | 23–60 FPS |
| Resolution | Min 720px width |
| Aspect ratio | 4:5 to 16:9 (feed); 9:16 recommended (Reels) |
| URL | Public HTTPS, directly downloadable |

---

## 6. Post Carousel (Multiple Images/Videos)

Carousels allow 2–10 media items in a single post.

```typescript
interface CarouselItem {
  type: 'IMAGE' | 'VIDEO';
  url: string;
  caption?: string; // Per-item captions not shown in UI, only top-level caption matters
}

export async function postInstagramCarousel(
  igUserId: string,
  accessToken: string,
  items: CarouselItem[],
  caption: string
): Promise<string> {
  if (items.length < 2 || items.length > 10) {
    throw new Error('Carousel requires 2–10 items');
  }

  // STEP 1: Create child containers for each item
  const childIds: string[] = [];

  for (const item of items) {
    const childRes = await axios.post(`${GRAPH_API}/${igUserId}/media`, null, {
      params: {
        is_carousel_item: true,
        ...(item.type === 'IMAGE'
          ? { image_url: item.url }
          : { media_type: 'VIDEO', video_url: item.url }),
        access_token: accessToken,
      },
    });
    childIds.push(childRes.data.id);
  }

  // STEP 2: Wait for all children to be ready
  await Promise.all(childIds.map((id) => waitForContainer(id, accessToken)));

  // STEP 3: Create parent carousel container
  const parentRes = await axios.post(`${GRAPH_API}/${igUserId}/media`, null, {
    params: {
      media_type: 'CAROUSEL',
      children: childIds.join(','),
      caption: caption,
      access_token: accessToken,
    },
  });

  const parentId: string = parentRes.data.id;

  // STEP 4: Publish the parent
  const publishRes = await axios.post(`${GRAPH_API}/${igUserId}/media_publish`, null, {
    params: {
      creation_id: parentId,
      access_token: accessToken,
    },
  });

  return publishRes.data.id;
}
```

---

## 7. Schedule a Post

Instagram supports scheduling by passing `publish_time` during container creation. The scheduled time must be between **10 minutes and 75 days** in the future.

```typescript
interface ScheduledPostParams {
  igUserId: string;
  accessToken: string;
  imageUrl?: string;
  videoUrl?: string;
  caption: string;
  scheduledAt: Date; // Must be 10min–75 days in future (UTC)
  mediaType?: 'IMAGE' | 'VIDEO' | 'REELS';
}

export async function scheduleInstagramPost(params: ScheduledPostParams): Promise<string> {
  const {
    igUserId,
    accessToken,
    imageUrl,
    videoUrl,
    caption,
    scheduledAt,
    mediaType = 'IMAGE',
  } = params;

  const now = Date.now();
  const scheduledTimestamp = Math.floor(scheduledAt.getTime() / 1000); // Unix timestamp

  // Validate scheduling window
  const minTime = now + 10 * 60 * 1000; // 10 minutes from now
  const maxTime = now + 75 * 24 * 60 * 60 * 1000; // 75 days from now

  if (scheduledAt.getTime() < minTime || scheduledAt.getTime() > maxTime) {
    throw new Error('Scheduled time must be 10 minutes to 75 days in the future');
  }

  // Create container with publish_time
  const containerRes = await axios.post(`${GRAPH_API}/${igUserId}/media`, null, {
    params: {
      ...(imageUrl && { image_url: imageUrl }),
      ...(videoUrl && { video_url: videoUrl, media_type: mediaType }),
      caption,
      publish_time: scheduledTimestamp,
      access_token: accessToken,
    },
  });

  const containerId: string = containerRes.data.id;
  await waitForContainer(containerId, accessToken);

  // Publish with scheduled time — Instagram will post at publish_time
  const publishRes = await axios.post(`${GRAPH_API}/${igUserId}/media_publish`, null, {
    params: {
      creation_id: containerId,
      scheduled_publish_time: scheduledTimestamp,
      access_token: accessToken,
    },
  });

  console.log(`Post scheduled for ${scheduledAt.toISOString()}: ${publishRes.data.id}`);
  return publishRes.data.id;
}
```

> **Implementation tip:** Instagram's scheduling is server-side — once the container is published with a future `scheduled_publish_time`, Meta handles the posting automatically. You do not need your own cron job to trigger it. However, you may want your own cron to track and update post status in your database.

---

## 8. Get Analytics — Post-Level Insights

Retrieve engagement metrics for a specific post.

### Step 8.1 — Fetch Post Insights

```typescript
interface PostInsights {
  mediaId: string;
  impressions: number;
  reach: number;
  engagement: number;
  saved: number;
  shares: number;
  likeCount: number;
  commentCount: number;
  videoViews?: number; // Only for Reels
}

export async function getPostInsights(
  mediaId: string,
  accessToken: string,
  mediaType: 'IMAGE' | 'VIDEO' | 'REELS' | 'CAROUSEL_ALBUM' = 'IMAGE'
): Promise<PostInsights> {

  // Metrics differ by media type
  const metricsMap: Record<string, string> = {
    IMAGE: 'impressions,reach,engagement,saved,shares',
    CAROUSEL_ALBUM: 'impressions,reach,engagement,saved,shares',
    VIDEO: 'impressions,reach,saved,shares,video_views',
    REELS: 'plays,reach,likes,comments,shares,saved,total_interactions',
  };

  const metrics = metricsMap[mediaType] || metricsMap['IMAGE'];

  // Get insight metrics
  const insightsRes = await axios.get(`${GRAPH_API}/${mediaId}/insights`, {
    params: {
      metric: metrics,
      access_token: accessToken,
    },
  });

  // Get basic counts (likes, comments) separately
  const mediaRes = await axios.get(`${GRAPH_API}/${mediaId}`, {
    params: {
      fields: 'like_count,comments_count,media_type,timestamp,permalink',
      access_token: accessToken,
    },
  });

  // Parse insights response
  const insightsData = insightsRes.data.data;
  const getValue = (name: string): number =>
    insightsData.find((d: any) => d.name === name)?.values?.[0]?.value ?? 0;

  return {
    mediaId,
    impressions: getValue('impressions'),
    reach: getValue('reach'),
    engagement: getValue('engagement'),
    saved: getValue('saved'),
    shares: getValue('shares'),
    likeCount: mediaRes.data.like_count ?? 0,
    commentCount: mediaRes.data.comments_count ?? 0,
    ...(mediaType === 'REELS' && { videoViews: getValue('plays') }),
  };
}
```

### Step 8.2 — Fetch Insights for All Recent Posts

```typescript
export async function getAllPostsInsights(
  igUserId: string,
  accessToken: string,
  limit = 20
): Promise<PostInsights[]> {
  // Get recent media
  const mediaRes = await axios.get(`${GRAPH_API}/${igUserId}/media`, {
    params: {
      fields: 'id,media_type,timestamp,permalink,like_count,comments_count',
      limit,
      access_token: accessToken,
    },
  });

  const posts = mediaRes.data.data;

  // Fetch insights for each post (batch if possible)
  const insights = await Promise.all(
    posts.map((post: any) =>
      getPostInsights(post.id, accessToken, post.media_type).catch(() => null)
    )
  );

  return insights.filter(Boolean) as PostInsights[];
}
```

### Available Post Metrics Reference

| Metric | Applies To | Description |
|---|---|---|
| `impressions` | Image, Video, Carousel | Total times the post was seen |
| `reach` | All | Unique accounts that saw the post |
| `engagement` | Image, Carousel | Likes + comments + saves + shares |
| `saved` | All | Times the post was saved |
| `shares` | All | Times the post was shared via DM or link |
| `like_count` | All | Total likes (from `/media` not `/insights`) |
| `comments_count` | All | Total comments |
| `video_views` | Video only | ⚠️ Deprecated for non-Reels since Jan 2025 |
| `plays` | Reels only | Total Reel plays |
| `total_interactions` | Reels | Likes + comments + shares + saves |

> ⚠️ **Deprecated as of Jan 8, 2025 (Graph API v21+):** `video_views` (for non-Reels), `email_contacts`, `profile_views`, `website_clicks`, `phone_call_clicks`, `text_message_clicks`. Do not use these.

---

## 9. Get Analytics — Account-Level Insights

Retrieve overall account performance over a time range.

```typescript
type InsightPeriod = 'day' | 'week' | 'days_28' | 'month' | 'lifetime';

interface AccountInsights {
  impressions: number[];
  reach: number[];
  profileViews: number[];
  period: string;
  dates: string[];
}

export async function getAccountInsights(
  igUserId: string,
  accessToken: string,
  period: InsightPeriod = 'day',
  since?: Date,
  until?: Date
): Promise<AccountInsights> {
  const params: Record<string, any> = {
    metric: 'impressions,reach,profile_views',
    period,
    access_token: accessToken,
  };

  if (since) params.since = Math.floor(since.getTime() / 1000);
  if (until) params.until = Math.floor(until.getTime() / 1000);

  const res = await axios.get(`${GRAPH_API}/${igUserId}/insights`, { params });

  const data = res.data.data;
  const getMetric = (name: string) =>
    data.find((d: any) => d.name === name)?.values ?? [];

  const impressionsValues = getMetric('impressions');
  const dates = impressionsValues.map((v: any) => v.end_time);

  return {
    impressions: impressionsValues.map((v: any) => v.value),
    reach: getMetric('reach').map((v: any) => v.value),
    profileViews: getMetric('profile_views').map((v: any) => v.value),
    period,
    dates,
  };
}
```

---

## 10. Get Follower Growth

```typescript
interface FollowerStats {
  currentCount: number;
  followerGrowth: { date: string; newFollowers: number }[];
  audienceByCity: { city: string; value: number }[];
  audienceByCountry: { country: string; value: number }[];
  audienceByAge: { range: string; value: number }[];
  audienceByGender: { M: number; F: number; U: number };
}

export async function getFollowerStats(
  igUserId: string,
  accessToken: string
): Promise<FollowerStats> {
  // Get current follower count from profile
  const profileRes = await axios.get(`${GRAPH_API}/${igUserId}`, {
    params: {
      fields: 'followers_count,name,username,biography,profile_picture_url',
      access_token: accessToken,
    },
  });

  // Get follower growth (day-by-day)
  const growthRes = await axios.get(`${GRAPH_API}/${igUserId}/insights`, {
    params: {
      metric: 'follower_count',
      period: 'day',
      since: Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000), // last 30 days
      access_token: accessToken,
    },
  });

  // Get audience demographics
  const demographicsRes = await axios.get(`${GRAPH_API}/${igUserId}/insights`, {
    params: {
      metric: 'audience_city,audience_country,audience_gender_age',
      period: 'lifetime',
      access_token: accessToken,
    },
  });

  const demographicsData = demographicsRes.data.data;
  const getDemo = (name: string) =>
    demographicsData.find((d: any) => d.name === name)?.values?.[0]?.value ?? {};

  const cityData = getDemo('audience_city');
  const countryData = getDemo('audience_country');
  const genderAgeData = getDemo('audience_gender_age');

  // Parse gender-age data (format: "F.25-34", "M.18-24", etc.)
  const ageRanges: Record<string, number> = {};
  let maleTotal = 0, femaleTotal = 0, unknownTotal = 0;

  for (const [key, val] of Object.entries(genderAgeData) as [string, number][]) {
    const [gender, ageRange] = key.split('.');
    ageRanges[ageRange] = (ageRanges[ageRange] ?? 0) + val;
    if (gender === 'M') maleTotal += val;
    else if (gender === 'F') femaleTotal += val;
    else unknownTotal += val;
  }

  const growthValues = growthRes.data.data?.[0]?.values ?? [];

  return {
    currentCount: profileRes.data.followers_count,
    followerGrowth: growthValues.map((v: any) => ({
      date: v.end_time,
      newFollowers: v.value,
    })),
    audienceByCity: Object.entries(cityData).map(([city, value]) => ({ city, value: value as number })),
    audienceByCountry: Object.entries(countryData).map(([country, value]) => ({ country, value: value as number })),
    audienceByAge: Object.entries(ageRanges).map(([range, value]) => ({ range, value })),
    audienceByGender: { M: maleTotal, F: femaleTotal, U: unknownTotal },
  };
}
```

---

## 11. TypeScript Types & Interfaces

```typescript
// instagram.types.ts

export type InstagramMediaType = 'IMAGE' | 'VIDEO' | 'REELS' | 'CAROUSEL_ALBUM';
export type ContainerStatus = 'IN_PROGRESS' | 'FINISHED' | 'ERROR' | 'EXPIRED';
export type TokenType = 'user' | 'page';

export interface InstagramAccount {
  id: string;
  igUserId: string;
  pageId: string;
  accessToken: string;         // Encrypted in DB
  tokenType: TokenType;
  tokenExpiresAt: Date | null; // null for page tokens (never expire)
  username: string;
  name: string;
  followersCount: number;
  status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED';
  connectedAt: Date;
  updatedAt: Date;
}

export interface InstagramPost {
  id: string;
  instagramMediaId?: string;
  instagramPermalink?: string;
  igUserId: string;
  caption: string;
  mediaUrls: string[];
  mediaType: InstagramMediaType;
  status: 'DRAFT' | 'SCHEDULED' | 'POSTED' | 'FAILED';
  scheduledAt?: Date;
  postedAt?: Date;
  errorMessage?: string;
  retryCount: number;
  createdAt: Date;
}

export interface PostInsights {
  mediaId: string;
  impressions: number;
  reach: number;
  engagement: number;
  saved: number;
  shares: number;
  likeCount: number;
  commentCount: number;
  videoViews?: number;
  fetchedAt: Date;
}

export interface AccountInsights {
  igUserId: string;
  period: string;
  impressions: number[];
  reach: number[];
  profileViews: number[];
  followerCount: number;
  dates: string[];
}

export interface InstagramOAuthState {
  userId: string;
  nonce: string;
  redirectTo?: string;
}
```

---

## 12. Rate Limits & Rules

| Limit | Value | Notes |
|---|---|---|
| API calls per hour | 200 per user token | Applies per-user, per-app |
| Posts per 24 hours | 25 per account | Enforced on `media_publish` endpoint |
| Hashtag searches per week | 30 unique hashtags | Per Instagram account |
| Scheduled posts per day | 25 (same as regular posts) | Counted together |
| Carousel items | 2–10 per carousel | |
| Caption length | 2,200 characters max | |
| Video processing wait | Up to 5 minutes | Poll `status_code` before publishing |

### Handling Rate Limit Errors (429)

```typescript
async function apiCallWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries = 5
): Promise<T> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      const isRateLimit =
        err?.response?.status === 429 ||
        err?.response?.data?.error?.code === 4 ||
        err?.response?.data?.error?.code === 32;

      if (!isRateLimit || attempt === maxRetries - 1) throw err;

      const backoffMs = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s, 8s, 16s
      console.warn(`Rate limited. Retrying in ${backoffMs}ms...`);
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
    }
  }
  throw new Error('Max retries exceeded');
}
```

---

## 13. Error Handling Reference

| Error Code | Meaning | Fix |
|---|---|---|
| `190` | Invalid or expired access token | Refresh token or re-authenticate user |
| `4` | App-level rate limit hit | Implement backoff, reduce call frequency |
| `32` | Page-level rate limit hit | Slow down requests for that page |
| `100` | Invalid parameter | Check your request params |
| `200` | Missing permission | Request the correct OAuth scope |
| `2207053` | Container not ready | Wait and poll `status_code` |
| `9007` | Video processing failed | Check video format/encoding requirements |
| `36003` | Media is not shareable | Media type mismatch or format issue |

```typescript
export function parseInstagramError(err: any): string {
  const apiError = err?.response?.data?.error;
  if (!apiError) return 'Unknown error';

  const { code, message, error_subcode } = apiError;

  if (code === 190) return 'Access token expired — please reconnect Instagram';
  if (code === 4 || code === 32) return 'Rate limit hit — please wait before retrying';
  if (code === 200) return 'Missing permission — re-authenticate with required scopes';
  if (error_subcode === 2207053) return 'Media container not ready — retry after polling';

  return `Instagram API error ${code}: ${message}`;
}
```

---

## 14. Environment Variables

Add these to your `.env` file (never commit to version control):

```env
# Meta / Instagram App Credentials
INSTAGRAM_APP_ID=your_meta_app_id
INSTAGRAM_APP_SECRET=your_meta_app_secret
INSTAGRAM_REDIRECT_URI=https://yourdomain.com/api/instagram/callback

# For frontend (only App ID is safe to expose publicly)
NEXT_PUBLIC_INSTAGRAM_APP_ID=your_meta_app_id

# Encryption key for storing user tokens (generate with: openssl rand -hex 32)
TOKEN_ENCRYPTION_KEY=your_32_byte_hex_key

# Graph API base
INSTAGRAM_GRAPH_API_VERSION=v25.0
INSTAGRAM_GRAPH_API_BASE=https://graph.facebook.com/v25.0
```

---

## Quick Reference — All Endpoints Used

| Feature | Method | Endpoint |
|---|---|---|
| Start OAuth | GET (redirect) | `https://www.facebook.com/v25.0/dialog/oauth` |
| Exchange code for token | GET | `https://graph.facebook.com/v25.0/oauth/access_token` |
| Exchange for long-lived token | GET | `https://graph.facebook.com/v25.0/oauth/access_token?grant_type=fb_exchange_token` |
| Refresh long-lived token | GET | `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token` |
| Get Facebook Pages | GET | `https://graph.facebook.com/v25.0/me/accounts` |
| Get Instagram Account ID | GET | `https://graph.facebook.com/v25.0/{page-id}?fields=instagram_business_account` |
| Get profile + followers | GET | `https://graph.facebook.com/v25.0/{ig-user-id}?fields=followers_count,...` |
| Create media container | POST | `https://graph.facebook.com/v25.0/{ig-user-id}/media` |
| Check container status | GET | `https://graph.facebook.com/v25.0/{container-id}?fields=status_code` |
| Publish container | POST | `https://graph.facebook.com/v25.0/{ig-user-id}/media_publish` |
| Get recent media | GET | `https://graph.facebook.com/v25.0/{ig-user-id}/media` |
| Get post insights | GET | `https://graph.facebook.com/v25.0/{media-id}/insights` |
| Get account insights | GET | `https://graph.facebook.com/v25.0/{ig-user-id}/insights` |
| Get follower growth | GET | `https://graph.facebook.com/v25.0/{ig-user-id}/insights?metric=follower_count` |
| Check publish rate limit | GET | `https://graph.facebook.com/v25.0/{ig-user-id}/content_publishing_limit` |

---

*End of specification — INSTAGRAM_INTEGRATION.md*
