# Technical Documentation: Porus Backend Architecture

This document provides a comprehensive overview of the backend architecture for Porus, focusing on the core technologies, database schema, and the Instagram integration.

---

## 1. System Overview

The Porus backend is a **Node.js** application built with **Express** and **TypeScript**, using **Prisma** as the ORM and **PostgreSQL** as the primary database. It follows a modular architecture where each feature (e.g., Instagram, Integrations) is encapsulated within its own directory in `apps/api/src/modules`.

### Key Technologies
- **Runtime:** Node.js (via `tsx` in development)
- **Framework:** Express.js
- **Language:** TypeScript
- **ORM:** Prisma
- **Database:** PostgreSQL
- **Validation:** Zod
- **API Clients:** Axios

---

## 2. Database Architecture (Prisma)

Prisma is used to manage the database schema, provide type-safe database access, and handle migrations.

### Schema Definition
The schema is located at `apps/api/prisma/schema.prisma`. It defines the following core models:

#### `IntegrationProvider`
Stores metadata about available integrations (e.g., Instagram, TikTok, LinkedIn).
- **Purpose:** Used by the frontend to display available platforms and their status.
- **Fields:** `slug`, `name`, `description`, `category`, `iconKey`, `isActive`.

#### `InstagramConnection`
Stores the connection details between a user and their Instagram Business account.
- **Purpose:** Manages OAuth tokens and account metadata.
- **Fields:** `userId`, `igUserId`, `pageId`, `encryptedToken`, `tokenType` (USER or PAGE), `tokenExpiresAt`, `status` (CONNECTED, DISCONNECTED, etc.).
- **Security:** Access tokens are stored encrypted.

#### `InstagramPost`
Tracks posts made to Instagram through the platform.
- **Purpose:** History and scheduling of content.
- **Fields:** `caption`, `mediaUrls` (JSON), `mediaType` (IMAGE, VIDEO, etc.), `status` (DRAFT, SCHEDULED, POSTED, FAILED), `scheduledAt`, `instagramMediaId`.

#### `InstagramInsightSnapshot`
Stores periodic snapshots of Instagram analytics.
- **Purpose:** Historical tracking of impressions, reach, and engagement.
- **Fields:** `scope` (post or account), `payload` (JSON), `fetchedAt`.

#### `MediaAsset`
Stores metadata about raw files uploaded to object storage (MinIO/S3).
- **Purpose**: Persistent tracking of assets before they are used in posts.
- **Fields**: `key`, `filename`, `mimeType`, `size`, `status` (UPLOADING, READY, DELETED).

#### `LibraryItem`
Represents a content draft created from a media asset.
- **Purpose**: Centralized content management before scheduling.
- **Fields**: `userId`, `assetId`, `caption`, `hashtags`, `platforms`, `status` (DRAFT, SCHEDULED, POSTED, FAILED).

#### `ScheduledPost`
Represents an instance of a library item scheduled for a specific time/platform.
- **Purpose**: Tracks the execution of scheduled publishing jobs.
- **Fields**: `libraryItemId`, `platform`, `scheduledAt`, `status` (PENDING, PROCESSING, DONE, FAILED), `jobId`.

### Prisma Commands
Run these commands from the **root directory** to manage the database:

| Command | Description |
|---|---|
| `pnpm db:up` | Starts the PostgreSQL database using Docker Compose. |
| `pnpm db:migrate` | Runs Prisma migrations to sync the database schema with `schema.prisma`. |
| `pnpm db:seed` | Populates the database with initial data (e.g., integration providers). |
| `pnpm --filter @porus/api prisma:generate` | Generates the Prisma Client based on the schema. |

---

## 3. Content Pipeline Architecture

The platform follows a three-stage pipeline to transform raw files into social media posts:

### 1. Media Ingestion
Users upload files via **presigned URLs** to MinIO/S3. The backend tracks these assets with `MediaAsset` records.

### 2. Library Management
Assets are promoted to `LibraryItem` drafts where users add captions, hashtags, and target platforms.

### 3. Scheduling & Publishing
Library items are scheduled via the `Planner`, creating `ScheduledPost` records.
- **Scheduler Engine**: Uses **BullMQ** (Redis) or a fallback **PostgreSQL** queue.
- **Worker Process**: Picks up jobs, resolves the `PublishStrategy` for the platform (e.g., `InstagramPublishStrategy`), and executes the publishing logic using domain-specific clients.

---

## 4. Instagram Integration

The Instagram integration is the most complex module in the backend, utilizing the **Instagram Graph API v25.0**.

### Modular Design
The module is located in `apps/api/src/modules/instagram` and follows a service-repository pattern:
- **`instagram.controller.ts`**: Express routes for auth, publishing, and analytics.
- **`instagram.service.ts`**: Orchestrates high-level business logic.
- **`instagram.client.ts`**: Low-level HTTP client for Meta's Graph API.
- **`instagram.repository.ts`**: Data access layer using Prisma.

### Authentication Flow (OAuth 2.0)
1. **Auth URL Generation:** `GET /v1/integrations/instagram/auth-url` returns the Meta OAuth URL.
2. **Callback Handling:** `GET /v1/integrations/instagram/callback` receives the `code` from Meta.
3. **Token Exchange:** 
   - Exchange `code` for a short-lived token.
   - Exchange short-lived token for a **Long-lived User Token** (60 days).
   - Fetch Facebook Pages and retrieve **Page Access Tokens** (never expire) for the linked Instagram Business accounts.
4. **Encryption:** Tokens are encrypted before being saved to the `InstagramConnection` table.

### Content Publishing
Instagram uses a **container-based publishing flow**:
1. **Container Creation:** Create a media container with the image/video URL and caption.
2. **Status Polling:** Wait for Instagram to finish processing the media (especially for videos/reels).
3. **Publishing:** Call the `media_publish` endpoint with the container ID.

**Supported Endpoints:**
- `POST /v1/integrations/instagram/post-image`: Single image post.
- `POST /v1/integrations/instagram/post-video`: Video or Reel post.
- `POST /v1/integrations/instagram/post-carousel`: Up to 10 images/videos in one post.
- `POST /v1/integrations/instagram/schedule-post`: Schedules a post for the future (Meta handles the trigger).

### Analytics & Insights
Analytics are fetched and stored as JSON snapshots:
- **Post-Level:** Impressions, reach, engagement, saves, shares.
- **Account-Level:** Daily reach and profile views.
- **Demographics:** Follower growth and audience breakdown by city, country, age, and gender.

---

## 4. Environment Variables

The backend requires the following variables in `apps/api/.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/porus"
WEB_ORIGIN="http://localhost:5173"
PORT=4000

# Meta / Instagram App Credentials
INSTAGRAM_APP_ID="your_app_id"
INSTAGRAM_APP_SECRET="your_app_secret"
INSTAGRAM_REDIRECT_URI="http://localhost:4000/v1/integrations/instagram/callback"

# Security
TOKEN_ENCRYPTION_KEY="your_32_byte_hex_key"
```

---

## 5. Development Workflow

To start developing on the backend:

1.  **Start Database:** `pnpm db:up`
2.  **Install Dependencies:** `pnpm install`
3.  **Run Migrations:** `pnpm db:migrate`
4.  **Seed Data:** `pnpm db:seed`
5.  **Start API:** `pnpm dev:api` (Runs on port 4000 by default)

The API will be available at `http://localhost:4000`. You can check health at `http://localhost:4000/health`.
