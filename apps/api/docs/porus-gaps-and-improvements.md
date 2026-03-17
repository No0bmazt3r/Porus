# Porus Backend — Gaps & Improvements

This document addresses the three most actionable architectural gaps identified in the backend review, with clean, SOLID-compliant code examples for each.

---

## Gap 1 — Token Refresh Job (60-Day User Tokens)

### The Problem

Meta's long-lived user tokens expire after 60 days. If no refresh is triggered before expiry, the connection silently becomes invalid and the user loses access with no warning.

### SOLID Fix

Introduce a dedicated `TokenRefreshService` that is responsible for **one thing only** — finding and refreshing tokens nearing expiry. It depends on abstractions (`IInstagramClient`, `IInstagramRepository`), not concrete implementations.

```typescript
// interfaces/instagram.interfaces.ts

export interface IInstagramClient {
  refreshLongLivedToken(token: string): Promise<{ accessToken: string; expiresIn: number }>;
}

export interface IInstagramRepository {
  findTokensExpiringSoon(withinDays: number): Promise<InstagramConnection[]>;
  updateToken(id: string, token: string, expiresAt: Date): Promise<void>;
  updateStatus(id: string, status: ConnectionStatus): Promise<void>;
}
```

```typescript
// services/token-refresh.service.ts

import { IInstagramClient } from '../interfaces/instagram.interfaces';
import { IInstagramRepository } from '../interfaces/instagram.interfaces';

export class TokenRefreshService {
  private readonly REFRESH_THRESHOLD_DAYS = 10;

  constructor(
    private readonly client: IInstagramClient,
    private readonly repository: IInstagramRepository,
  ) {}

  async refreshExpiringTokens(): Promise<void> {
    const connections = await this.repository.findTokensExpiringSoon(
      this.REFRESH_THRESHOLD_DAYS,
    );

    await Promise.allSettled(
      connections.map((connection) => this.refreshOne(connection)),
    );
  }

  private async refreshOne(connection: InstagramConnection): Promise<void> {
    try {
      const { accessToken, expiresIn } = await this.client.refreshLongLivedToken(
        connection.encryptedToken,
      );

      const newExpiresAt = new Date(Date.now() + expiresIn * 1000);

      await this.repository.updateToken(connection.id, accessToken, newExpiresAt);
    } catch (error) {
      await this.repository.updateStatus(connection.id, ConnectionStatus.REFRESH_FAILED);
      // Forward to your logger/alerting here — do not swallow silently
    }
  }
}
```

```typescript
// jobs/token-refresh.job.ts
// Wire this into a cron scheduler (e.g. node-cron or BullMQ)

import cron from 'node-cron';
import { TokenRefreshService } from '../services/token-refresh.service';

export function scheduleTokenRefreshJob(service: TokenRefreshService): void {
  // Runs every day at 03:00 UTC
  cron.schedule('0 3 * * *', async () => {
    await service.refreshExpiringTokens();
  });
}
```

**Why this is solid:**
- `TokenRefreshService` has a single responsibility — refreshing tokens.
- It depends on interfaces, not Prisma or Axios directly (Dependency Inversion).
- `refreshOne` is private and isolated, so the logic is easy to unit test.
- `Promise.allSettled` ensures one failed refresh doesn't block others.

---

## Gap 2 — Media Processing Poller with Retry Strategy

### The Problem

After creating an Instagram media container, the API must poll for processing completion — especially for videos and Reels. Without a documented retry strategy, you risk either hammering Meta's API or timing out too early.

### SOLID Fix

Extract polling into a reusable `MediaPollingService` with configurable backoff. The retry logic is separate from the publishing logic.

```typescript
// config/polling.config.ts

export const POLLING_CONFIG = {
  maxAttempts: 15,
  initialDelayMs: 2_000,
  backoffMultiplier: 1.5,
  maxDelayMs: 30_000,
} as const;
```

```typescript
// services/media-polling.service.ts

import { POLLING_CONFIG } from '../config/polling.config';
import { IInstagramClient } from '../interfaces/instagram.interfaces';

export type ContainerStatus = 'FINISHED' | 'IN_PROGRESS' | 'EXPIRED' | 'ERROR';

export class MediaPollingService {
  constructor(private readonly client: IInstagramClient) {}

  async waitForContainer(containerId: string): Promise<void> {
    let delayMs = POLLING_CONFIG.initialDelayMs;

    for (let attempt = 1; attempt <= POLLING_CONFIG.maxAttempts; attempt++) {
      const status = await this.client.getContainerStatus(containerId);

      if (status === 'FINISHED') return;

      if (status === 'ERROR' || status === 'EXPIRED') {
        throw new Error(`Container ${containerId} failed with status: ${status}`);
      }

      if (attempt === POLLING_CONFIG.maxAttempts) {
        throw new Error(`Container ${containerId} timed out after ${attempt} attempts`);
      }

      await this.sleep(delayMs);
      delayMs = Math.min(delayMs * POLLING_CONFIG.backoffMultiplier, POLLING_CONFIG.maxDelayMs);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
```

```typescript
// services/instagram-publish.service.ts
// Publishing service composes the poller — it doesn't own the retry logic

export class InstagramPublishService {
  constructor(
    private readonly client: IInstagramClient,
    private readonly poller: MediaPollingService,
    private readonly repository: IInstagramRepository,
  ) {}

  async publishImage(userId: string, caption: string, imageUrl: string): Promise<string> {
    const { containerId } = await this.client.createImageContainer(imageUrl, caption);

    await this.poller.waitForContainer(containerId);

    const { mediaId } = await this.client.publishContainer(containerId);

    await this.repository.savePost({ userId, mediaId, caption, status: 'POSTED' });

    return mediaId;
  }
}
```

**Why this is solid:**
- `MediaPollingService` has one job — waiting for a container to finish.
- Retry config lives in `polling.config.ts`, not hardcoded in the service.
- `InstagramPublishService` is Open/Closed — swap the poller implementation without touching publishing logic.
- Exponential backoff prevents rate-limit abuse while still being responsive.

---

## Gap 3 — Rate Limiting on Auth Endpoints

### The Problem

Auth endpoints (`/auth-url`, `/callback`) are the most abuse-prone routes in the API. Without rate limiting, they're vulnerable to enumeration attacks and OAuth callback flooding.

### SOLID Fix

Apply rate limiting as Express middleware so it's composable and doesn't pollute controller logic. Use per-route limits — auth routes get stricter limits than general API routes.

```typescript
// middleware/rate-limit.middleware.ts

import rateLimit, { RateLimitRequestHandler } from 'express-rate-limit';

const createLimiter = (
  windowMinutes: number,
  maxRequests: number,
  message: string,
): RateLimitRequestHandler =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message },
  });

export const authRateLimiter = createLimiter(
  15,
  20,
  'Too many auth requests. Please try again later.',
);

export const generalRateLimiter = createLimiter(
  1,
  60,
  'Too many requests. Please slow down.',
);
```

```typescript
// modules/instagram/instagram.controller.ts

import { Router } from 'express';
import { authRateLimiter } from '../../middleware/rate-limit.middleware';
import { InstagramService } from './instagram.service';

export function createInstagramRouter(service: InstagramService): Router {
  const router = Router();

  router.get('/auth-url', authRateLimiter, (req, res) => service.getAuthUrl(req, res));
  router.get('/callback', authRateLimiter, (req, res) => service.handleCallback(req, res));

  router.post('/post-image',    (req, res) => service.postImage(req, res));
  router.post('/post-video',    (req, res) => service.postVideo(req, res));
  router.post('/post-carousel', (req, res) => service.postCarousel(req, res));

  return router;
}
```

**Why this is solid:**
- Rate limiting is a cross-cutting concern — it lives in middleware, not in the service or controller logic.
- `createLimiter` is a factory, so adding new limit tiers is one line, not copy-paste.
- Controllers stay clean and focused on routing only.

---

## Bonus — MinIO for Media Assets (Optional Architecture Improvement)

Rather than accepting raw public image/video URLs from clients and passing them directly to Meta, consider staging uploads through MinIO first:

```
Client → POST /upload → MinIO (internal) → Pre-signed URL → Instagram Graph API
```

**Benefits:**
- You control the media lifecycle (delete after publish, retain for history).
- Prevents clients from passing arbitrary external URLs to the publisher.
- Enables pre-validation (file size, format) before hitting Meta's API.

The `InstagramInsightSnapshot` JSON payloads are better kept in **Postgres as `jsonb`** rather than moved to MinIO — object storage isn't queryable, and you'd lose the ability to aggregate or filter insights at the DB level.

---

## Summary

| Gap | Fix | Key Principle |
|---|---|---|
| Token expiry | `TokenRefreshService` + daily cron | Single Responsibility |
| Media polling | `MediaPollingService` with exponential backoff | Open/Closed, separation of concerns |
| Rate limiting | Per-route Express middleware factory | Dependency Inversion, DRY |
| Media storage | MinIO staging layer (optional) | Defence in depth |
