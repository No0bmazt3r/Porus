# Instagram Integration Architecture: Comprehensive Technical Blueprint

This document provides an exhaustive, low-level technical breakdown of the Instagram integration. It is designed to be ingested by a chatbot or engineering team to plan a **Centralized Integration System** that can easily accommodate other platforms (LinkedIn, TikTok, Twitter, etc.).

---

## 1. Authentication & OAuth Architecture

The system uses **OAuth 2.0 via Facebook Login**, essential for Instagram Business/Creator accounts.

### A. The Three-Token Hierarchy
1.  **Short-Lived User Token:** Exchanged for the auth code (valid ~1-2 hours).
2.  **Long-Lived User Token:** Exchanged for the short-lived token (valid 60 days).
3.  **Page Access Token:** Retrieved for each Facebook Page linked to an IG account. **Crucial:** Page tokens do not expire and are used for all automated posting.

### B. Core Services
-   **`InstagramAuthService`**: Generates the Meta OAuth URL.
-   **`InstagramOauthCallbackService`**: Orchestrates the multi-step token exchange.
-   **`InstagramOauthPageProcessorService`**: Bridges FB and IG. It finds the linked `instagram_business_account` on a page and upserts the connection.
-   **`InstagramTokenRefreshService`**: A background job that rotates the 60-day user tokens to prevent connection loss.

---

## 2. Publishing Engine: The "3-Step" Strategy

Instagram uses a **Pull-based Media Container** system, which differs from platforms that allow direct binary uploads.

### Step 1: Create Container (`POST /media`)
-   **Service**: `InstagramImagePostService`, `InstagramVideoPostService`, `InstagramCarouselPostService`.
-   **Logic**: Sends a public URL (S3/Minio) of the media to Meta.
-   **Code**: `client.createMediaContainer(igUserId, { image_url, caption })`.

### Step 2: Poll for Readiness
-   **Service**: `InstagramMediaPollingService`.
-   **Strategy**: Exponential backoff.
-   **Detail**: Meta processes the media (transcoding video, resizing images). You **must** wait for a `status_code: 'FINISHED'` before publishing.

### Step 3: Publish (`POST /media_publish`)
-   **Service**: `InstagramPostPublishingService`.
-   **Logic**: Sends the `container_id` (creation ID) to finalize the post.

---

## 3. Analytics & Insights: The "Snapshot" Pattern

Rather than just displaying live data, the system persists data points for historical tracking.

### A. Execution Flow
1.  **Metric Selection**: `getMetricsByMediaType(type)` determines which strings to send to Meta (e.g., `impressions,reach,engagement`).
2.  **Dual Fetching**: 
    -   `client.getPostInsights`: Fetches complex metrics (reach, impressions).
    -   `client.getMediaDetails`: Fetches basic counts (likes, comments).
3.  **Normalization**: The `InstagramPostInsightsService` maps raw Meta JSON into a clean `payload`.

### B. Data Persistence (`InstagramInsightSnapshot`)
-   Every time an insight is fetched, a "Snapshot" is saved in the DB.
-   **Fields**: `connectionId`, `mediaId` (optional), `scope` (post/account), and `payload` (JSON).

---

## 4. Component Responsibility Map (Class-Level)

| Component | Responsibility | Centralization Hook |
| :--- | :--- | :--- |
| `InstagramClient` | Raw API calls (Auth, Media, Account). | Interface: `IBaseApiClient` |
| `InstagramRepository` | SQL/Prisma operations. | Interface: `IIntegrationRepository` |
| `InstagramMediaPollingService` | Async status checking. | Generic: `AsyncStatusPoller` |
| `resolveAccessContext` | Token decryption & account selection. | Shared Utility: `AuthContextResolver` |
| `InstagramInsightsService` | Orchestrates 3 sub-services for analytics. | Interface: `IAnalyticsStrategy` |
| `ScheduledPostProcessor` | Branching flow: auto-publish vs manual-notify path. | Interface injection: `INotificationService` |
| `ReliableNotificationService` | Delivery reliability (retry + dead-letter orchestration). | Interface: `INotificationService` wrapper |
| `CloudflareWorkerNotificationAdapter` | Sends webhook payloads to Cloudflare Worker endpoint. | Adapter pattern |
| `NotificationRepository` | Persists dead-letter state and retry metadata. | Interface: `INotificationRepository` |

---

## 5. Sequence Diagram: Data Flow

### A. Posting Sequence
`Trigger` -> `resolveAccessContext` -> `POST /media` -> `Polling Loop` -> `POST /media_publish` -> `Save Post Record`.

### B. Analytics Sequence
`Trigger` -> `resolveAccessContext` -> `GET /insights` -> `Normalize Data` -> `Create Insight Snapshot` -> `Return to UI`.

### C. Music Notification Sequence (Manual Publish Path)
`Trigger` -> `ScheduledPostProcessor` -> `hasMusic === true` -> `ReliableNotificationService` -> `CloudflareWorkerNotificationAdapter` -> `POST Cloudflare Worker` -> `mark status NOTIFIED`.

### D. Notification Retry Sequence
`Cron` -> `ReliableNotificationService.processPendingRetries()` -> `find pending dead letters` -> `attempt delivery` -> (`DELIVERED` or `PENDING_RETRY` with exponential backoff or `FAILED_MAX_RETRIES`).

---

## 6. Music Posts & Manual Publish Strategy

Instagram API does not support adding licensed music automatically during publish. The architecture supports this using a deliberate split:

1. **No music (`hasMusic=false`)**
     - Standard automated publish flow.
     - Uses publishing strategies (container/poll/publish).
2. **Music requested (`hasMusic=true`)**
     - Skip auto-publish.
     - Trigger reminder notification at scheduled time.
     - Mark record as `NOTIFIED` and hand off final post action to user in Instagram app.

### A. Data Model Implications
- `ScheduledPost.hasMusic` controls publish path.
- `ScheduledPost.status` includes `NOTIFIED`.
- `ScheduledPost.notifiedAt` tracks reminder dispatch time.

### B. UI/UX Implications
- Scheduler UI exposes an **Add music** toggle.
- If enabled, user sees a warning that publish is manual (notify-me mode).

---

## 7. Cloudflare Worker Notification Architecture

Cloudflare Worker is used as a provider-neutral notification gateway.

### A. Why Worker-First
- Keeps backend independent from specific push vendors.
- Allows free-tier operation for low/medium volume.
- Enables routing logic and auth checks at edge.

### B. Backend Contract
Scheduler sends JSON payload:

```json
{
    "type": "music_post_reminder",
    "title": "Time to post",
    "body": "Your scheduled post is ready. Open Instagram to add music and publish.",
    "data": {
        "scheduledPostId": "...",
        "userId": "...",
        "platform": "instagram",
        "caption": "...",
        "scheduledAtIso": "..."
    }
}
```

Worker then routes to your chosen downstream provider (FCM, OneSignal, custom service, etc.).

### C. Security Model
- Optional bearer token from backend (`PUSH_NOTIFY_AUTH_TOKEN`).
- Worker validates token before forwarding.

---

## 8. Reliability Layer: Retry + Dead Letter

Notification delivery is treated as eventually consistent and non-blocking for scheduler throughput.

### A. Immediate Attempt
- First attempt is made when schedule becomes due.
- Failures are captured, not dropped.

### B. Dead-Letter Persistence
`NotificationDeadLetter` tracks:
- payload
- attemptCount
- maxRetries
- nextRetryAt
- lastError
- terminal status (`DELIVERED` / `FAILED_MAX_RETRIES`)

### C. Retry Policy
- Exponential backoff between retries.
- Separate retry cron loop processes pending entries.
- Hard cap prevents infinite retry loops.

This isolates notification reliability concerns from posting concerns and aligns with SRP/DIP.

---

## 9. Recommendations for Centralization

To avoid "re-writing from scratch" for new integrations:

1.  **The "Common Connection" Model**: Create a table that stores `provider` (slug) and `credentials` (encrypted JSON). This replaces `InstagramConnection`.
2.  **The Publishing Interface**: Define a `PublishingStrategy` with methods like `upload()`, `checkStatus()`, and `finalize()`. For Twitter (1-step), `checkStatus` returns `FINISHED` immediately.
3.  **The Analytics Interface**: Define a `FetchInsights()` method that returns a normalized `UniversalMetrics` object.
4.  **Notification Gateway Interface**: Keep `INotificationService` provider-agnostic and route provider-specific logic behind adapters.
5.  **Shared Security**: Reuse the `token-cipher.ts` for all platforms to ensure consistent encryption.
