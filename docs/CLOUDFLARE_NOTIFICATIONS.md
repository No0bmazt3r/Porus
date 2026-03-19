# Cloudflare Worker Notification Setup

This guide walks you through setting up a Cloudflare Worker to handle push notifications for the music post "notify me" workflow.

## Overview

When a user schedules a post with `hasMusic=true`, Porus sends a reminder notification at the scheduled time. Your Railway backend connects to a **Cloudflare Worker endpoint** that:

1. Receives the notification payload from your scheduler
2. Routes it to your preferred notification provider (FCM, OneSignal, custom service, etc.)
3. Handles retries if delivery fails

This setup is free on Cloudflare's free tier (100k requests/day).

Important: Firebase is optional. Cloudflare Worker is the required gateway in this architecture.

---

## Canonical Terms and States

Use these names consistently across backend, worker, and docs:

- `hasMusic`: flag on scheduled posts that controls manual-notify mode.
- `NOTIFIED`: scheduler status after reminder is successfully dispatched.
- `music_post_reminder`: notification event type sent to Worker.
- `NotificationDeadLetterStatus` values:
  - `PENDING_RETRY`
  - `DELIVERED`
  - `FAILED_MAX_RETRIES`
  - `SKIPPED`

---

## Step 1: Create a Cloudflare Account

1. Go to [cloudflare.com](https://www.cloudflare.com)
2. Sign up for a free account
3. Verify your email

---

## Step 2: Create a Workers Project

1. In Cloudflare dashboard, click **Workers & Pages** (left sidebar)
2. Click **Create application** → **Create a Worker**
3. Name it `porus-notifications` (or your preference)
4. Click **Deploy**

You now have a fresh Worker at: `https://porus-notifications.<your-account>.workers.dev`

---

## Step 3: Write the Worker Code

In the Cloudflare Workers editor:

1. Click **Edit code**
2. Replace the default code with this:

```typescript
interface NotificationPayload {
  scheduledPostId: string
  userId: string
  platform: string
  caption: string
  scheduledAtIso: string
}

interface IncomingRequest {
  type: string
  title: string
  body: string
  data: NotificationPayload
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Only allow POST requests
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 })
    }

    // Validate auth token if configured
    const authHeader = request.headers.get('Authorization')
    if (env.PORUS_AUTH_TOKEN) {
      const expectedToken = `Bearer ${env.PORUS_AUTH_TOKEN}`
      if (authHeader !== expectedToken) {
        return new Response('Unauthorized', { status: 401 })
      }
    }

    try {
      const payload = (await request.json()) as IncomingRequest

      // Validate payload structure
      if (!payload.type || !payload.title || !payload.body || !payload.data) {
        return new Response('Invalid payload', { status: 400 })
      }

      // Route based on notification type
      if (payload.type === 'music_post_reminder') {
        return await handleMusicPostReminder(payload, env)
      }

      return new Response('Unknown notification type', { status: 400 })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      console.error('Notification processing failed:', message)
      return new Response(`Error: ${message}`, { status: 500 })
    }
  },
}

async function handleMusicPostReminder(
  payload: IncomingRequest,
  env: Env
): Promise<Response> {
  const { data } = payload

  // Optional provider: Firebase Cloud Messaging (FCM)
  if (env.FCM_API_KEY) {
    return await sendViaFCM(data, env)
  }

  // Optional provider: OneSignal
  if (env.ONESIGNAL_API_KEY) {
    return await sendViaOneSignal(data, env)
  }

  // No notification provider configured
  console.warn('No notification provider configured; notification dropped')
  return new Response(
    JSON.stringify({ success: false, reason: 'No provider configured' }),
    { status: 503, headers: { 'Content-Type': 'application/json' } }
  )
}

async function sendViaFCM(data: NotificationPayload, env: Env): Promise<Response> {
  const topic = `user-${data.userId}` // Or use device tokens from your DB

  const fcmPayload = {
    topic,
    notification: {
      title: 'Time to post!',
      body: 'Your scheduled post is ready. Open Instagram to add music and publish.',
      click_action: 'FLUTTER_NOTIFICATION_CLICK', // or your custom action
    },
    data: {
      scheduledPostId: data.scheduledPostId,
      platform: data.platform,
      caption: data.caption,
      scheduledAtIso: data.scheduledAtIso,
    },
  }

  try {
    const response = await fetch('https://fcm.googleapis.com/v1/projects/YOUR_PROJECT_ID/messages:send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.FCM_API_KEY}`,
      },
      body: JSON.stringify({
        message: fcmPayload,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`FCM error: ${response.status} - ${error}`)
    }

    const result = await response.json()
    console.log('FCM notification sent:', result)

    return new Response(JSON.stringify({ success: true, provider: 'fcm' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('FCM send failed:', message)
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

async function sendViaOneSignal(data: NotificationPayload, env: Env): Promise<Response> {
  const payload = {
    include_external_user_ids: [data.userId],
    headings: { en: 'Time to post!' },
    contents: { en: 'Your scheduled post is ready. Open Instagram to add music and publish.' },
    data: {
      scheduledPostId: data.scheduledPostId,
      platform: data.platform,
      caption: data.caption,
      scheduledAtIso: data.scheduledAtIso,
    },
  }

  try {
    const response = await fetch('https://onesignal.com/api/v1/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Authorization: `Basic ${env.ONESIGNAL_API_KEY}`,
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`OneSignal error: ${response.status} - ${error}`)
    }

    const result = await response.json()
    console.log('OneSignal notification sent:', result)

    return new Response(JSON.stringify({ success: true, provider: 'onesignal' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('OneSignal send failed:', message)
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

interface Env {
  PORUS_AUTH_TOKEN?: string
  FCM_API_KEY?: string
  ONESIGNAL_API_KEY?: string
}
```

---

## Step 4: Add Environment Variables

1. In Cloudflare Workers editor, click **Settings** → **Environment variables**
2. Add provider credentials only for the downstream provider you choose:

### Option A (Optional): Firebase Cloud Messaging (FCM)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project (or use existing)
3. Enable Cloud Messaging
4. Go to **Project Settings** → **Service Accounts**
5. Click **Generate a new private key**
6. Copy the JSON, then extract just the access token or use OAuth2

For simplicity, use a **service account access token**:

```env
FCM_API_KEY=<your-fcm-access-token>
```

**Note:** FCM tokens expire; you'll need to refresh them periodically in a backend job.

### Option B (Optional): OneSignal

1. Create a OneSignal account at [onesignal.com](https://onesignal.com)
2. Go to **Settings** → **Keys & IDs**
3. Copy the **REST API Key**

```env
ONESIGNAL_API_KEY=<your-rest-api-key>
```

### Auth Token (Optional but Recommended)

Add an auth token so only your backend can call this Worker:

```env
PORUS_AUTH_TOKEN=<generate-a-random-32-char-token>
```

Generate one:
```bash
openssl rand -hex 16  # outputs 32 hex chars
```

---

## Step 5: Configure Porus Backend

In your `.env` file:

```env
PUSH_NOTIFY_WORKER_URL=https://porus-notifications.<your-account>.workers.dev
PUSH_NOTIFY_AUTH_TOKEN=<same-token-from-step-4>
```

(If you didn't set an auth token in the Worker, leave `PUSH_NOTIFY_AUTH_TOKEN` blank.)

---

## Step 6: Deploy Worker

1. In Cloudflare editor, click **Save and Deploy**
2. Confirm deployment

---

## Step 7: Test the Integration

### Test via curl

```bash
curl -X POST https://porus-notifications.<your-account>.workers.dev \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-auth-token>" \
  -d '{
    "type": "music_post_reminder",
    "title": "Time to post",
    "body": "Your scheduled post is ready. Open Instagram to add music and publish.",
    "data": {
      "scheduledPostId": "test-123",
      "userId": "user-456",
      "platform": "instagram",
      "caption": "Test caption",
      "scheduledAtIso": "2026-03-19T10:00:00Z"
    }
  }'
```

**Expected response:**
```json
{
  "success": true,
  "provider": "fcm"
}
```

### Test via Porus

1. Schedule a post **with music enabled**
2. Wait for the scheduled time
3. Confirm scheduled post status transitions to `NOTIFIED`
4. Check your notification provider logs:
   - **FCM**: Go to Firebase Console → Cloud Messaging → Sent tab
   - **OneSignal**: Go to OneSignal Dashboard → Messages

---

## Troubleshooting

### Worker Returns 401 Unauthorized

- Check that `PUSH_NOTIFY_AUTH_TOKEN` in your `.env` matches `PORUS_AUTH_TOKEN` in the Worker env vars
- Ensure the header is `Authorization: Bearer <token>` (not `Basic`)

### No Notification Arrives

1. Check Cloudflare Worker logs:
   - Click **Workers & Pages** → Your worker → **Logs**
2. Verify provider credentials are correct
3. If using FCM, ensure user has an active FCM device token registered with your backend

### "No notification provider configured"

The Worker env vars for FCM or OneSignal are not set. Add them in Step 4.

If you are not using Firebase, this is expected unless you configure another provider (e.g. OneSignal or your own webhook target).

### Notification retries and dead-letter behavior

The backend reliability layer (not the Worker) handles retries and dead-letter persistence:

- Failed initial sends are persisted with `PENDING_RETRY`.
- Retry job applies exponential backoff.
- Terminal states are `DELIVERED` or `FAILED_MAX_RETRIES`.

### Rate Limit Exceeded

Cloudflare free tier allows 100k requests/day. If you exceed this, upgrade to the paid plan ($5/month) or optimize retry logic.

---

## Architecture Flow

```
Railway Backend (Cron/Worker)
         ↓
    [Scheduler]
         ↓
  [Music post due?]
         ↓ Yes
  [Send notification]
         ↓
  POST to Cloudflare Worker
         ↓
[Worker validates auth]
         ↓
[Route to FCM/OneSignal]
         ↓
[Device receives push]
         ↓
User opens Instagram → adds music → publishes
```

---

## Next Steps

- **Persist notification delivery status**: Store Firestore/OneSignal message IDs in your database for audit trails
- **Handle opt-out**: Let users disable notifications per account
- **Localization**: Send notifications in user's preferred language
- **Custom actions**: Deep-link directly to Instagram draft (if possible) instead of generic "open app"

---

## References

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Firebase Cloud Messaging](https://firebase.google.com/docs/cloud-messaging)
- [OneSignal API Docs](https://documentation.onesignal.com/reference)
