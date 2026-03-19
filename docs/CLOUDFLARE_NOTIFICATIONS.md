# Cloudflare Worker Notifications

This guide documents the production notification path used for music-enabled scheduled posts.

## Purpose

When a scheduled post has hasMusic=true, Porus does not auto-publish to Instagram.
Instead, the backend sends a music_post_reminder event to a Cloudflare Worker.
The Worker forwards the event to your push provider (FCM, OneSignal, or custom).

## Why Cloudflare Worker

- Free tier is sufficient for low to medium traffic (up to 100k requests/day)
- Keeps provider-specific push logic outside the API service
- Adds a stable gateway for auth checks, routing, and observability

## Canonical Event Model

Event type:
- music_post_reminder

Payload shape:

~~~json
{
  "type": "music_post_reminder",
  "title": "Time to post",
  "body": "Your scheduled post is ready. Open Instagram to add music and publish.",
  "data": {
    "scheduledPostId": "...",
    "userId": "...",
    "platform": "instagram",
    "caption": "...",
    "scheduledAtIso": "2026-03-20T08:00:00.000Z"
  }
}
~~~

## API Environment Variables

Set in apps/api environment:

~~~env
PUSH_NOTIFY_WORKER_URL=https://<worker-name>.<account>.workers.dev
PUSH_NOTIFY_AUTH_TOKEN=<shared-secret-token>
~~~

- PUSH_NOTIFY_AUTH_TOKEN is optional in code, but recommended in production.
- If token is set in API, Worker should validate Authorization header.

## Worker Authentication

Expected header from API:

~~~text
Authorization: Bearer <PUSH_NOTIFY_AUTH_TOKEN>
~~~

Worker should compare this against its own secret (for example PORUS_AUTH_TOKEN).

## Minimal Worker Contract

1. Accept POST requests.
2. Validate auth token when configured.
3. Validate payload structure.
4. Route music_post_reminder to configured provider.
5. Return non-2xx status on delivery failure.

Returning non-2xx is required so backend dead-letter retry logic can trigger.

## Backend Reliability Layer

The scheduler notification path uses dead-letter and retries:

- First attempt is immediate.
- Failed attempts are stored in NotificationDeadLetter.
- Retry loop processes PENDING_RETRY entries with exponential backoff.
- Terminal outcomes:
  - DELIVERED
  - FAILED_MAX_RETRIES

Additional status value used for non-retriable skips:
- SKIPPED

## Verification Checklist

1. Deploy Worker and copy Worker URL.
2. Set PUSH_NOTIFY_WORKER_URL and PUSH_NOTIFY_AUTH_TOKEN in API env.
3. Set Worker secret token to the same value.
4. Schedule a post with hasMusic enabled.
5. Confirm:
- scheduled post transitions to NOTIFIED after successful reminder
- Worker logs show music_post_reminder receipt
- provider receives notification payload

## Related Docs

- ../instagram-integration-architecture.md
- ../apps/api/docs/SCHEDULER_MODES.md
