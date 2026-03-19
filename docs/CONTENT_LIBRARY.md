# Technical Documentation: Content Library & Media Management

This document outlines the architecture, intended functionality, and technical specifications for the Porus Content Library, covering both frontend and backend implementation.

---

## 1. Feature Overview

The Content Library serves as a centralized hub for managing all media assets (images, videos, reels) used across the platform. It allows users to upload, organize, and prepare content for scheduling via the Content Planner.

---

## 2. Media Handling & Determination

### Media Types
Porus supports two primary media categories:
- **`image`**: JPG, PNG, GIF, WEBP.
- **`video`**: MP4, MOV (typically reserved for Pro/Enterprise plans).

### Type Determination
The system determines the media type based on the file's **MIME type** during upload:
- `image/*` → mapped to `InstagramMediaType.IMAGE` (or equivalent for other platforms).
- `video/*` → mapped to `InstagramMediaType.VIDEO` or `REELS`.

### Processing Flow
1. **Upload:** Files are sent from the frontend `UploadZone`.
2. **Staging:** Media is stored in a publicly accessible storage bucket (e.g., S3/MinIO) to provide the public URL required by APIs like Instagram Graph API.
3. **Metadata Extraction:** The backend extracts file size, dimensions, and duration (for videos) to ensure they meet platform-specific requirements.

---

## 3. Statuses & Scheduling

The lifecycle of a library item is tracked via the `status` field:

| Status | Description |
|---|---|
| **Draft** | Initial state after upload. No platform or caption assigned yet. |
| **Scheduled** | The item has been assigned to a date/time in the Content Planner and is queued for publishing. |
| **Posted** | Successfully published to at least one linked social platform. |
| **Failed** | A publishing attempt was made but failed (e.g., token expired, API error). |

---

## 4. Storage & Plan Limits

Storage is managed based on the user's subscription tier. Limits are enforced at the API level during the upload process.

| Plan | Storage Limit | Features |
|---|---|---|
| **Free** | 500 MB | Images only (JPG, PNG), 3 social accounts. |
| **Pro** | 10 GB | Video support (MP4), 10 social accounts. |
| **Enterprise** | Unlimited | Unlimited storage and accounts, priority support. |

### Storage Calculation
- **Used Storage:** Sum of all `size` fields for media owned by the team/user.
- **Enforcement:** If `CurrentSize + NewFileSize > PlanLimit`, the upload is rejected with a `403 Forbidden` (Quota Exceeded) error.

---

## 5. Platform Integration Checks

The Content Library dynamically filters available publishing options based on the user's active connections.

### Connection Logic
The `IntegrationService` on the backend checks which providers are linked:
- **Instagram:** Verified via `InstagramConnection` table.
- **Other Platforms:** Verified via the `IntegrationRepository`.

### Frontend Behavior
- Only **connected** platforms are shown as options in the "Publish to" selector.
- If no platforms are connected, the user is prompted to visit the "Integrations" page before they can schedule content.

---

## 6. Technical Architecture

### Frontend (React/TypeScript)
- **`UploadZone`**: Handles drag-and-drop and file selection.
- **`useContentLibrary` Hook**: Manages local state for filtering (by status/platform) and selection.
- **`StorageIndicator`**: Displays visual progress of storage usage based on plan limits.

### Backend (Node.js/Express/Prisma)
- **`MediaAsset` & `LibraryItem` Models**: The core of the content library. `MediaAsset` tracks raw files in storage, while `LibraryItem` holds the platform-agnostic content (caption, hashtags).
- **Media URLs**: Stored as a JSON array in the database to support Carousels (multiple images/videos) and multi-platform publishing.
- **Public Hosting**: All media must be hosted on public HTTPS URLs (e.g., `https://assets.porus.ai/...`) because social media APIs fetch content from your servers rather than accepting binary uploads directly.

---

## 7. Intended Workflow (User Journey)

1.  **Upload:** User drops a high-res image into the **Content Library**.
2.  **Organize:** User adds a caption and tags it for "Instagram" and "LinkedIn".
3.  **Plan:** User drags the item from the Library into the **Content Planner** calendar for Friday at 10:00 AM.
4.  **Auto-Post:** At the scheduled time, the backend worker retrieves the media URL and caption, then executes the publishing flow via the respective platform APIs.
