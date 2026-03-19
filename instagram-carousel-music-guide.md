# Instagram Carousel Posts & Music — Full Implementation Guide

## What's possible, what's not

| Feature | Via API | Notes |
|---|---|---|
| Single image post | ✅ Auto-publish | Standard flow |
| Carousel (2–10 items) | ✅ Auto-publish | Images, videos, or mixed |
| Video / Reel | ✅ Auto-publish | Use `media_type: REELS` |
| Music from Instagram library | ❌ Not possible | No API endpoint exists |
| Music workaround | ✅ Notification-based | User adds song manually in app |

---

## Part 1 — Carousel Posts (Full Auto-Publish)

### How it works

Carousel publishing is a 3-step process:

```
Step 1: Create a media container for EACH individual item (image/video)
Step 2: Poll each container until status_code = "FINISHED"
Step 3: Create a carousel parent container referencing all child IDs
Step 4: Poll carousel container until status_code = "FINISHED"
Step 5: Publish the carousel container
```

> **Important:** Your images must be publicly accessible at publish time. Since you're using MinIO locally, you need to generate presigned URLs or expose MinIO publicly (via ngrok in dev, or a real domain in prod).

---

### API Limits to Know

- Max **10 items** per carousel (API limit — app allows 20 but API caps at 10)
- Max **50 published posts** per account per 24 hours
- Carousel counts as **1 post** against that limit
- Containers **expire after 24 hours** if not published — don't create them too early
- Supported image formats: JPEG, PNG (no GIF, no WebP)
- Recommended image ratio: **1:1** (1080×1080px) — all slides crop to match the first image's ratio

---

### Required Permissions

Your Meta app needs these approved scopes:

- `instagram_basic`
- `instagram_content_publish`
- `pages_read_engagement`

---

### Step 1 — Generate Presigned URLs from MinIO

Your images must be on a publicly accessible URL. In dev, use ngrok or expose MinIO. In production, serve them from your domain.

```js
// lib/minio.js
import Minio from 'minio';

export const minioClient = new Minio.Client({
  endPoint: 'localhost',
  port: 9000,
  useSSL: false,
  accessKey: process.env.MINIO_ACCESS_KEY,
  secretKey: process.env.MINIO_SECRET_KEY,
});

// Generate a presigned URL valid for 1 hour
export async function getPresignedUrl(bucketName, objectKey) {
  return new Promise((resolve, reject) => {
    // URL expires in 3600 seconds (1 hour)
    minioClient.presignedGetObject(bucketName, objectKey, 3600, (err, url) => {
      if (err) return reject(err);
      // In dev: replace localhost with your ngrok URL
      const publicUrl = url.replace(
        'http://localhost:9000',
        process.env.MINIO_PUBLIC_BASE_URL // e.g. https://abc123.ngrok.io
      );
      resolve(publicUrl);
    });
  });
}
```

---

### Step 2 — Backend: Create Child Media Containers

For each image/video in the carousel, create a container with `is_carousel_item: true`.

```js
// lib/instagram.js
const IG_BASE = 'https://graph.instagram.com/v25.0';

// Create a single image container (child of carousel)
export async function createImageContainer(igUserId, accessToken, imageUrl) {
  const res = await fetch(`${IG_BASE}/${igUserId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image_url: imageUrl,
      is_carousel_item: true,
      access_token: accessToken,
    }),
  });

  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.id; // container ID
}

// Create a single video container (child of carousel)
export async function createVideoContainer(igUserId, accessToken, videoUrl) {
  const res = await fetch(`${IG_BASE}/${igUserId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      video_url: videoUrl,
      media_type: 'VIDEO',
      is_carousel_item: true,
      access_token: accessToken,
    }),
  });

  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.id;
}
```

---

### Step 3 — Poll Until Container Is Ready

Instagram processes media asynchronously — you must poll before publishing.

Container `status_code` values:
- `IN_PROGRESS` — still processing, keep waiting
- `FINISHED` — ready to publish
- `ERROR` — processing failed
- `EXPIRED` — container wasn't published within 24 hours

```js
// lib/instagram.js (continued)

// Poll a container until it reaches FINISHED or fails
export async function waitForContainer(containerId, accessToken, maxAttempts = 20) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const res = await fetch(
      `${IG_BASE}/${containerId}?fields=status_code&access_token=${accessToken}`
    );
    const data = await res.json();
    const status = data.status_code;

    if (status === 'FINISHED') return true;
    if (status === 'ERROR') throw new Error(`Container ${containerId} failed processing`);
    if (status === 'EXPIRED') throw new Error(`Container ${containerId} expired`);

    // Wait 3 seconds before next poll (images are fast, videos take longer)
    await new Promise(r => setTimeout(r, 3000));
  }

  throw new Error(`Container ${containerId} did not finish in time`);
}
```

---

### Step 4 — Create the Carousel Parent Container

Once all child containers are `FINISHED`, bundle them into a carousel container.

```js
// lib/instagram.js (continued)

export async function createCarouselContainer(igUserId, accessToken, childIds, caption) {
  const res = await fetch(`${IG_BASE}/${igUserId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      media_type: 'CAROUSEL',
      children: childIds.join(','), // comma-separated container IDs
      caption: caption,
      access_token: accessToken,
    }),
  });

  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.id; // carousel container ID
}
```

---

### Step 5 — Publish

```js
// lib/instagram.js (continued)

export async function publishContainer(igUserId, accessToken, containerId) {
  const res = await fetch(`${IG_BASE}/${igUserId}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      creation_id: containerId,
      access_token: accessToken,
    }),
  });

  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.id; // published media ID
}
```

---

### Step 6 — The Full Carousel Route

Wire everything together in a single backend endpoint.

```js
// routes/publish.js
import express from 'express';
import { getPresignedUrl } from '../lib/minio.js';
import {
  createImageContainer,
  createVideoContainer,
  waitForContainer,
  createCarouselContainer,
  publishContainer,
} from '../lib/instagram.js';

const router = express.Router();

router.post('/publish/carousel', async (req, res) => {
  const { igUserId, accessToken, items, caption } = req.body;
  // items = [{ bucketName, objectKey, type: 'image' | 'video' }, ...]

  if (!items || items.length < 2 || items.length > 10) {
    return res.status(400).json({
      error: 'Carousel requires between 2 and 10 items',
    });
  }

  try {
    // Step 1: Generate public URLs from MinIO
    const publicUrls = await Promise.all(
      items.map(item => getPresignedUrl(item.bucketName, item.objectKey))
    );

    // Step 2: Create child containers (in parallel for speed)
    const childIdPromises = items.map((item, i) => {
      if (item.type === 'video') {
        return createVideoContainer(igUserId, accessToken, publicUrls[i]);
      }
      return createImageContainer(igUserId, accessToken, publicUrls[i]);
    });
    const childIds = await Promise.all(childIdPromises);

    // Step 3: Poll all child containers until FINISHED
    await Promise.all(
      childIds.map(id => waitForContainer(id, accessToken))
    );

    // Step 4: Create carousel parent container
    const carouselId = await createCarouselContainer(
      igUserId,
      accessToken,
      childIds,
      caption
    );

    // Step 5: Poll carousel container
    await waitForContainer(carouselId, accessToken);

    // Step 6: Publish
    const publishedId = await publishContainer(igUserId, accessToken, carouselId);

    res.json({ success: true, mediaId: publishedId });
  } catch (err) {
    console.error('Carousel publish error:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
```

Register it in your main app:

```js
import publishRouter from './routes/publish.js';
app.use('/api', publishRouter);
```

---

### Frontend: Carousel Selection UI (React)

Add multi-select to your content library with a 10-item cap.

```jsx
// components/CarouselSelector.jsx
import { useState } from 'react';

export function CarouselSelector({ mediaItems, onPublish }) {
  const [selected, setSelected] = useState([]);
  const [caption, setCaption] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState(null);

  function toggleSelect(item) {
    setSelected(prev => {
      const exists = prev.find(i => i.objectKey === item.objectKey);
      if (exists) return prev.filter(i => i.objectKey !== item.objectKey);
      if (prev.length >= 10) return prev; // hard cap at 10
      return [...prev, item];
    });
  }

  async function handlePublish() {
    if (selected.length < 2) {
      setError('Select at least 2 items for a carousel');
      return;
    }

    setPublishing(true);
    setError(null);

    try {
      const res = await fetch('/api/publish/carousel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          igUserId: IG_USER_ID,       // from your auth state
          accessToken: ACCESS_TOKEN,  // from your auth state
          items: selected,
          caption,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      alert('Carousel published successfully!');
      setSelected([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div>
      <p className="select-hint">
        Select 2–10 items · {selected.length}/10 selected
      </p>

      <div className="media-grid">
        {mediaItems.map(item => (
          <div
            key={item.objectKey}
            className={`media-tile ${selected.find(i => i.objectKey === item.objectKey) ? 'selected' : ''}`}
            onClick={() => toggleSelect(item)}
          >
            <img src={item.thumbnailUrl} alt={item.title} />
            {selected.find(i => i.objectKey === item.objectKey) && (
              <div className="selected-badge">
                {selected.findIndex(i => i.objectKey === item.objectKey) + 1}
              </div>
            )}
          </div>
        ))}
      </div>

      <textarea
        placeholder="Write a caption..."
        value={caption}
        onChange={e => setCaption(e.target.value)}
        rows={3}
      />

      {error && <p className="error">{error}</p>}

      <button
        onClick={handlePublish}
        disabled={publishing || selected.length < 2}
      >
        {publishing ? 'Publishing carousel...' : `Publish carousel (${selected.length} items)`}
      </button>
    </div>
  );
}
```

---

## Part 2 — Music / Song (Notification-Based Workaround)

### Why there's no direct API

Instagram's music library is licensed — Meta does not expose it via any API endpoint. This is a hard platform restriction, not a technical limitation you can work around with code. Every major scheduling tool (Buffer, Later, Sprinklr, Hootsuite) uses the same workaround: **notification-based publishing**.

### How notification-based publishing works

Instead of auto-publishing the post, your backend:
1. Prepares the post content (images, caption)
2. Stores it as a "pending" post in your database
3. At the scheduled time, sends a **push notification** to the user's phone
4. The user taps the notification, opens the Instagram app with the draft pre-filled
5. The user adds music and hits publish manually

This is exactly what Buffer calls "Notify Me" mode.

---

### Implementation

#### Database: Add a `posts` table

You need to persist the scheduled post so you can trigger the notification at the right time.

```sql
CREATE TABLE scheduled_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  ig_user_id TEXT NOT NULL,
  items JSONB NOT NULL,          -- array of { bucketName, objectKey, type }
  caption TEXT,
  has_music BOOLEAN DEFAULT false,
  scheduled_at TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'pending', -- pending | notified | published | failed
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Backend: Save the scheduled post

```js
// routes/schedule.js
import express from 'express';
import { db } from '../lib/db.js'; // your database client

const router = express.Router();

router.post('/schedule', async (req, res) => {
  const { userId, igUserId, items, caption, hasMusic, scheduledAt } = req.body;

  const post = await db.query(
    `INSERT INTO scheduled_posts
      (user_id, ig_user_id, items, caption, has_music, scheduled_at)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, igUserId, JSON.stringify(items), caption, hasMusic, scheduledAt]
  );

  res.json({ success: true, postId: post.rows[0].id });
});

export default router;
```

#### Backend: Cron job to fire notifications at schedule time

Run this every minute. Use `node-cron` or your task runner of choice.

```js
// jobs/notificationScheduler.js
import cron from 'node-cron';
import { db } from '../lib/db.js';
import { sendPushNotification } from '../lib/notifications.js';
import { publishCarousel } from '../lib/instagram.js'; // from Part 1

// Runs every minute
cron.schedule('* * * * *', async () => {
  const now = new Date();

  // Find posts due in the next minute
  const { rows: duePosts } = await db.query(
    `SELECT * FROM scheduled_posts
     WHERE status = 'pending'
       AND scheduled_at <= $1`,
    [now]
  );

  for (const post of duePosts) {
    try {
      if (post.has_music) {
        // Music post: send notification instead of auto-publishing
        await sendPushNotification(post.user_id, {
          title: 'Time to post!',
          body: 'Your scheduled post is ready — open Instagram to add music and publish.',
          data: {
            type: 'music_post_reminder',
            postId: post.id,
            caption: post.caption,
            deepLink: buildInstagramDeepLink(post),
          },
        });

        await db.query(
          `UPDATE scheduled_posts SET status = 'notified' WHERE id = $1`,
          [post.id]
        );
      } else {
        // No music: auto-publish carousel directly
        await publishCarousel(post);

        await db.query(
          `UPDATE scheduled_posts SET status = 'published' WHERE id = $1`,
          [post.id]
        );
      }
    } catch (err) {
      console.error(`Failed to process post ${post.id}:`, err);
      await db.query(
        `UPDATE scheduled_posts SET status = 'failed' WHERE id = $1`,
        [post.id]
      );
    }
  }
});

// Build a deep link that opens Instagram's camera with the image pre-loaded
// Note: Instagram's deep link scheme is limited — this opens the app, not a draft
function buildInstagramDeepLink(post) {
  // instagram://app opens the Instagram app
  // There is no official deep link to pre-fill a post with an image
  // The user will need to manually select the media from their camera roll
  return 'instagram://app';
}
```

#### Push notifications with Firebase Cloud Messaging (FCM)

The simplest cross-platform push notification service. Free tier covers your needs.

```js
// lib/notifications.js
import admin from 'firebase-admin';

// Initialize once at app start
admin.initializeApp({
  credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)),
});

export async function sendPushNotification(userId, { title, body, data }) {
  // Look up the user's FCM device token from your DB
  const { rows } = await db.query(
    `SELECT fcm_token FROM users WHERE id = $1`,
    [userId]
  );

  if (!rows[0]?.fcm_token) {
    console.warn(`No FCM token for user ${userId}`);
    return;
  }

  await admin.messaging().send({
    token: rows[0].fcm_token,
    notification: { title, body },
    data, // key-value string pairs for your app to handle
    apns: {
      payload: {
        aps: { sound: 'default', badge: 1 },
      },
    },
  });
}
```

You need to store the user's FCM token. Collect it in your frontend when the user grants notification permission:

```js
// In your React/Next.js frontend
import { getToken } from 'firebase/messaging';
import { messaging } from '../lib/firebase'; // your Firebase client init

async function registerForNotifications() {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return;

  const token = await getToken(messaging, {
    vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
  });

  // Send token to your backend to save
  await fetch('/api/user/fcm-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
}
```

---

### Frontend: Music Post Scheduling UI

Show a clear warning when the user toggles "Add music" so they know it won't auto-publish.

```jsx
// components/SchedulePostModal.jsx
import { useState } from 'react';

export function SchedulePostModal({ items, onClose }) {
  const [caption, setCaption] = useState('');
  const [hasMusic, setHasMusic] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSchedule() {
    setSaving(true);
    try {
      await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          caption,
          hasMusic,
          scheduledAt,
        }),
      });
      alert('Post scheduled!');
      onClose();
    } catch (err) {
      alert('Failed to schedule post');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal">
      <h2>Schedule Post</h2>

      <textarea
        placeholder="Caption..."
        value={caption}
        onChange={e => setCaption(e.target.value)}
      />

      {/* Music toggle */}
      <label className="music-toggle">
        <input
          type="checkbox"
          checked={hasMusic}
          onChange={e => setHasMusic(e.target.checked)}
        />
        Add music
      </label>

      {/* Warning shown when music is toggled on */}
      {hasMusic && (
        <div className="music-warning">
          <strong>Heads up:</strong> Music can't be added automatically via the
          Instagram API. At your scheduled time, we'll send you a push
          notification. Tap it to open Instagram, where you can add your song
          and publish manually.
        </div>
      )}

      <label>Schedule for</label>
      <input
        type="datetime-local"
        value={scheduledAt}
        onChange={e => setScheduledAt(e.target.value)}
      />

      <div className="actions">
        <button onClick={onClose}>Cancel</button>
        <button onClick={handleSchedule} disabled={saving}>
          {saving ? 'Scheduling...' : hasMusic ? 'Schedule (notify me)' : 'Schedule'}
        </button>
      </div>
    </div>
  );
}
```

---

## Environment Variables Summary

Add these to your `.env`:

```env
# Instagram
IG_USER_ID=your_instagram_user_id
IG_ACCESS_TOKEN=your_long_lived_access_token

# MinIO
MINIO_ACCESS_KEY=your_minio_access_key
MINIO_SECRET_KEY=your_minio_secret_key
MINIO_PUBLIC_BASE_URL=https://your-ngrok-or-domain.com  # publicly accessible base URL

# Firebase (for push notifications)
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}  # JSON stringified
NEXT_PUBLIC_FIREBASE_VAPID_KEY=your_vapid_key
```

---

## Access Token Management

Instagram access tokens expire. Don't let this catch you off guard in production.

- **Short-lived tokens:** expire in ~1 hour (from OAuth login)
- **Long-lived tokens:** expire in 60 days (exchange short-lived for long-lived)

Exchange for a long-lived token once after login:

```js
// One-time exchange after user connects Instagram
async function exchangeForLongLivedToken(shortLivedToken) {
  const res = await fetch(
    `https://graph.instagram.com/access_token?` +
    `grant_type=ig_exchange_token&` +
    `client_secret=${process.env.META_APP_SECRET}&` +
    `access_token=${shortLivedToken}`
  );
  const data = await res.json();
  return data.access_token; // valid for 60 days
}
```

Refresh before expiry with a daily cron job:

```js
// Refresh tokens expiring within 7 days
async function refreshExpiringTokens() {
  const { rows } = await db.query(
    `SELECT * FROM users WHERE token_expires_at < NOW() + INTERVAL '7 days'`
  );

  for (const user of rows) {
    const res = await fetch(
      `https://graph.instagram.com/refresh_access_token?` +
      `grant_type=ig_refresh_token&` +
      `access_token=${user.ig_access_token}`
    );
    const data = await res.json();

    await db.query(
      `UPDATE users SET ig_access_token = $1, token_expires_at = NOW() + INTERVAL '60 days' WHERE id = $2`,
      [data.access_token, user.id]
    );
  }
}
```

---

## Rate Limits

| Limit | Value |
|---|---|
| Published posts per account per day | 50 |
| Max carousel items | 10 |
| API calls per hour | 200 per user (Content Publishing API) |
| Container lifespan before expiry | 24 hours |

When you hit a 429 rate limit error, use exponential backoff:

```js
async function fetchWithRetry(url, options, maxRetries = 4) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const res = await fetch(url, options);
    if (res.status !== 429) return res;

    const waitMs = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s, 8s
    await new Promise(r => setTimeout(r, waitMs));
  }
  throw new Error('Rate limit exceeded after retries');
}
```

---

## Troubleshooting

**"Media must be hosted on a publicly accessible server"**
Your MinIO presigned URL is pointing to `localhost`. Set `MINIO_PUBLIC_BASE_URL` to your ngrok tunnel URL in dev, or your actual domain in production.

**Container stuck in `IN_PROGRESS`**
Videos take longer to process than images — sometimes 30–60 seconds. Increase `maxAttempts` in `waitForContainer` for video-heavy carousels, or increase the polling interval to 5 seconds.

**`ERROR` status on container**
Usually means the image/video format is wrong. Check: JPEG or PNG only for images, MP4 for video, correct aspect ratios, and that the file is accessible at the URL you provided.

**Push notifications not arriving**
Check that the user has granted notification permission and that the FCM token is saved in your DB. Also verify your Firebase service account credentials are correct and not stringified incorrectly in the env var.

**Token expired (error code 190)**
Your access token has expired. Implement the daily refresh cron job from the Access Token Management section above.
