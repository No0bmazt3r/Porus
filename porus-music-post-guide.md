# Porus — Music Post & Confirmation Implementation Guide

> Instagram's API does not support attaching licensed music to posts programmatically.
> This guide covers the full two-phase workaround: notifying the user to post manually, then confirming the post went live.

---

## How It Works

```
T+0 min   Scheduler fires
          → hasMusic=true → skip auto-publish
          → POST music_post_reminder to Cloudflare Worker
          → Worker sends push to device
          → Post status set to NOTIFIED

T+45 min  Confirmation job fires
          → POST post_confirmation_check to Worker
          → Worker calls Instagram Graph API

          ├─ Post found → backend marks PUBLISHED
          └─ Post not found → send missed-post push → mark MISSED
```

---

## Step 1 — Deploy the Cloudflare Worker

The `worker.js` file handles both `music_post_reminder` and `post_confirmation_check` event types.

```bash
npm install -g wrangler
wrangler login
wrangler deploy worker.js --name porus-notifications
```

Copy the Worker URL from the output:
```
https://porus-notifications.<your-account>.workers.dev
```

---

## Step 2 — Set Environment Variables

### Worker secrets
```bash
wrangler secret put PORUS_AUTH_TOKEN
wrangler secret put VAPID_PUBLIC_KEY
wrangler secret put VAPID_PRIVATE_KEY
```

### API service `.env`
```env
PUSH_NOTIFY_WORKER_URL=https://porus-notifications.<account>.workers.dev
PUSH_NOTIFY_AUTH_TOKEN=<same value as PORUS_AUTH_TOKEN>
PORUS_BACKEND_URL=https://your-api.porus.app
```

> ⚠️ `PORUS_AUTH_TOKEN` must match exactly between the Worker secret and your API env. Any mismatch causes `401 Unauthorized`.

---

## Step 3 — Generate VAPID Keys

Run once and store the output securely:

```bash
npx web-push generate-vapid-keys
```

Use the public key in your frontend when subscribing to push:

```js
const registration = await navigator.serviceWorker.ready;
const sub = await registration.pushManager.subscribe({
  userVisibleOnly: true,
  applicationServerKey: '<VAPID_PUBLIC_KEY>',
});
// Save `sub` to your backend as the user's push subscription
```

---

## Step 4 — Store & Refresh Instagram Tokens

The confirmation check requires a long-lived Instagram access token per user with these permissions:
- `instagram_basic`
- `pages_read_engagement` (Business accounts)

Long-lived tokens expire after **60 days**. Refresh them proactively:

```
GET https://graph.instagram.com/refresh_access_token
  ?grant_type=ig_refresh_token
  &access_token=<existing_long_lived_token>
```

> ⚠️ Run this refresh job every **50 days**. Store the new token and its expiry date in your DB.

---

## Step 5 — Phase 1: Music Reminder (Scheduler)

When a post with `hasMusic=true` is due, send this to the Worker instead of auto-publishing:

```json
{
  "type": "music_post_reminder",
  "title": "Time to post",
  "body": "Your scheduled post is ready. Open Instagram to add music and publish.",
  "data": {
    "scheduledPostId": "<id>",
    "userId": "<userId>",
    "platform": "instagram",
    "caption": "<caption>",
    "scheduledAtIso": "2026-03-20T08:00:00.000Z",
    "subscription": { "<browser push subscription object>" }
  }
}
```

On `200` response from the Worker, update the post:
```sql
UPDATE scheduled_posts SET status = 'NOTIFIED' WHERE id = <id>;
```

On non-2xx, the existing dead-letter retry system handles retries with exponential backoff.

---

## Step 6 — Phase 2: Confirmation Check (Scheduler, T+45 min)

Enqueue a delayed job ~45 minutes after the post is marked `NOTIFIED`. Send this to the Worker:

```json
{
  "type": "post_confirmation_check",
  "title": "Did you publish?",
  "body": "Your scheduled post with music hasn't been published yet.",
  "data": {
    "scheduledPostId": "<id>",
    "igUserId": "<instagram_user_id>",
    "accessToken": "<long_lived_instagram_token>",
    "caption": "<expected caption>",
    "scheduledAtIso": "2026-03-20T08:00:00.000Z",
    "subscription": { "<browser push subscription object>" }
  }
}
```

> ℹ️ `subscription` in Phase 2 is only used if the post is **not found** — it triggers a missed-post reminder push.

---

## Step 7 — Add the Confirm API Endpoint

The Worker calls this after checking Instagram. Add it to your API:

```
POST /api/scheduled-posts/:id/confirm
Authorization: Bearer <PORUS_AUTH_TOKEN>
```

Request body (from Worker):
```json
// Post found:
{ "found": true, "mediaId": "17841234567", "permalink": "https://www.instagram.com/p/..." }

// Post not found:
{ "found": false }
```

Handler logic:
```js
if (body.found) {
  await db.scheduledPost.update({
    status: 'PUBLISHED',
    instagramMediaId: body.mediaId,
    permalink: body.permalink,
  });
} else {
  await db.scheduledPost.update({ status: 'MISSED' });
}
```

---

## Step 8 — Post Status State Machine

| Status | Meaning |
|---|---|
| `SCHEDULED` | Queued, waiting for scheduled time |
| `NOTIFIED` | Music reminder sent to user |
| `PUBLISHED` | ✅ Post confirmed live on Instagram |
| `MISSED` | ⚠️ Post not detected after grace period |
| `FAILED_MAX_RETRIES` | ❌ Notification delivery failed permanently |
| `SKIPPED` | Reminder skipped (non-retriable) |

---

## Step 9 — Verification Checklist

### Setup
- [ ] Worker deployed and URL copied
- [ ] `PORUS_AUTH_TOKEN` matches between Worker secret and API env
- [ ] VAPID keys generated, set in Worker, and public key used in frontend subscription
- [ ] `PUSH_NOTIFY_WORKER_URL` set in API env
- [ ] `PORUS_BACKEND_URL` set in Worker env
- [ ] Instagram long-lived tokens stored per user with correct permissions
- [ ] Token refresh job scheduled (every 50 days)
- [ ] `POST /api/scheduled-posts/:id/confirm` endpoint added and secured
- [ ] `PUBLISHED` and `MISSED` statuses added to post state machine
- [ ] Confirmation job enqueued ~45 min after `NOTIFIED` status

### End-to-end test

Schedule a post with `hasMusic=true` for 2 minutes from now and verify:

1. Post status changes to `NOTIFIED` after scheduler fires
2. Worker logs show `music_post_reminder` receipt
3. Push notification appears on device
4. ~45 min later, Worker calls Instagram Graph API
5. Post status changes to `PUBLISHED` or `MISSED` accordingly

---

## Architecture Status

| Concern | Status |
|---|---|
| Instagram music API limitation | ✅ Worked around via user notification |
| Notification delivery reliability | ✅ Dead-letter + exponential backoff |
| Worker security | ✅ Bearer token auth on all requests |
| Scalability | ✅ CF Worker free tier (100k req/day) |
| Post confirmation | ✅ Instagram Graph API polling at T+45min |
| Missed post reminder | ✅ Follow-up push if post not detected |
| Token refresh | ⚠️ Must implement 50-day refresh job |

---

## Known Limitations

> ⚠️ **Frequent posters** — The Instagram Graph API returns only the most recent ~12 posts. If a user posts very frequently, an older scheduled post may fall out of the result window before the check runs.

> ⚠️ **Caption edits** — Matching uses the first 60 characters of the caption. If the user edits the caption before posting, the match fails and the post is marked `MISSED` even if it was published. Consider adding a manual **"Mark as Published"** button in the app as a fallback.

> ❌ **Expired tokens** — If an Instagram token is expired when the confirmation check runs, the Worker returns `502`. Proactive token refresh (Step 4) prevents this.

---

## Related Files

- `worker.js` — Cloudflare Worker (music reminder + confirmation check)
- `CLOUDFLARE_NOTIFICATIONS.md` — Original notification architecture doc
- `apps/api/docs/SCHEDULER_MODES.md` — Scheduler configuration
- `instagram-integration-architecture.md` — Instagram API integration overview
