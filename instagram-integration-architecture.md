# Instagram Integration Architecture

Technical blueprint for Instagram authentication, publishing, analytics, and music reminder delivery.

## 1. Authentication and Token Model

Instagram integration uses OAuth through Facebook Login.

Token hierarchy:

1. short-lived user token
2. long-lived user token
3. page access token for the page linked to instagram_business_account

Core services:

- InstagramAuthService: builds OAuth URL
- InstagramOauthCallbackService: handles code exchange and account linking
- InstagramOauthPageProcessorService: maps Facebook page to Instagram account
- InstagramTokenRefreshService: refreshes long-lived user tokens

## 2. Publishing Pipeline

Publishing uses container-based flow:

1. create media container
2. poll container status until FINISHED
3. publish container via media_publish

Services are split by responsibility:

- InstagramImagePostService
- InstagramVideoPostService
- InstagramCarouselPostService
- InstagramMediaPollingService
- InstagramPostPublishingService

## 3. Scheduling Modes

### Mode A: Auto Publish (hasMusic=false)

- ScheduledPostProcessor executes normal publish strategy.
- On success, post status transitions to posted state.

### Mode B: Manual Music Flow (hasMusic=true)

- Scheduler skips auto-publish.
- Sends music_post_reminder to notification service.
- On success, schedule status is set to NOTIFIED and notifiedAt is recorded.
- User completes publish in Instagram app after adding music.

## 4. Notification Gateway Design

Notification path is abstracted behind INotificationService.

Default adapter:
- CloudflareWorkerNotificationAdapter

Reliability wrapper:
- ReliableNotificationService

Persistence:
- NotificationRepository (dead-letter storage)

Payload includes:
- scheduledPostId
- userId
- platform
- caption
- scheduledAtIso

## 5. Retry and Dead-Letter Behavior

If notification delivery fails:

1. payload is stored in NotificationDeadLetter
2. retry job processes entries where nextRetryAt <= now
3. backoff increases between attempts
4. status transitions to one of:
- PENDING_RETRY
- DELIVERED
- FAILED_MAX_RETRIES
- SKIPPED

This keeps notification reliability isolated from publishing logic.

## 6. Analytics Pattern

Insights use snapshot persistence for historical trend analysis:

- normalize provider response
- persist snapshot payload
- return normalized response to API consumers

The same pattern can be reused for additional providers later.

## 7. Extensibility Direction

To scale beyond Instagram:

- keep provider-specific API clients isolated
- keep scheduler platform-agnostic through strategy interfaces
- keep notification transport provider-agnostic via adapters
- keep credential encryption and token utilities shared

## 8. Source of Truth Docs

- docs/CLOUDFLARE_NOTIFICATIONS.md
- apps/api/docs/INSTAGRAM_INTEGRATION.md
- apps/api/docs/SCHEDULER_MODES.md
