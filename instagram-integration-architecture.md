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

---

## 5. Sequence Diagram: Data Flow

### A. Posting Sequence
`Trigger` -> `resolveAccessContext` -> `POST /media` -> `Polling Loop` -> `POST /media_publish` -> `Save Post Record`.

### B. Analytics Sequence
`Trigger` -> `resolveAccessContext` -> `GET /insights` -> `Normalize Data` -> `Create Insight Snapshot` -> `Return to UI`.

---

## 6. Recommendations for Centralization

To avoid "re-writing from scratch" for new integrations:

1.  **The "Common Connection" Model**: Create a table that stores `provider` (slug) and `credentials` (encrypted JSON). This replaces `InstagramConnection`.
2.  **The Publishing Interface**: Define a `PublishingStrategy` with methods like `upload()`, `checkStatus()`, and `finalize()`. For Twitter (1-step), `checkStatus` returns `FINISHED` immediately.
3.  **The Analytics Interface**: Define a `FetchInsights()` method that returns a normalized `UniversalMetrics` object.
4.  **Shared Security**: Reuse the `token-cipher.ts` for all platforms to ensure consistent encryption.
