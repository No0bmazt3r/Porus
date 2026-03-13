# INTEGRATIONS_UPDATE.md
Technical specification for the finalized 13-platform social media publishing scope.

## 1. Final Social Media Scope (Post + Analytics)
The following 13 platforms are officially supported for programmatic image/video publishing and growth analytics retrieval.

| Platform | Post Image | Post Video | Analytics |
|---|---|---|---|
| **Instagram** | ✅ | ✅ | ✅ |
| **Facebook** | ✅ | ✅ | ✅ |
| **YouTube** | ✅ | ✅ | ✅ |
| **TikTok** | ✅ | ✅ | ✅ |
| **LinkedIn** | ✅ | ✅ | ✅ |
| **X (Twitter)** | ✅ | ✅ | ✅ |
| **Pinterest** | ✅ | ✅ | ✅ |
| **Threads** | ✅ | ✅ | ✅ |
| **Reddit** | ✅ | ✅ | ✅ |
| **Bluesky** | ✅ | ✅ | ✅ |
| **Mastodon** | ✅ | ✅ | ✅ |
| **Snapchat** | ✅ | ✅ | ✅ |
| **Tumblr** | ✅ | ✅ | ✅ |

---

## 2. Platforms Removed (Out of Scope)
The following platforms were removed as they are messaging/community tools and do not support the primary goal of "Content Feed Publishing + Growth Analytics":
*   **WhatsApp** (No public feed/analytics)
*   **Discord** (Messaging/Reactions only)
*   **Slack** (Internal team tool)
*   **Telegram** (No standard growth analytics)

---

## 3. Implementation Standards
*   **Icons:** All 13 platforms use the standardized professional "lined" outline style (Tabler Icons).
*   **Data Model:** All platforms are managed via the centralized `apps.tsx` file to ensure consistency across the Dashboard and Settings pages.
