# Porus — Full Implementation Plan
## Content Library · Media Management · Scheduling · Instagram Publishing

> **Stack:** Node.js · Express · TypeScript · Prisma · PostgreSQL · MinIO · BullMQ · Redis
> **Principles:** SOLID throughout — every layer depends on abstractions, not concretions.

---

## Table of Contents

1. [System Architecture Overview](#1-system-architecture-overview)
2. [Project Structure](#2-project-structure)
3. [Environment Variables](#3-environment-variables)
4. [Docker Compose Setup](#4-docker-compose-setup)
5. [Phase 1 — Database Schema (Prisma)](#5-phase-1--database-schema-prisma)
6. [Phase 2 — MinIO Client & Media Module](#6-phase-2--minio-client--media-module)
7. [Phase 3 — Content Library Module](#7-phase-3--content-library-module)
8. [Phase 4 — Scheduler Module & BullMQ](#8-phase-4--scheduler-module--bullmq)
9. [Phase 5 — Publish Worker](#9-phase-5--publish-worker)
10. [Phase 6 — Planner Calendar API](#10-phase-6--planner-calendar-api)
11. [Phase 7 — Cron Jobs](#11-phase-7--cron-jobs)
12. [Phase 8 — Wiring Everything Together](#12-phase-8--wiring-everything-together)
13. [Build Order & Checklist](#13-build-order--checklist)

---

## 1. System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     Frontend (React / TS)                        │
│  UploadZone · ContentLibrary · CalendarGrid · NewPostDialog      │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP
┌────────────────────────────▼────────────────────────────────────┐
│              Express API  :4000  (Zod · Auth · Rate Limit)       │
├──────────────┬─────────────────┬───────────────┬────────────────┤
│ Media module │ Library module  │Scheduler module│Instagram module│
└──────┬───────┴────────┬────────┴───────┬───────┴───────┬────────┘
       │                │                │               │
  ┌────▼────┐   ┌───────▼──────┐  ┌──────▼──────┐       │
  │  MinIO  │   │  PostgreSQL  │  │   BullMQ    │       │
  │(objects)│   │  (Prisma)    │  │  (Redis)    │       │
  └────┬────┘   └──────────────┘  └──────┬──────┘       │
       │                                 │               │
       │          ┌──────────────────────▼───────────────▼──────┐
       └─────────►│            Publish Worker                    │
                  │  dequeue · presign · container · poll · pub  │
                  └──────────────────────────────────────────────┘
                                         │
                  ┌──────────────────────▼──────────────────────┐
                  │        Instagram Graph API  v25.0            │
                  │   createContainer → pollStatus → publish     │
                  └─────────────────────────────────────────────┘
```

### SOLID Principles Applied

| Principle | How it applies in Porus |
|---|---|
| **S** — Single Responsibility | Each service owns exactly one domain. `MediaService` handles uploads. `SchedulerService` handles queuing. `InstagramPublishService` handles Meta API calls. Never mixed. |
| **O** — Open/Closed | New platforms (TikTok, LinkedIn) extend `IPublishStrategy` without touching existing code. |
| **L** — Liskov Substitution | Any `IPublishStrategy` implementation can replace another without breaking the worker. |
| **I** — Interface Segregation | `IMediaRepository` is separate from `ILibraryRepository`. Services depend only on the interface methods they actually need. |
| **D** — Dependency Inversion | Services receive `IMinioClient`, `IInstagramClient`, `IPublishQueue` via constructor injection — never `new`-ing concretions internally. |

---

## 2. Project Structure

```
apps/api/src/
├── config/
│   ├── env.ts                    # Typed, validated env config (Zod)
│   ├── minio.config.ts
│   ├── redis.config.ts
│   └── polling.config.ts
│
├── interfaces/                   # All abstractions live here (D in SOLID)
│   ├── media.interfaces.ts
│   ├── library.interfaces.ts
│   ├── scheduler.interfaces.ts
│   ├── publish.interfaces.ts     # IPublishStrategy — platform abstraction
│   └── instagram.interfaces.ts
│
├── modules/
│   ├── media/
│   │   ├── media.controller.ts
│   │   ├── media.service.ts
│   │   ├── media.repository.ts
│   │   ├── media.schema.ts       # Zod request schemas
│   │   └── minio.client.ts
│   │
│   ├── library/
│   │   ├── library.controller.ts
│   │   ├── library.service.ts
│   │   ├── library.repository.ts
│   │   └── library.schema.ts
│   │
│   ├── scheduler/
│   │   ├── scheduler.controller.ts
│   │   ├── scheduler.service.ts
│   │   ├── scheduler.repository.ts
│   │   ├── scheduler.schema.ts
│   │   └── publish.queue.ts
│   │
│   ├── instagram/                # Already implemented — wire in only
│   │   ├── instagram.controller.ts
│   │   ├── instagram.service.ts
│   │   ├── instagram.client.ts
│   │   └── instagram.repository.ts
│   │
│   └── planner/
│       ├── planner.controller.ts
│       └── planner.service.ts
│
├── workers/
│   ├── publish.worker.ts         # BullMQ consumer
│   └── strategies/
│       ├── instagram.strategy.ts # IPublishStrategy impl
│       └── (tiktok.strategy.ts)  # Future — no changes to worker needed
│
├── jobs/                         # Cron jobs (node-cron)
│   ├── token-refresh.job.ts
│   ├── status-sync.job.ts
│   └── quota-check.job.ts
│
├── middleware/
│   ├── auth.middleware.ts
│   ├── rate-limit.middleware.ts
│   └── error.middleware.ts
│
└── app.ts                        # Express app factory
```

---

## 3. Environment Variables

Add these to `apps/api/.env`:

```env
# Existing
DATABASE_URL="postgresql://user:password@localhost:5432/porus"
WEB_ORIGIN="http://localhost:5173"
PORT=4000
INSTAGRAM_APP_ID="your_app_id"
INSTAGRAM_APP_SECRET="your_app_secret"
INSTAGRAM_REDIRECT_URI="http://localhost:4000/v1/integrations/instagram/callback"
TOKEN_ENCRYPTION_KEY="your_32_byte_hex_key"

# MinIO
MINIO_ENDPOINT="localhost"
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY="your_minio_access_key"
MINIO_SECRET_KEY="your_minio_secret_key"
MINIO_BUCKET="porus-media"
MINIO_PUBLIC_BASE_URL="https://assets.porus.ai"

# Redis / BullMQ
REDIS_URL="redis://localhost:6379"

# Worker
PUBLISH_PRESIGN_TTL_SECONDS=3600
```

### Typed env config (validates on startup — never access `process.env` directly)

```typescript
// config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  PORT: z.coerce.number().default(4000),
  WEB_ORIGIN: z.string().url(),
  TOKEN_ENCRYPTION_KEY: z.string().length(64),

  INSTAGRAM_APP_ID: z.string().min(1),
  INSTAGRAM_APP_SECRET: z.string().min(1),
  INSTAGRAM_REDIRECT_URI: z.string().url(),

  MINIO_ENDPOINT: z.string().min(1),
  MINIO_PORT: z.coerce.number().default(9000),
  MINIO_USE_SSL: z.coerce.boolean().default(false),
  MINIO_ACCESS_KEY: z.string().min(1),
  MINIO_SECRET_KEY: z.string().min(1),
  MINIO_BUCKET: z.string().min(1),
  MINIO_PUBLIC_BASE_URL: z.string().url(),

  REDIS_URL: z.string().url(),
  PUBLISH_PRESIGN_TTL_SECONDS: z.coerce.number().default(3600),
});

export const env = envSchema.parse(process.env);
export type Env = z.infer<typeof envSchema>;
```

---

## 4. Docker Compose Setup

Add these services to your existing `docker-compose.yml`:

```yaml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: porus
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  minio:
    image: minio/minio:latest
    command: server /data --console-address ":9001"
    ports:
      - "9000:9000"   # API
      - "9001:9001"   # Console UI
    environment:
      MINIO_ROOT_USER: your_minio_access_key
      MINIO_ROOT_PASSWORD: your_minio_secret_key
    volumes:
      - minio_data:/data
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9000/minio/health/live"]
      interval: 10s
      timeout: 5s
      retries: 3

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    command: redis-server --appendonly yes

volumes:
  postgres_data:
  minio_data:
  redis_data:
```

**MinIO bucket bootstrap** — run once after first `db:up`:

```typescript
// scripts/bootstrap-minio.ts
import { Client } from 'minio';
import { env } from '../config/env';

const client = new Client({
  endPoint: env.MINIO_ENDPOINT,
  port: env.MINIO_PORT,
  useSSL: env.MINIO_USE_SSL,
  accessKey: env.MINIO_ACCESS_KEY,
  secretKey: env.MINIO_SECRET_KEY,
});

async function bootstrap() {
  const exists = await client.bucketExists(env.MINIO_BUCKET);
  if (!exists) {
    await client.makeBucket(env.MINIO_BUCKET, 'us-east-1');
    console.log(`Bucket "${env.MINIO_BUCKET}" created.`);
  }
}

bootstrap().catch(console.error);
```

Add to `package.json` scripts: `"minio:bootstrap": "tsx scripts/bootstrap-minio.ts"`

---

## 5. Phase 1 — Database Schema (Prisma)

Full updated `apps/api/prisma/schema.prisma`. Add these models alongside the existing ones:

```prisma
// ─── Existing models kept as-is ───────────────────────────────────────
// IntegrationProvider, InstagramConnection, InstagramPost, InstagramInsightSnapshot

// ─── New: Media Asset ─────────────────────────────────────────────────
model MediaAsset {
  id          String      @id @default(cuid())
  userId      String
  key         String      @unique    // MinIO object key: "users/{userId}/{cuid}.jpg"
  filename    String
  mimeType    String
  size        Int                    // bytes
  width       Int?
  height      Int?
  durationSec Float?                 // videos only
  bucketName  String
  status      MediaStatus @default(UPLOADING)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  libraryItems LibraryItem[]
}

enum MediaStatus {
  UPLOADING
  READY
  DELETED
}

// ─── New: Library Item ────────────────────────────────────────────────
model LibraryItem {
  id          String        @id @default(cuid())
  userId      String
  assetId     String
  asset       MediaAsset    @relation(fields: [assetId], references: [id])
  caption     String?
  hashtags    String[]
  platforms   String[]      // ["instagram", "tiktok"]
  status      LibraryStatus @default(DRAFT)
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  scheduledPosts ScheduledPost[]
}

enum LibraryStatus {
  DRAFT
  SCHEDULED
  POSTED
  FAILED
}

// ─── New: Scheduled Post ──────────────────────────────────────────────
model ScheduledPost {
  id              String         @id @default(cuid())
  userId          String
  libraryItemId   String
  libraryItem     LibraryItem    @relation(fields: [libraryItemId], references: [id])
  platform        String         // "instagram"
  captionOverride String?
  scheduledAt     DateTime       // stored UTC
  status          ScheduleStatus @default(PENDING)
  jobId           String?        // BullMQ job ID — for cancellation
  publishedAt     DateTime?
  errorMessage    String?
  attemptCount    Int            @default(0)
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  instagramPostId String?        @unique
  instagramPost   InstagramPost? @relation(fields: [instagramPostId], references: [id])
}

enum ScheduleStatus {
  PENDING
  PROCESSING
  DONE
  FAILED
  CANCELLED
}
```

**Run migrations:**

```bash
pnpm db:migrate
pnpm --filter @porus/api prisma:generate
```

---

## 6. Phase 2 — MinIO Client & Media Module

### Interfaces (Dependency Inversion)

```typescript
// interfaces/media.interfaces.ts

export interface IMinioClient {
  presignPut(key: string, mimeType: string, ttlSeconds: number): Promise<string>;
  presignGet(key: string, ttlSeconds: number): Promise<string>;
  deleteObject(key: string): Promise<void>;
  objectExists(key: string): Promise<boolean>;
}

export interface IMediaRepository {
  create(data: CreateMediaAssetDto): Promise<MediaAsset>;
  findById(id: string): Promise<MediaAsset | null>;
  findByUserId(userId: string): Promise<MediaAsset[]>;
  updateStatus(id: string, status: MediaStatus): Promise<MediaAsset>;
  updateMetadata(id: string, meta: MediaMetadata): Promise<MediaAsset>;
  sumSizeByUserId(userId: string): Promise<number>;
  softDelete(id: string): Promise<void>;
}

export interface MediaMetadata {
  width?: number;
  height?: number;
  durationSec?: number;
}
```

### MinIO Client (concrete implementation)

```typescript
// modules/media/minio.client.ts
import { Client } from 'minio';
import { env } from '../../config/env';
import { IMinioClient } from '../../interfaces/media.interfaces';

export class MinioClient implements IMinioClient {
  private readonly client: Client;

  constructor() {
    this.client = new Client({
      endPoint: env.MINIO_ENDPOINT,
      port: env.MINIO_PORT,
      useSSL: env.MINIO_USE_SSL,
      accessKey: env.MINIO_ACCESS_KEY,
      secretKey: env.MINIO_SECRET_KEY,
    });
  }

  async presignPut(key: string, mimeType: string, ttlSeconds: number): Promise<string> {
    return this.client.presignedPutObject(env.MINIO_BUCKET, key, ttlSeconds);
  }

  async presignGet(key: string, ttlSeconds: number): Promise<string> {
    return this.client.presignedGetObject(env.MINIO_BUCKET, key, ttlSeconds);
  }

  async deleteObject(key: string): Promise<void> {
    await this.client.removeObject(env.MINIO_BUCKET, key);
  }

  async objectExists(key: string): Promise<boolean> {
    try {
      await this.client.statObject(env.MINIO_BUCKET, key);
      return true;
    } catch {
      return false;
    }
  }
}
```

### Media Repository

```typescript
// modules/media/media.repository.ts
import { PrismaClient, MediaAsset, MediaStatus } from '@prisma/client';
import { IMediaRepository, CreateMediaAssetDto, MediaMetadata } from '../../interfaces/media.interfaces';

export class MediaRepository implements IMediaRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: CreateMediaAssetDto): Promise<MediaAsset> {
    return this.prisma.mediaAsset.create({ data });
  }

  async findById(id: string): Promise<MediaAsset | null> {
    return this.prisma.mediaAsset.findUnique({ where: { id } });
  }

  async findByUserId(userId: string): Promise<MediaAsset[]> {
    return this.prisma.mediaAsset.findMany({
      where: { userId, status: { not: 'DELETED' } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: MediaStatus): Promise<MediaAsset> {
    return this.prisma.mediaAsset.update({ where: { id }, data: { status } });
  }

  async updateMetadata(id: string, meta: MediaMetadata): Promise<MediaAsset> {
    return this.prisma.mediaAsset.update({ where: { id }, data: meta });
  }

  async sumSizeByUserId(userId: string): Promise<number> {
    const result = await this.prisma.mediaAsset.aggregate({
      where: { userId, status: { not: 'DELETED' } },
      _sum: { size: true },
    });
    return result._sum.size ?? 0;
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.mediaAsset.update({
      where: { id },
      data: { status: 'DELETED' },
    });
  }
}
```

### Media Service (Single Responsibility + DI)

```typescript
// modules/media/media.service.ts
import { createId } from '@paralleldrive/cuid2';
import { env } from '../../config/env';
import { IMinioClient, IMediaRepository } from '../../interfaces/media.interfaces';

// Plan limits in bytes (Single source of truth)
const PLAN_LIMITS: Record<string, number> = {
  free:       500  * 1024 * 1024,   // 500 MB
  pro:        10   * 1024 * 1024 * 1024,  // 10 GB
  enterprise: Infinity,
};

export class MediaService {
  constructor(
    private readonly minioClient: IMinioClient,
    private readonly repository: IMediaRepository,
  ) {}

  async getPresignedUpload(
    userId: string,
    plan: string,
    filename: string,
    mimeType: string,
    size: number,
  ) {
    await this.enforceQuota(userId, plan, size);
    this.validateMimeType(plan, mimeType);

    const ext = filename.split('.').pop() ?? 'bin';
    const key = `users/${userId}/${createId()}.${ext}`;

    const presignedUrl = await this.minioClient.presignPut(key, mimeType, 300);

    const asset = await this.repository.create({
      userId,
      key,
      filename,
      mimeType,
      size,
      bucketName: env.MINIO_BUCKET,
      status: 'UPLOADING',
    });

    return { assetId: asset.id, presignedUrl, key };
  }

  async confirmUpload(assetId: string, userId: string) {
    const asset = await this.repository.findById(assetId);
    if (!asset || asset.userId !== userId) throw new Error('Asset not found');

    const exists = await this.minioClient.objectExists(asset.key);
    if (!exists) throw new Error('Object not found in storage — upload may have failed');

    return this.repository.updateStatus(assetId, 'READY');
  }

  async deleteAsset(assetId: string, userId: string) {
    const asset = await this.repository.findById(assetId);
    if (!asset || asset.userId !== userId) throw new Error('Asset not found');

    await this.minioClient.deleteObject(asset.key);
    await this.repository.softDelete(assetId);
  }

  async getPresignedDownload(key: string): Promise<string> {
    return this.minioClient.presignGet(key, env.PUBLISH_PRESIGN_TTL_SECONDS);
  }

  private async enforceQuota(userId: string, plan: string, incomingSize: number) {
    const limit = PLAN_LIMITS[plan] ?? PLAN_LIMITS.free;
    const used = await this.repository.sumSizeByUserId(userId);
    if (used + incomingSize > limit) {
      throw Object.assign(new Error('Storage quota exceeded'), { statusCode: 403 });
    }
  }

  private validateMimeType(plan: string, mimeType: string) {
    if (mimeType.startsWith('video/') && plan === 'free') {
      throw Object.assign(new Error('Video uploads require Pro or Enterprise'), { statusCode: 403 });
    }
    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/quicktime'];
    if (!allowed.includes(mimeType)) {
      throw Object.assign(new Error(`Unsupported file type: ${mimeType}`), { statusCode: 422 });
    }
  }
}
```

### Media Controller

```typescript
// modules/media/media.controller.ts
import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { MediaService } from './media.service';
import { authRateLimiter } from '../../middleware/rate-limit.middleware';

const presignSchema = z.object({
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  size: z.number().positive(),
});

export function createMediaRouter(service: MediaService): Router {
  const router = Router();

  // Step 1: get upload URL
  router.post('/presign', authRateLimiter, async (req: Request, res: Response) => {
    const { filename, mimeType, size } = presignSchema.parse(req.body);
    const userId = req.user!.id;
    const plan = req.user!.plan;

    const result = await service.getPresignedUpload(userId, plan, filename, mimeType, size);
    res.json(result);
  });

  // Step 2: confirm upload completed
  router.patch('/:id/confirm', async (req: Request, res: Response) => {
    const asset = await service.confirmUpload(req.params.id, req.user!.id);
    res.json(asset);
  });

  // Delete asset
  router.delete('/:id', async (req: Request, res: Response) => {
    await service.deleteAsset(req.params.id, req.user!.id);
    res.status(204).send();
  });

  return router;
}
```

---

## 7. Phase 3 — Content Library Module

### Interfaces

```typescript
// interfaces/library.interfaces.ts

export interface ILibraryRepository {
  create(data: CreateLibraryItemDto): Promise<LibraryItem>;
  findById(id: string): Promise<LibraryItem | null>;
  findByUserId(userId: string, filters?: LibraryFilters): Promise<LibraryItem[]>;
  update(id: string, data: UpdateLibraryItemDto): Promise<LibraryItem>;
  updateStatus(id: string, status: LibraryStatus): Promise<LibraryItem>;
  delete(id: string): Promise<void>;
}

export interface LibraryFilters {
  status?: LibraryStatus;
  platform?: string;
}
```

### Library Repository

```typescript
// modules/library/library.repository.ts
import { PrismaClient, LibraryItem, LibraryStatus } from '@prisma/client';
import { ILibraryRepository, LibraryFilters } from '../../interfaces/library.interfaces';

export class LibraryRepository implements ILibraryRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: CreateLibraryItemDto): Promise<LibraryItem> {
    return this.prisma.libraryItem.create({
      data,
      include: { asset: true },
    });
  }

  async findById(id: string): Promise<LibraryItem | null> {
    return this.prisma.libraryItem.findUnique({
      where: { id },
      include: { asset: true },
    });
  }

  async findByUserId(userId: string, filters: LibraryFilters = {}): Promise<LibraryItem[]> {
    return this.prisma.libraryItem.findMany({
      where: {
        userId,
        ...(filters.status && { status: filters.status }),
        ...(filters.platform && { platforms: { has: filters.platform } }),
      },
      include: { asset: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, data: UpdateLibraryItemDto): Promise<LibraryItem> {
    return this.prisma.libraryItem.update({
      where: { id },
      data,
      include: { asset: true },
    });
  }

  async updateStatus(id: string, status: LibraryStatus): Promise<LibraryItem> {
    return this.prisma.libraryItem.update({ where: { id }, data: { status } });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.libraryItem.delete({ where: { id } });
  }
}
```

### Library Service

```typescript
// modules/library/library.service.ts
import { ILibraryRepository, LibraryFilters } from '../../interfaces/library.interfaces';
import { IMediaRepository } from '../../interfaces/media.interfaces';

export class LibraryService {
  constructor(
    private readonly repository: ILibraryRepository,
    private readonly mediaRepository: IMediaRepository,
  ) {}

  async createItem(userId: string, dto: CreateLibraryItemDto) {
    // Verify the media asset belongs to this user and is READY
    const asset = await this.mediaRepository.findById(dto.assetId);
    if (!asset || asset.userId !== userId) throw new Error('Asset not found');
    if (asset.status !== 'READY') throw new Error('Asset is not ready — confirm upload first');

    return this.repository.create({ ...dto, userId, status: 'DRAFT' });
  }

  async getItems(userId: string, filters: LibraryFilters = {}) {
    return this.repository.findByUserId(userId, filters);
  }

  async updateItem(id: string, userId: string, dto: UpdateLibraryItemDto) {
    const item = await this.repository.findById(id);
    if (!item || item.userId !== userId) throw new Error('Item not found');
    if (item.status === 'POSTED') throw new Error('Cannot edit a posted item');

    return this.repository.update(id, dto);
  }

  async deleteItem(id: string, userId: string) {
    const item = await this.repository.findById(id);
    if (!item || item.userId !== userId) throw new Error('Item not found');
    if (item.status === 'SCHEDULED') {
      throw new Error('Cannot delete a scheduled item — cancel the schedule first');
    }

    await this.repository.delete(id);
  }
}
```

### Library Controller

```typescript
// modules/library/library.controller.ts
import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { LibraryService } from './library.service';

const createItemSchema = z.object({
  assetId: z.string().cuid(),
  caption: z.string().max(2200).optional(),
  hashtags: z.array(z.string()).default([]),
  platforms: z.array(z.string()).min(1),
});

const updateItemSchema = createItemSchema.partial().omit({ assetId: true });

export function createLibraryRouter(service: LibraryService): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response) => {
    const filters = {
      status: req.query.status as string | undefined,
      platform: req.query.platform as string | undefined,
    };
    res.json(await service.getItems(req.user!.id, filters));
  });

  router.post('/', async (req: Request, res: Response) => {
    const dto = createItemSchema.parse(req.body);
    res.status(201).json(await service.createItem(req.user!.id, dto));
  });

  router.patch('/:id', async (req: Request, res: Response) => {
    const dto = updateItemSchema.parse(req.body);
    res.json(await service.updateItem(req.params.id, req.user!.id, dto));
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    await service.deleteItem(req.params.id, req.user!.id);
    res.status(204).send();
  });

  return router;
}
```

---

## 8. Phase 4 — Scheduler Module & BullMQ

### Interfaces

```typescript
// interfaces/scheduler.interfaces.ts

export interface IPublishQueue {
  enqueue(data: PublishJobData, delayMs: number): Promise<string>;  // returns jobId
  remove(jobId: string): Promise<void>;
  getStatus(jobId: string): Promise<JobStatus | null>;
}

export interface PublishJobData {
  scheduledPostId: string;
  platform: string;
}

export type JobStatus = 'waiting' | 'delayed' | 'active' | 'completed' | 'failed';

export interface ISchedulerRepository {
  create(data: CreateScheduledPostDto): Promise<ScheduledPost>;
  findById(id: string): Promise<ScheduledPost | null>;
  findByMonth(userId: string, year: number, month: number): Promise<ScheduledPost[]>;
  update(id: string, data: Partial<ScheduledPost>): Promise<ScheduledPost>;
  findWithRelations(id: string): Promise<ScheduledPostWithRelations | null>;
}
```

### BullMQ Queue (implements IPublishQueue)

```typescript
// modules/scheduler/publish.queue.ts
import { Queue, Job } from 'bullmq';
import { env } from '../../config/env';
import { IPublishQueue, PublishJobData, JobStatus } from '../../interfaces/scheduler.interfaces';

export class PublishQueue implements IPublishQueue {
  private readonly queue: Queue;

  constructor() {
    this.queue = new Queue('instagram-publish', {
      connection: { url: env.REDIS_URL },
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5_000 },
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 200 },
      },
    });
  }

  async enqueue(data: PublishJobData, delayMs: number): Promise<string> {
    const job = await this.queue.add('publish', data, { delay: delayMs });
    return job.id!;
  }

  async remove(jobId: string): Promise<void> {
    const job = await this.queue.getJob(jobId);
    if (job) await job.remove();
  }

  async getStatus(jobId: string): Promise<JobStatus | null> {
    const job = await this.queue.getJob(jobId);
    if (!job) return null;
    return job.getState() as JobStatus;
  }
}
```

### Scheduler Service

```typescript
// modules/scheduler/scheduler.service.ts
import { ISchedulerRepository, IPublishQueue } from '../../interfaces/scheduler.interfaces';
import { ILibraryRepository } from '../../interfaces/library.interfaces';

const INSTAGRAM_MIN_SCHEDULE_MS = 10 * 60 * 1000;       // 10 minutes
const INSTAGRAM_MAX_SCHEDULE_MS = 75 * 24 * 60 * 60 * 1000; // 75 days

export class SchedulerService {
  constructor(
    private readonly repository: ISchedulerRepository,
    private readonly libraryRepository: ILibraryRepository,
    private readonly queue: IPublishQueue,
  ) {}

  async schedulePost(userId: string, dto: CreateScheduledPostDto) {
    this.validateScheduleTime(dto.scheduledAt);

    const item = await this.libraryRepository.findById(dto.libraryItemId);
    if (!item || item.userId !== userId) throw new Error('Library item not found');
    if (item.status !== 'DRAFT') throw new Error('Item must be in DRAFT status to schedule');

    // Create DB record first — always persist before enqueueing
    const post = await this.repository.create({
      ...dto,
      userId,
      status: 'PENDING',
    });

    const delayMs = dto.scheduledAt.getTime() - Date.now();
    const jobId = await this.queue.enqueue(
      { scheduledPostId: post.id, platform: dto.platform },
      delayMs,
    );

    // Save jobId for future cancellation
    const updated = await this.repository.update(post.id, { jobId });

    // Transition library item
    await this.libraryRepository.updateStatus(dto.libraryItemId, 'SCHEDULED');

    return updated;
  }

  async reschedulePost(postId: string, userId: string, newScheduledAt: Date) {
    this.validateScheduleTime(newScheduledAt);

    const post = await this.repository.findById(postId);
    if (!post || post.userId !== userId) throw new Error('Post not found');
    if (post.status !== 'PENDING') throw new Error('Only PENDING posts can be rescheduled');

    // Remove old job
    if (post.jobId) await this.queue.remove(post.jobId);

    const delayMs = newScheduledAt.getTime() - Date.now();
    const jobId = await this.queue.enqueue(
      { scheduledPostId: post.id, platform: post.platform },
      delayMs,
    );

    return this.repository.update(postId, { scheduledAt: newScheduledAt, jobId });
  }

  async cancelPost(postId: string, userId: string) {
    const post = await this.repository.findById(postId);
    if (!post || post.userId !== userId) throw new Error('Post not found');
    if (post.status !== 'PENDING') throw new Error('Only PENDING posts can be cancelled');

    if (post.jobId) await this.queue.remove(post.jobId);

    await this.repository.update(postId, { status: 'CANCELLED' });
    await this.libraryRepository.updateStatus(post.libraryItemId, 'DRAFT');
  }

  async getCalendarPosts(userId: string, year: number, month: number) {
    return this.repository.findByMonth(userId, year, month);
  }

  async getPostStatus(postId: string, userId: string) {
    const post = await this.repository.findById(postId);
    if (!post || post.userId !== userId) throw new Error('Post not found');

    const liveStatus = post.jobId ? await this.queue.getStatus(post.jobId) : null;
    return { ...post, liveQueueStatus: liveStatus };
  }

  private validateScheduleTime(scheduledAt: Date) {
    const now = Date.now();
    const ts = scheduledAt.getTime();

    if (ts - now < INSTAGRAM_MIN_SCHEDULE_MS) {
      throw Object.assign(
        new Error('Post must be scheduled at least 10 minutes in the future'),
        { statusCode: 422 },
      );
    }

    if (ts - now > INSTAGRAM_MAX_SCHEDULE_MS) {
      throw Object.assign(
        new Error('Post cannot be scheduled more than 75 days in the future'),
        { statusCode: 422 },
      );
    }
  }
}
```

---

## 9. Phase 5 — Publish Worker

### Publish Strategy Interface (Open/Closed Principle)

Adding TikTok or LinkedIn in the future means adding a new strategy file — zero changes to the worker.

```typescript
// interfaces/publish.interfaces.ts

export interface IPublishStrategy {
  publish(context: PublishContext): Promise<string>;  // returns platform media ID
}

export interface PublishContext {
  userId: string;
  mediaUrl: string;        // presigned MinIO GET URL
  caption: string;
  mimeType: string;
  platform: string;
}
```

### Instagram Strategy (wraps existing instagram.service.ts)

```typescript
// workers/strategies/instagram.strategy.ts
import { IPublishStrategy, PublishContext } from '../../interfaces/publish.interfaces';
import { InstagramPublishService } from '../../modules/instagram/instagram.service';

export class InstagramPublishStrategy implements IPublishStrategy {
  constructor(private readonly instagramService: InstagramPublishService) {}

  async publish(context: PublishContext): Promise<string> {
    const { userId, mediaUrl, caption, mimeType } = context;

    if (mimeType.startsWith('video/')) {
      return this.instagramService.publishVideo(userId, caption, mediaUrl);
    }

    return this.instagramService.publishImage(userId, caption, mediaUrl);
  }
}
```

### Strategy Registry (Liskov Substitution in practice)

```typescript
// workers/strategies/strategy.registry.ts
import { IPublishStrategy } from '../../interfaces/publish.interfaces';

export class PublishStrategyRegistry {
  private readonly strategies = new Map<string, IPublishStrategy>();

  register(platform: string, strategy: IPublishStrategy): void {
    this.strategies.set(platform, strategy);
  }

  get(platform: string): IPublishStrategy {
    const strategy = this.strategies.get(platform);
    if (!strategy) throw new Error(`No publish strategy registered for platform: ${platform}`);
    return strategy;
  }
}
```

### Publish Worker

```typescript
// workers/publish.worker.ts
import { Worker, Job } from 'bullmq';
import { env } from '../config/env';
import { PublishJobData } from '../interfaces/scheduler.interfaces';
import { PublishStrategyRegistry } from './strategies/strategy.registry';
import { ISchedulerRepository } from '../interfaces/scheduler.interfaces';
import { ILibraryRepository } from '../interfaces/library.interfaces';
import { IInstagramRepository } from '../interfaces/instagram.interfaces';
import { MediaService } from '../modules/media/media.service';

export class PublishWorker {
  private readonly worker: Worker;

  constructor(
    private readonly strategyRegistry: PublishStrategyRegistry,
    private readonly schedulerRepository: ISchedulerRepository,
    private readonly libraryRepository: ILibraryRepository,
    private readonly instagramRepository: IInstagramRepository,
    private readonly mediaService: MediaService,
  ) {
    this.worker = new Worker<PublishJobData>(
      'instagram-publish',
      this.process.bind(this),
      {
        connection: { url: env.REDIS_URL },
        concurrency: 5,   // process up to 5 jobs in parallel
      },
    );

    this.worker.on('failed', this.onFailed.bind(this));
  }

  private async process(job: Job<PublishJobData>): Promise<void> {
    const { scheduledPostId, platform } = job.data;

    // 1. Load full post with relations
    const post = await this.schedulerRepository.findWithRelations(scheduledPostId);
    if (!post) throw new Error(`ScheduledPost ${scheduledPostId} not found`);

    // 2. Mark as processing
    await this.schedulerRepository.update(scheduledPostId, {
      status: 'PROCESSING',
      attemptCount: post.attemptCount + 1,
    });

    // 3. Generate a time-limited presigned GET URL from MinIO
    //    Instagram fetches this URL — it doesn't receive binary data
    const mediaUrl = await this.mediaService.getPresignedDownload(
      post.libraryItem.asset.key,
    );

    // 4. Pick the right strategy and publish
    const strategy = this.strategyRegistry.get(platform);
    const mediaId = await strategy.publish({
      userId: post.userId,
      mediaUrl,
      caption: post.captionOverride ?? post.libraryItem.caption ?? '',
      mimeType: post.libraryItem.asset.mimeType,
      platform,
    });

    // 5. Save InstagramPost record
    const igPost = await this.instagramRepository.savePost({
      userId: post.userId,
      caption: post.captionOverride ?? post.libraryItem.caption,
      mediaUrls: [mediaUrl],
      mediaType: post.libraryItem.asset.mimeType.startsWith('video/') ? 'VIDEO' : 'IMAGE',
      status: 'POSTED',
      instagramMediaId: mediaId,
      scheduledAt: post.scheduledAt,
    });

    // 6. Mark everything done
    await this.schedulerRepository.update(scheduledPostId, {
      status: 'DONE',
      publishedAt: new Date(),
      instagramPostId: igPost.id,
    });

    await this.libraryRepository.updateStatus(post.libraryItemId, 'POSTED');
  }

  private async onFailed(job: Job<PublishJobData> | undefined, err: Error): Promise<void> {
    if (!job) return;

    // BullMQ calls this after all retry attempts are exhausted
    const { scheduledPostId } = job.data;

    await this.schedulerRepository.update(scheduledPostId, {
      status: 'FAILED',
      errorMessage: err.message,
    });

    const post = await this.schedulerRepository.findById(scheduledPostId);
    if (post) await this.libraryRepository.updateStatus(post.libraryItemId, 'FAILED');
  }
}
```

---

## 10. Phase 6 — Planner Calendar API

```typescript
// modules/planner/planner.controller.ts
import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { SchedulerService } from '../scheduler/scheduler.service';

const scheduleSchema = z.object({
  libraryItemId: z.string().cuid(),
  platform: z.enum(['instagram']),
  scheduledAt: z.string().datetime().transform((s) => new Date(s)),
  captionOverride: z.string().max(2200).optional(),
});

const rescheduleSchema = z.object({
  scheduledAt: z.string().datetime().transform((s) => new Date(s)),
});

export function createPlannerRouter(service: SchedulerService): Router {
  const router = Router();

  // Get all posts for a calendar month
  // GET /v1/planner/calendar?year=2025&month=7
  router.get('/calendar', async (req: Request, res: Response) => {
    const year = Number(req.query.year);
    const month = Number(req.query.month);
    res.json(await service.getCalendarPosts(req.user!.id, year, month));
  });

  // Schedule a post
  router.post('/schedule', async (req: Request, res: Response) => {
    const dto = scheduleSchema.parse(req.body);
    res.status(201).json(await service.schedulePost(req.user!.id, dto));
  });

  // Reschedule
  router.patch('/:id/reschedule', async (req: Request, res: Response) => {
    const { scheduledAt } = rescheduleSchema.parse(req.body);
    res.json(await service.reschedulePost(req.params.id, req.user!.id, scheduledAt));
  });

  // Cancel
  router.delete('/:id', async (req: Request, res: Response) => {
    await service.cancelPost(req.params.id, req.user!.id);
    res.status(204).send();
  });

  // Live status (from BullMQ + DB combined)
  router.get('/:id/status', async (req: Request, res: Response) => {
    res.json(await service.getPostStatus(req.params.id, req.user!.id));
  });

  return router;
}
```

---

## 11. Phase 7 — Cron Jobs

```typescript
// jobs/token-refresh.job.ts
import cron from 'node-cron';
import { TokenRefreshService } from '../modules/instagram/token-refresh.service';

export function scheduleTokenRefreshJob(service: TokenRefreshService): void {
  // Daily at 03:00 UTC
  cron.schedule('0 3 * * *', async () => {
    await service.refreshExpiringTokens();
  });
}
```

```typescript
// jobs/status-sync.job.ts
// Catches any posts where Meta already published but our DB wasn't updated
import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';

export function scheduleStatusSyncJob(prisma: PrismaClient): void {
  // Every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    const stalePosts = await prisma.scheduledPost.findMany({
      where: {
        status: 'PROCESSING',
        updatedAt: { lt: new Date(Date.now() - 30 * 60 * 1000) }, // stuck > 30min
      },
    });

    for (const post of stalePosts) {
      await prisma.scheduledPost.update({
        where: { id: post.id },
        data: { status: 'FAILED', errorMessage: 'Timed out — marked stale by sync job' },
      });
    }
  });
}
```

```typescript
// jobs/quota-check.job.ts
// Soft-alerts users approaching quota limits
import cron from 'node-cron';

export function scheduleQuotaCheckJob(mediaService: MediaService): void {
  // Hourly
  cron.schedule('0 * * * *', async () => {
    // Query users at > 80% quota and emit notification events
    // Implementation depends on your notification system
  });
}
```

---

## 12. Phase 8 — Wiring Everything Together

```typescript
// app.ts
import express from 'express';
import { PrismaClient } from '@prisma/client';

import { env } from './config/env';

// Clients
import { MinioClient } from './modules/media/minio.client';

// Repositories
import { MediaRepository } from './modules/media/media.repository';
import { LibraryRepository } from './modules/library/library.repository';
import { SchedulerRepository } from './modules/scheduler/scheduler.repository';
import { InstagramRepository } from './modules/instagram/instagram.repository';

// Services
import { MediaService } from './modules/media/media.service';
import { LibraryService } from './modules/library/library.service';
import { SchedulerService } from './modules/scheduler/scheduler.service';
import { InstagramPublishService } from './modules/instagram/instagram.service';
import { TokenRefreshService } from './modules/instagram/token-refresh.service';

// Queue
import { PublishQueue } from './modules/scheduler/publish.queue';

// Worker + Strategies
import { PublishWorker } from './workers/publish.worker';
import { PublishStrategyRegistry } from './workers/strategies/strategy.registry';
import { InstagramPublishStrategy } from './workers/strategies/instagram.strategy';

// Routers
import { createMediaRouter } from './modules/media/media.controller';
import { createLibraryRouter } from './modules/library/library.controller';
import { createPlannerRouter } from './modules/planner/planner.controller';

// Jobs
import { scheduleTokenRefreshJob } from './jobs/token-refresh.job';
import { scheduleStatusSyncJob } from './jobs/status-sync.job';

// Middleware
import { errorMiddleware } from './middleware/error.middleware';
import { generalRateLimiter } from './middleware/rate-limit.middleware';

export function createApp() {
  const prisma = new PrismaClient();
  const app = express();

  app.use(express.json());
  app.use(generalRateLimiter);

  // ── Instantiate clients ──────────────────────────────────────────
  const minioClient = new MinioClient();

  // ── Instantiate repositories ─────────────────────────────────────
  const mediaRepository      = new MediaRepository(prisma);
  const libraryRepository    = new LibraryRepository(prisma);
  const schedulerRepository  = new SchedulerRepository(prisma);
  const instagramRepository  = new InstagramRepository(prisma);

  // ── Instantiate services ─────────────────────────────────────────
  const mediaService      = new MediaService(minioClient, mediaRepository);
  const libraryService    = new LibraryService(libraryRepository, mediaRepository);
  const publishQueue      = new PublishQueue();
  const schedulerService  = new SchedulerService(schedulerRepository, libraryRepository, publishQueue);
  const igPublishService  = new InstagramPublishService(/* existing deps */);
  const tokenRefreshSvc   = new TokenRefreshService(/* existing deps */);

  // ── Register publish strategies ──────────────────────────────────
  const strategyRegistry = new PublishStrategyRegistry();
  strategyRegistry.register('instagram', new InstagramPublishStrategy(igPublishService));

  // ── Start worker ─────────────────────────────────────────────────
  new PublishWorker(
    strategyRegistry,
    schedulerRepository,
    libraryRepository,
    instagramRepository,
    mediaService,
  );

  // ── Start cron jobs ──────────────────────────────────────────────
  scheduleTokenRefreshJob(tokenRefreshSvc);
  scheduleStatusSyncJob(prisma);

  // ── Mount routes ─────────────────────────────────────────────────
  app.use('/v1/media',    createMediaRouter(mediaService));
  app.use('/v1/library',  createLibraryRouter(libraryService));
  app.use('/v1/planner',  createPlannerRouter(schedulerService));

  app.get('/health', (_, res) => res.json({ status: 'ok' }));
  app.use(errorMiddleware);

  return app;
}
```

---

## 13. Build Order & Checklist

Work through these phases in order. Each phase is independently testable before moving on.

### Phase 1 — Infrastructure
- [ ] Add `minio` and `redis` to `docker-compose.yml`
- [ ] Add new env vars to `.env` and `config/env.ts`
- [ ] Run `pnpm db:up` to start all services
- [ ] Run `pnpm minio:bootstrap` to create the bucket

### Phase 2 — Database
- [ ] Add `MediaAsset`, `LibraryItem`, `ScheduledPost` models to `schema.prisma`
- [ ] Run `pnpm db:migrate`
- [ ] Run `pnpm --filter @porus/api prisma:generate`

### Phase 3 — Media Module
- [ ] Implement `IMinioClient` interface
- [ ] Implement `MinioClient` concrete class
- [ ] Implement `IMediaRepository` interface
- [ ] Implement `MediaRepository`
- [ ] Implement `MediaService` (presign, confirm, delete, quota)
- [ ] Implement `MediaController` (presign, confirm, delete routes)
- [ ] Test: upload a file via presigned URL and confirm it appears in MinIO console

### Phase 4 — Library Module
- [ ] Implement `ILibraryRepository` interface
- [ ] Implement `LibraryRepository`
- [ ] Implement `LibraryService` (CRUD + status transitions)
- [ ] Implement `LibraryController`
- [ ] Test: create a library item linked to a READY asset

### Phase 5 — Scheduler & Queue
- [ ] Install `bullmq` and `ioredis`
- [ ] Implement `IPublishQueue` interface
- [ ] Implement `PublishQueue` (BullMQ wrapper)
- [ ] Implement `ISchedulerRepository` interface
- [ ] Implement `SchedulerRepository`
- [ ] Implement `SchedulerService` (schedule, reschedule, cancel)
- [ ] Test: schedule a post and verify a delayed BullMQ job appears in Redis

### Phase 6 — Publish Worker
- [ ] Implement `IPublishStrategy` interface
- [ ] Implement `InstagramPublishStrategy` (wraps existing `instagram.service.ts`)
- [ ] Implement `PublishStrategyRegistry`
- [ ] Implement `PublishWorker` (process + onFailed handlers)
- [ ] Test: fire a job manually and verify it calls the Instagram API

### Phase 7 — Planner API
- [ ] Implement `PlannerController` routes
- [ ] Test: full end-to-end — upload → library → schedule → worker fires → posted

### Phase 8 — Cron Jobs
- [ ] Install `node-cron`
- [ ] Implement `token-refresh.job.ts`
- [ ] Implement `status-sync.job.ts`
- [ ] Wire all jobs in `app.ts`

### Phase 9 — Wire & Launch
- [ ] Compose all dependencies in `app.ts`
- [ ] Add global `errorMiddleware`
- [ ] Run full integration test end-to-end

---

## Dependencies to Install

```bash
pnpm add minio bullmq ioredis node-cron @paralleldrive/cuid2 express-rate-limit
pnpm add -D @types/node-cron
```
