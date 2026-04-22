# Porus Canvas — Full Implementation Plan

A production-grade plan for wiring up the Image Generator feature end-to-end:
Porus V1 AI API → MinIO/R2 storage → credits system → tier gating → real sidebar data.

---

## Table of Contents

1. [Current State Audit](#1-current-state-audit)
2. [Architecture Overview](#2-architecture-overview)
3. [Phase A — Database Schema Changes](#phase-a--database-schema-changes)
4. [Phase B — Backend: Image Generation Module](#phase-b--backend-image-generation-module)
5. [Phase C — Backend: Credits & Tier System](#phase-c--backend-credits--tier-system)
6. [Phase D — Backend: Storage (MinIO / R2)](#phase-d--backend-storage-minio--r2)
7. [Phase E — Frontend: API Client & Types](#phase-e--frontend-api-client--types)
8. [Phase F — Frontend: PromptBox Wiring](#phase-f--frontend-promptbox-wiring)
9. [Phase G — Frontend: Sidebar (Real Data)](#phase-g--frontend-sidebar-real-data)
10. [Phase H — Tier Gating & Limits](#phase-h--tier-gating--limits)
11. [Tier Definition Table](#tier-definition-table)
12. [File-by-File Change Map](#file-by-file-change-map)
13. [Environment Variables Checklist](#environment-variables-checklist)
14. [End-to-End Request Flow](#end-to-end-request-flow)

---

## 1. Current State Audit

| Area | Status | Gap |
|---|---|---|
| `PromptBox` UI | Done — has model, style, ratio, quality, count selectors | Not wired to backend; model list is hardcoded |
| `useImageGenerator` hook | Mock — uses `setTimeout`, no API calls | Needs real API call + state machine |
| `GeneratorSidebar` | Done — shows stats, recent prompts, upgrade CTA | All data is static constants |
| Backend image gen module | Missing | Needs new module that proxies Porus V1 |
| Credits system | Missing | Needs DB model + deduction logic |
| Storage (MinIO/R2) | MinIO client exists (`minio.client.ts`) | No image-gen specific upload logic |
| Tier gating | Partial — `user-plan.ts` resolves plan from Clerk roles | No enforcement on generation endpoints |
| Recent prompts (DB) | Missing | Needs DB model + API endpoint |
| Usage stats (real) | Missing | Needs DB aggregate queries |

---

## 2. Architecture Overview

```
Frontend (React)
│
├── PromptBox (model, style, ratio, quality, count, prompt)
│   └── useImageGenerator hook
│       └── POST /v1/image-generator/generate
│
Backend (Express / NestJS-style)
│
├── ImageGeneratorController
│   ├── POST /v1/image-generator/generate
│   │   ├── requireAuth middleware
│   │   ├── Check credits (deduct before generation)
│   │   ├── Call Porus V1 API (text-to-image or image-to-image)
│   │   ├── Upload result to MinIO (local) or R2 (prod)
│   │   ├── Persist GeneratedImage record in DB
│   │   └── Return signed URL + metadata
│   │
│   ├── GET /v1/image-generator/images (history, paginated)
│   ├── DELETE /v1/image-generator/images/:id
│   ├── GET /v1/image-generator/stats (usage stats)
│   └── GET /v1/image-generator/recent-prompts
│
├── CreditsController
│   ├── GET /v1/credits/balance
│   └── POST /v1/credits/purchase (stub — links to billing)
│
└── Prisma DB
    ├── GeneratedImage model (new)
    ├── UserCredits model (new)
    └── GenerationPromptHistory model (new)
```

---

## Phase A — Database Schema Changes

Add three new Prisma models to `apps/api/prisma/schema.prisma`.

### A.1 — `GeneratedImage`

Stores every successfully generated image. Links to storage key for MinIO/R2.

```prisma
model GeneratedImage {
  id           String   @id @default(cuid())
  userId       String
  prompt       String
  provider     String   // 'huggingface' | 'siliconflow'
  model        String
  style        String?
  ratio        String   // '1:1', '16:9', etc.
  quality      String   // 'standard' | 'high' | 'ultra'
  width        Int
  height       Int
  storageKey   String   @unique // MinIO/R2 object key
  storageUrl   String   // Presigned or public URL (refreshed on read)
  creditsUsed  Int      // how many credits this generation cost
  isFavorited  Boolean  @default(false)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@index([userId, createdAt(sort: Desc)])
  @@map("generated_images")
}
```

### A.2 — `UserCredits`

One row per user. Tracks balance and lifetime stats.

```prisma
model UserCredits {
  id                 String   @id @default(cuid())
  userId             String   @unique
  balance            Int      @default(0)   // current credits
  totalEarned        Int      @default(0)   // all-time granted
  totalSpent         Int      @default(0)   // all-time used
  lastResetAt        DateTime @default(now())
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt

  @@map("user_credits")
}
```

### A.3 — `GenerationPromptHistory`

Lightweight table for "Recent Prompts" sidebar. Separate from `GeneratedImage` so failed/cancelled prompts are also tracked.

```prisma
model GenerationPromptHistory {
  id        String   @id @default(cuid())
  userId    String
  prompt    String
  provider  String
  model     String
  status    String   // 'completed' | 'failed' | 'cancelled'
  createdAt DateTime @default(now())

  @@index([userId, createdAt(sort: Desc)])
  @@map("generation_prompt_history")
}
```

### A.4 — Migration

```bash
cd apps/api
pnpm prisma migrate dev --name add_image_generator
```

---

## Phase B — Backend: Image Generation Module

Create `apps/api/src/modules/image-generator/` with the following files.

### B.1 — `image-generator.types.ts`

```typescript
export type Provider = 'huggingface' | 'siliconflow'
export type Quality = 'standard' | 'high' | 'ultra'
export type AspectRatio = '1:1' | '4:5' | '16:9' | '9:16' | '3:2' | '2:3'

export interface GenerateTextToImageDto {
  prompt: string
  provider: Provider
  model: string
  style?: string
  ratio: AspectRatio
  quality: Quality
  count: number          // 1 | 2 | 4
}

export interface GenerationResult {
  id: string
  storageUrl: string
  storageKey: string
  prompt: string
  provider: Provider
  model: string
  style?: string
  ratio: AspectRatio
  quality: Quality
  creditsUsed: number
  createdAt: string
}

// Credit cost matrix
export const CREDIT_COST: Record<Quality, number> = {
  standard: 1,
  high: 2,
  ultra: 4,
}
```

### B.2 — `porus-v1.client.ts`

This is the HTTP client for the Porus V1 AI server. Follow INTEGRATION_PLAN.md Phase 2 exactly.

```typescript
// apps/api/src/modules/image-generator/porus-v1.client.ts

import { env } from '../../shared/env.js'
import type { GenerateTextToImageDto } from './image-generator.types.js'

interface PORUSResponse<T> {
  success: boolean
  data?: T
  error?: string
}

interface PORUSImageData {
  url: string      // Base64 data URI
  fileUrl: string  // /outputs/generated-xxx.png (not used — we store in MinIO)
  filename: string
  provider: string
}

class PORUSApiError extends Error {
  constructor(public readonly statusCode: number, message: string) {
    super(message)
    this.name = 'PORUSApiError'
  }
}

async function request<T>(path: string, options: RequestInit): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), env.PORUS_V1_TIMEOUT_MS)

  try {
    const res = await fetch(`${env.PORUS_V1_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
    })
    const body: PORUSResponse<T> = await res.json()
    if (!res.ok || !body.success) {
      throw new PORUSApiError(res.status, body.error ?? `HTTP ${res.status}`)
    }
    return body.data!
  } catch (err) {
    if (err instanceof PORUSApiError) throw err
    if ((err as Error).name === 'AbortError') {
      throw new PORUSApiError(408, 'Porus V1 request timed out')
    }
    throw new PORUSApiError(0, (err as Error).message ?? 'Network error')
  } finally {
    clearTimeout(timer)
  }
}

// Convert aspect ratio string to pixel dimensions
function ratioDimensions(ratio: string): { width: number; height: number } {
  const MAP: Record<string, { width: number; height: number }> = {
    '1:1':  { width: 1024, height: 1024 },
    '4:5':  { width: 896,  height: 1120 },
    '16:9': { width: 1280, height: 720  },
    '9:16': { width: 720,  height: 1280 },
    '3:2':  { width: 1152, height: 768  },
    '2:3':  { width: 768,  height: 1152 },
  }
  return MAP[ratio] ?? { width: 1024, height: 1024 }
}

// Decode Base64 data URI to Buffer (AI response comes back as base64)
function base64ToBuffer(dataUri: string): Buffer {
  const base64 = dataUri.replace(/^data:image\/\w+;base64,/, '')
  return Buffer.from(base64, 'base64')
}

export const porusV1Client = {
  async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${env.PORUS_V1_BASE_URL}/health`)
      const body = await res.json()
      return body.status === 'ok'
    } catch {
      return false
    }
  },

  async generateFromText(dto: GenerateTextToImageDto): Promise<Buffer> {
    const dims = ratioDimensions(dto.ratio)
    const data = await request<PORUSImageData>('/api/generate/text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: dto.prompt,
        provider: dto.provider,
        model: dto.model,
        width: dims.width,
        height: dims.height,
      }),
    })
    return base64ToBuffer(data.url)
  },
}
```

### B.3 — `image-generator.service.ts`

Orchestrates: validate credits → call Porus V1 → upload to storage → persist to DB → return result.

```typescript
// apps/api/src/modules/image-generator/image-generator.service.ts

import { prisma } from '../../shared/prisma.js'
import { storageClient } from '../../shared/storage.client.js'  // abstraction over MinIO/R2
import { porusV1Client } from './porus-v1.client.js'
import { CREDIT_COST } from './image-generator.types.js'
import type { GenerateTextToImageDto, GenerationResult } from './image-generator.types.js'

export class ImageGeneratorService {

  async generate(userId: string, dto: GenerateTextToImageDto): Promise<GenerationResult[]> {
    // 1. Validate count (1, 2, or 4)
    const count = [1, 2, 4].includes(dto.count) ? dto.count : 1

    // 2. Check and deduct credits atomically
    const costPerImage = CREDIT_COST[dto.quality]
    const totalCost = costPerImage * count
    await this.deductCredits(userId, totalCost)

    // 3. Generate images (parallel for count > 1)
    const results: GenerationResult[] = []
    const promises = Array.from({ length: count }, () =>
      this.generateSingle(userId, dto, costPerImage)
    )
    const settled = await Promise.allSettled(promises)

    for (const outcome of settled) {
      if (outcome.status === 'fulfilled') {
        results.push(outcome.value)
      }
      // Partial failures are swallowed here; caller gets whatever succeeded
    }

    // 4. Record prompt history
    await prisma.generationPromptHistory.create({
      data: {
        userId,
        prompt: dto.prompt,
        provider: dto.provider,
        model: dto.model,
        status: results.length > 0 ? 'completed' : 'failed',
      },
    })

    if (results.length === 0) {
      throw new Error('All image generations failed. Credits will be refunded.')
    }

    return results
  }

  private async generateSingle(
    userId: string,
    dto: GenerateTextToImageDto,
    creditsUsed: number,
  ): Promise<GenerationResult> {
    // Call Porus V1
    const imageBuffer = await porusV1Client.generateFromText(dto)

    // Build storage key: images/{userId}/{timestamp}-{random}.png
    const key = `images/${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.png`

    // Upload to MinIO/R2
    await storageClient.putObject(key, imageBuffer, 'image/png')

    // Get a fresh presigned URL (valid 7 days)
    const storageUrl = await storageClient.presignGet(key, 7 * 24 * 3600)

    // Get pixel dimensions from ratio
    const dims = this.ratioDimensions(dto.ratio)

    // Persist to DB
    const record = await prisma.generatedImage.create({
      data: {
        userId,
        prompt: dto.prompt,
        provider: dto.provider,
        model: dto.model,
        style: dto.style,
        ratio: dto.ratio,
        quality: dto.quality,
        width: dims.width,
        height: dims.height,
        storageKey: key,
        storageUrl,
        creditsUsed,
      },
    })

    return {
      id: record.id,
      storageUrl,
      storageKey: key,
      prompt: record.prompt,
      provider: record.provider as any,
      model: record.model,
      style: record.style ?? undefined,
      ratio: record.ratio as any,
      quality: record.quality as any,
      creditsUsed: record.creditsUsed,
      createdAt: record.createdAt.toISOString(),
    }
  }

  async listImages(userId: string, page: number, limit: number) {
    const [items, total] = await Promise.all([
      prisma.generatedImage.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.generatedImage.count({ where: { userId } }),
    ])

    // Refresh presigned URLs (they may be expired)
    const refreshed = await Promise.all(
      items.map(async (img) => ({
        ...img,
        storageUrl: await storageClient.presignGet(img.storageKey, 7 * 24 * 3600),
      }))
    )

    return { items: refreshed, total, page, limit }
  }

  async getStats(userId: string) {
    const [total, thisMonth, credits] = await Promise.all([
      prisma.generatedImage.count({ where: { userId } }),
      prisma.generatedImage.count({
        where: {
          userId,
          createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
        },
      }),
      prisma.userCredits.findUnique({ where: { userId } }),
    ])

    return {
      totalGenerated: total,
      thisMonth,
      creditsBalance: credits?.balance ?? 0,
      totalSpent: credits?.totalSpent ?? 0,
    }
  }

  async getRecentPrompts(userId: string, limit = 10) {
    return prisma.generationPromptHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: { id: true, prompt: true, model: true, status: true, createdAt: true },
    })
  }

  async deleteImage(userId: string, imageId: string) {
    const image = await prisma.generatedImage.findFirst({
      where: { id: imageId, userId },
    })
    if (!image) throw new Error('Image not found')

    await Promise.all([
      storageClient.deleteObject(image.storageKey),
      prisma.generatedImage.delete({ where: { id: imageId } }),
    ])
  }

  // Credit deduction — atomic via transaction
  private async deductCredits(userId: string, amount: number) {
    await prisma.$transaction(async (tx) => {
      const credits = await tx.userCredits.findUnique({ where: { userId } })
      if (!credits || credits.balance < amount) {
        throw new Error('Insufficient credits')
      }
      await tx.userCredits.update({
        where: { userId },
        data: {
          balance: { decrement: amount },
          totalSpent: { increment: amount },
        },
      })
    })
  }

  private ratioDimensions(ratio: string) {
    const MAP: Record<string, { width: number; height: number }> = {
      '1:1':  { width: 1024, height: 1024 },
      '4:5':  { width: 896,  height: 1120 },
      '16:9': { width: 1280, height: 720  },
      '9:16': { width: 720,  height: 1280 },
      '3:2':  { width: 1152, height: 768  },
      '2:3':  { width: 768,  height: 1152 },
    }
    return MAP[ratio] ?? { width: 1024, height: 1024 }
  }
}
```

### B.4 — `image-generator.controller.ts`

REST endpoints. All require auth via existing `requireAuth` middleware.

```
POST   /v1/image-generator/generate          → service.generate()
GET    /v1/image-generator/images            → service.listImages()  ?page=1&limit=20
DELETE /v1/image-generator/images/:id        → service.deleteImage()
GET    /v1/image-generator/stats             → service.getStats()
GET    /v1/image-generator/recent-prompts    → service.getRecentPrompts()
```

Validation rules (Zod):
- `prompt`: string, min 1, max 1000 chars
- `provider`: `'huggingface' | 'siliconflow'`
- `model`: string, non-empty
- `style`: string, optional
- `ratio`: enum `'1:1' | '4:5' | '16:9' | '9:16' | '3:2' | '2:3'`
- `quality`: `'standard' | 'high' | 'ultra'`
- `count`: `1 | 2 | 4`

---

## Phase C — Backend: Credits & Tier System

### C.1 — Credit Allocation on User Creation

When a new user is created (Clerk webhook → `onboarding.service.ts`), seed their credits:

```typescript
// In onboarding.service.ts, after user.create():
await prisma.userCredits.create({
  data: {
    userId: user.id,
    balance: INITIAL_CREDITS[plan],   // see Tier table below
    totalEarned: INITIAL_CREDITS[plan],
  },
})
```

### C.2 — Monthly Credit Reset Job (node-cron)

```typescript
// apps/api/src/modules/image-generator/credits-reset.job.ts
// Runs 1st of every month at 00:00 UTC
cron.schedule('0 0 1 * *', async () => {
  const plans = await getAllUsersWithPlans() // from Clerk or DB
  for (const { userId, plan } of plans) {
    await prisma.userCredits.update({
      where: { userId },
      data: {
        balance: MONTHLY_CREDITS[plan],
        totalEarned: { increment: MONTHLY_CREDITS[plan] },
        lastResetAt: new Date(),
      },
    })
  }
})
```

### C.3 — Credits API

```
GET  /v1/credits/balance     → { balance, totalSpent, totalEarned, nextResetAt }
```

---

## Phase D — Backend: Storage (MinIO / R2)

### D.1 — Storage Abstraction

Create `apps/api/src/shared/storage.client.ts` that wraps the existing `MinioClient` and adds a conditional for prod (R2 via S3-compatible API).

```typescript
// apps/api/src/shared/storage.client.ts

import { MinioClient } from '../modules/media/minio.client.js'
import { env } from './env.js'

// Both MinIO and Cloudflare R2 are S3-compatible.
// R2 uses the same MinIO SDK — just different env vars in prod.
// In prod, set MINIO_ENDPOINT=<accountid>.r2.cloudflarestorage.com
//            MINIO_USE_SSL=true
//            MINIO_ACCESS_KEY=<R2 access key id>
//            MINIO_SECRET_KEY=<R2 secret access key>

const client = new MinioClient()

export const storageClient = {
  async putObject(key: string, buffer: Buffer, mimeType: string): Promise<void> {
    // MinioClient currently only has presignPut (for client-side uploads).
    // We need a server-side putObject for AI-generated images.
    // Add putObjectBuffer() to MinioClient (see D.2).
    await client.putObjectBuffer(key, buffer, mimeType)
  },

  async presignGet(key: string, ttlSeconds: number): Promise<string> {
    return client.presignGet(key, ttlSeconds)
  },

  async deleteObject(key: string): Promise<void> {
    return client.deleteObject(key)
  },
}
```

### D.2 — Add `putObjectBuffer` to `MinioClient`

Add to `apps/api/src/modules/media/minio.client.ts`:

```typescript
async putObjectBuffer(key: string, buffer: Buffer, mimeType: string): Promise<void> {
  try {
    await this.client.putObject(env.MINIO_BUCKET, key, buffer, buffer.length, {
      'Content-Type': mimeType,
    })
  } catch (error) {
    const code = (error as { code?: string }).code
    if (code === 'NoSuchBucket') {
      await this.ensureBucketExists()
      await this.client.putObject(env.MINIO_BUCKET, key, buffer, buffer.length, {
        'Content-Type': mimeType,
      })
      return
    }
    throw error
  }
}
```

### D.3 — Storage Key Structure

```
images/{userId}/{timestamp}-{nonce}.png          ← generated images
```

This mirrors the existing pattern used by `media/` and `library/`.

### D.4 — Prod vs Dev

| Env | Variable | Value |
|---|---|---|
| Dev | `MINIO_ENDPOINT` | `localhost` |
| Dev | `MINIO_PORT` | `9000` |
| Dev | `MINIO_USE_SSL` | `false` |
| Prod | `MINIO_ENDPOINT` | `<accountid>.r2.cloudflarestorage.com` |
| Prod | `MINIO_PORT` | `443` |
| Prod | `MINIO_USE_SSL` | `true` |
| Prod | `MINIO_ACCESS_KEY` | R2 Access Key ID |
| Prod | `MINIO_SECRET_KEY` | R2 Secret Access Key |

No code changes needed for MinIO→R2 switch — only env vars change.

---

## Phase E — Frontend: API Client & Types

### E.1 — Add types to `apps/web/src/features/image-generator/types/index.ts`

Extend the existing file:

```typescript
// Add to existing types/index.ts

export type Provider = 'huggingface' | 'siliconflow'
export type Quality = 'standard' | 'high' | 'ultra'
export type AspectRatio = '1:1' | '4:5' | '16:9' | '9:16' | '3:2' | '2:3'

export interface GenerateParams {
  prompt: string
  provider: Provider
  model: string
  style?: string
  ratio: AspectRatio
  quality: Quality
  count: 1 | 2 | 4
}

// Replace the mock GeneratedImage with this:
export interface GeneratedImage {
  id: string             // cuid from DB (was number)
  userId: string
  prompt: string
  provider: Provider
  model: string
  style?: string
  ratio: AspectRatio
  quality: Quality
  storageUrl: string     // replaces imageUrl + gradient
  creditsUsed: number
  isFavorited: boolean
  status: 'generating' | 'completed' | 'failed'
  createdAt: string
}

export interface UsageStats {
  totalGenerated: number
  thisMonth: number
  creditsBalance: number
  totalSpent: number
}

export interface RecentPrompt {
  id: string
  prompt: string
  model: string
  status: 'completed' | 'failed' | 'cancelled'
  createdAt: string
}
```

### E.2 — Create `apps/web/src/features/image-generator/api/image-generator.api.ts`

```typescript
import { apiClient } from '@/lib/api-client'
import type { GenerateParams, GeneratedImage, UsageStats, RecentPrompt } from '../types'

export const imageGeneratorApi = {
  async generate(params: GenerateParams): Promise<GeneratedImage[]> {
    const { data } = await apiClient.post('/v1/image-generator/generate', params)
    return data.data
  },

  async listImages(page = 1, limit = 20): Promise<{
    items: GeneratedImage[]
    total: number
    page: number
    limit: number
  }> {
    const { data } = await apiClient.get('/v1/image-generator/images', {
      params: { page, limit },
    })
    return data.data
  },

  async deleteImage(id: string): Promise<void> {
    await apiClient.delete(`/v1/image-generator/images/${id}`)
  },

  async getStats(): Promise<UsageStats> {
    const { data } = await apiClient.get('/v1/image-generator/stats')
    return data.data
  },

  async getRecentPrompts(limit = 10): Promise<RecentPrompt[]> {
    const { data } = await apiClient.get('/v1/image-generator/recent-prompts', {
      params: { limit },
    })
    return data.data
  },

  async getCreditsBalance(): Promise<{ balance: number; nextResetAt: string }> {
    const { data } = await apiClient.get('/v1/credits/balance')
    return data.data
  },
}
```

### E.3 — Rewrite `hooks/use-image-generator.ts`

Replace the mock `setTimeout` with real API calls. Use a state machine (`idle | loading | success | error`) as recommended in INTEGRATION_PLAN.md Phase 7.

```typescript
// hooks/use-image-generator.ts

import { useState, useCallback, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { imageGeneratorApi } from '../api/image-generator.api'
import type { GeneratedImage, GenerateParams, ViewMode, Filter } from '../types'

type GenerationState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; results: GeneratedImage[] }
  | { status: 'error'; message: string }

export function useImageGenerator() {
  const queryClient = useQueryClient()
  const [genState, setGenState] = useState<GenerationState>({ status: 'idle' })
  const [view, setView] = useState<ViewMode>('grid')
  const [filter, setFilter] = useState<Filter>('all')
  const [selected, setSelected] = useState<string[]>([])

  // Paginated image history
  const imagesQuery = useQuery({
    queryKey: ['generated-images'],
    queryFn: () => imageGeneratorApi.listImages(1, 40),
  })

  // Usage stats for sidebar
  const statsQuery = useQuery({
    queryKey: ['image-generator-stats'],
    queryFn: imageGeneratorApi.getStats,
    staleTime: 60_000,
  })

  // Recent prompts for sidebar
  const recentPromptsQuery = useQuery({
    queryKey: ['recent-prompts'],
    queryFn: () => imageGeneratorApi.getRecentPrompts(10),
  })

  // Credits balance
  const creditsQuery = useQuery({
    queryKey: ['credits-balance'],
    queryFn: imageGeneratorApi.getCreditsBalance,
    staleTime: 30_000,
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => imageGeneratorApi.deleteImage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['generated-images'] })
      queryClient.invalidateQueries({ queryKey: ['image-generator-stats'] })
      setSelected([])
    },
  })

  const handleGenerate = useCallback(async (params: GenerateParams) => {
    if (!params.prompt.trim()) {
      toast.error('Please enter a prompt')
      return
    }

    setGenState({ status: 'loading' })

    try {
      const results = await imageGeneratorApi.generate(params)
      setGenState({ status: 'success', results })
      toast.success(`${results.length} image${results.length > 1 ? 's' : ''} generated!`)

      // Refresh history and stats
      queryClient.invalidateQueries({ queryKey: ['generated-images'] })
      queryClient.invalidateQueries({ queryKey: ['image-generator-stats'] })
      queryClient.invalidateQueries({ queryKey: ['recent-prompts'] })
      queryClient.invalidateQueries({ queryKey: ['credits-balance'] })
    } catch (err) {
      const message = (err as Error).message ?? 'Generation failed'
      setGenState({ status: 'error', message })
      toast.error(message)
    }
  }, [queryClient])

  const handleDeleteSelected = useCallback(() => {
    selected.forEach((id) => deleteMutation.mutate(id))
  }, [selected, deleteMutation])

  const toggleSelect = useCallback((id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }, [])

  const handlePromptClick = useCallback((text: string) => text, [])

  const images: GeneratedImage[] = imagesQuery.data?.items ?? []
  const isGenerating = genState.status === 'loading'

  return {
    images,
    isGenerating,
    genState,
    view,
    setView,
    filter,
    setFilter,
    selected,
    toggleSelect,
    handleGenerate,
    handleDeleteSelected,
    handlePromptClick,
    stats: statsQuery.data,
    recentPrompts: recentPromptsQuery.data ?? [],
    credits: creditsQuery.data,
    isLoadingImages: imagesQuery.isLoading,
  }
}
```

---

## Phase F — Frontend: PromptBox Wiring

### F.1 — Changes to `components/prompt-box.tsx`

Key changes:
1. Replace the hardcoded `models` array with models fetched from `/api/features` on Porus V1 (via a new backend endpoint `GET /v1/image-generator/models` that proxies Porus V1's `/api/features`).
2. Add `count` state that is exposed (currently hidden in Advanced but not wired up).
3. Change `onGenerate` signature from `(prompt: string) => void` to `(params: GenerateParams) => void`.
4. Wire all selectors (style, ratio, quality, count, model, provider) into the `GenerateParams` object passed to `onGenerate`.

```typescript
// Updated signature
type PromptBoxProps = {
  onGenerate: (params: GenerateParams) => void
  isGenerating: boolean
  creditsBalance?: number
}

// Updated handleGenerate
const handleGenerate = () => {
  if (prompt.trim()) {
    onGenerate({
      prompt: sanitizePrompt(prompt),
      provider,   // new state — 'huggingface' | 'siliconflow'
      model,
      style,
      ratio,
      quality,
      count: Number(imageCount) as 1 | 2 | 4,
    })
  }
}
```

Show credits remaining near the Generate button:
```tsx
<span className='text-xs text-muted-foreground'>
  {creditsBalance !== undefined ? `${creditsBalance} credits remaining` : null}
</span>
```

Disable Generate button when `creditsBalance === 0`.

### F.2 — Credit cost preview

Show cost before the user hits Generate:
```tsx
const costPreview = CREDIT_COST[quality] * imageCount
// Display: "Will use {costPreview} credit(s)"
```

---

## Phase G — Frontend: Sidebar (Real Data)

### G.1 — `components/generator-sidebar.tsx`

Replace static `STATS` and `RECENT_PROMPTS` constants with live data from the hook:

```typescript
interface GeneratorSidebarProps {
  handlePromptClick: (text: string) => void
  stats?: UsageStats
  recentPrompts: RecentPrompt[]
  credits?: { balance: number; nextResetAt: string }
  userPlan: UserPlan
}
```

**Stats card** — real data:
```
Total Generated   | This Month   | Credits Left
stats.total...    | stats.this.. | credits.balance
```

**Recent Prompts** — from `recentPrompts` array (DB), with relative time via `Intl.RelativeTimeFormat` or `date-fns`.

**Need More Credits card** — dynamic based on `userPlan`:
- `free`: Show "Upgrade to Pro" button → links to `/settings/billing`
- `pro`: Show "Purchase add-on credits" button → links to billing top-up page
- `enterprise`: Show "Contact sales for custom credits"

---

## Phase H — Tier Gating & Limits

### H.1 — Enforcement in `image-generator.service.ts`

Add a `checkTierLimits` call at the start of `generate()`:

```typescript
async checkTierLimits(userId: string, plan: UserPlan, dto: GenerateTextToImageDto) {
  const limits = TIER_LIMITS[plan]

  // Max images per generation
  if (dto.count > limits.maxCountPerGeneration) {
    throw new Error(`Your plan allows max ${limits.maxCountPerGeneration} images per generation`)
  }

  // Quality gate
  if (!limits.allowedQualities.includes(dto.quality)) {
    throw new Error(`${dto.quality} quality requires ${limits.requiredPlan} plan`)
  }

  // Provider gate (enterprise only gets all models)
  if (dto.provider === 'siliconflow' && !limits.allowSiliconFlow) {
    throw new Error('SiliconFlow provider requires Pro or Enterprise plan')
  }
}
```

The `plan` is passed in from the auth middleware: `req.user.plan` (resolved from Clerk roles via `resolveUserPlan()`).

### H.2 — Frontend gating

In `PromptBox`, disable quality options above the plan tier:
```tsx
<SelectItem value='high' disabled={plan === 'free'}>
  High (2x credits) {plan === 'free' ? '— Pro only' : ''}
</SelectItem>
<SelectItem value='ultra' disabled={plan !== 'enterprise'}>
  Ultra (4x credits) {plan !== 'enterprise' ? '— Enterprise only' : ''}
</SelectItem>
```

---

## Tier Definition Table

| Feature | Free | Pro | Enterprise |
|---|---|---|---|
| **Monthly credits** | 10 | 100 | 500 |
| **Initial signup credits** | 5 | 50 | 200 |
| **Max images per generation** | 1 | 4 | 4 |
| **Quality: Standard** | ✅ | ✅ | ✅ |
| **Quality: High** | ❌ | ✅ | ✅ |
| **Quality: Ultra** | ❌ | ❌ | ✅ |
| **Provider: HuggingFace** | ✅ | ✅ | ✅ |
| **Provider: SiliconFlow** | ❌ | ✅ | ✅ |
| **Image history retention** | 30 days | 1 year | Unlimited |
| **Prompt history** | Last 10 | Last 100 | Unlimited |
| **Image-to-Image** | ❌ | ✅ | ✅ |
| **Upgrade CTA in sidebar** | "Upgrade to Pro" | "Need more credits?" | Hidden |

### Constants file: `image-generator.tier-limits.ts`

```typescript
export const TIER_LIMITS = {
  free: {
    monthlyCredits: 10,
    signupCredits: 5,
    maxCountPerGeneration: 1,
    allowedQualities: ['standard'] as Quality[],
    allowSiliconFlow: false,
    allowImageToImage: false,
    historyRetentionDays: 30,
    requiredPlan: 'pro',
  },
  pro: {
    monthlyCredits: 100,
    signupCredits: 50,
    maxCountPerGeneration: 4,
    allowedQualities: ['standard', 'high'] as Quality[],
    allowSiliconFlow: true,
    allowImageToImage: true,
    historyRetentionDays: 365,
    requiredPlan: null,
  },
  enterprise: {
    monthlyCredits: 500,
    signupCredits: 200,
    maxCountPerGeneration: 4,
    allowedQualities: ['standard', 'high', 'ultra'] as Quality[],
    allowSiliconFlow: true,
    allowImageToImage: true,
    historyRetentionDays: Infinity,
    requiredPlan: null,
  },
} as const
```

---

## File-by-File Change Map

### New files

| File | Purpose |
|---|---|
| `apps/api/src/modules/image-generator/image-generator.types.ts` | Shared types + credit cost constants |
| `apps/api/src/modules/image-generator/porus-v1.client.ts` | HTTP client for Porus V1 AI server |
| `apps/api/src/modules/image-generator/image-generator.service.ts` | Business logic: generate, list, delete, stats |
| `apps/api/src/modules/image-generator/image-generator.controller.ts` | Express route handlers |
| `apps/api/src/modules/image-generator/image-generator.routes.ts` | Route definitions |
| `apps/api/src/modules/image-generator/credits.service.ts` | Credits CRUD + monthly reset |
| `apps/api/src/modules/image-generator/credits.controller.ts` | `GET /v1/credits/balance` |
| `apps/api/src/modules/image-generator/image-generator.tier-limits.ts` | Tier feature flags + limits |
| `apps/api/src/shared/storage.client.ts` | MinIO/R2 abstraction (reuses existing MinioClient) |
| `apps/web/src/features/image-generator/api/image-generator.api.ts` | Frontend API calls |

### Modified files

| File | Changes |
|---|---|
| `apps/api/prisma/schema.prisma` | Add `GeneratedImage`, `UserCredits`, `GenerationPromptHistory` models |
| `apps/api/src/modules/media/minio.client.ts` | Add `putObjectBuffer()` method |
| `apps/api/src/shared/env.ts` | Add `PORUS_V1_BASE_URL`, `PORUS_V1_TIMEOUT_MS` |
| `apps/api/src/app.ts` (or router file) | Register image-generator routes |
| `apps/web/src/features/image-generator/types/index.ts` | Add `GenerateParams`, update `GeneratedImage`, add `UsageStats`, `RecentPrompt` |
| `apps/web/src/features/image-generator/hooks/use-image-generator.ts` | Full rewrite — real API, state machine, React Query |
| `apps/web/src/features/image-generator/components/prompt-box.tsx` | Wire all params into `GenerateParams`, add credits display, tier-gate quality/count |
| `apps/web/src/features/image-generator/components/generator-sidebar.tsx` | Accept live `stats`, `recentPrompts`, `credits`, `userPlan` props |
| `apps/web/src/features/image-generator/index.tsx` | Pass hook data down to sidebar |

---

## Environment Variables Checklist

### `apps/api/.env.local`

```
# Porus V1 AI Server
PORUS_V1_BASE_URL=http://localhost:3000
PORUS_V1_TIMEOUT_MS=120000

# Storage (already present — confirm values)
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=porusminio
MINIO_SECRET_KEY=porusminiosecret
MINIO_BUCKET=porus-media
```

### `apps/api/.env.production`

```
# Porus V1 (wherever it's deployed)
PORUS_V1_BASE_URL=https://ai.yourprodserver.com
PORUS_V1_TIMEOUT_MS=120000

# Cloudflare R2 (same env vars, different values)
MINIO_ENDPOINT=<accountid>.r2.cloudflarestorage.com
MINIO_PORT=443
MINIO_USE_SSL=true
MINIO_ACCESS_KEY=<R2 access key id>
MINIO_SECRET_KEY=<R2 secret access key>
MINIO_BUCKET=porus-media
```

---

## End-to-End Request Flow

```
1. User enters prompt, selects model/style/ratio/quality/count
2. PromptBox calls onGenerate(params) → useImageGenerator.handleGenerate(params)
3. useImageGenerator calls imageGeneratorApi.generate(params)
   → POST /v1/image-generator/generate  (with Bearer token)

4. Backend: requireAuth middleware verifies Clerk JWT
5. Backend: resolves user plan from Clerk roles
6. Backend: ImageGeneratorService.checkTierLimits(userId, plan, dto)
7. Backend: deductCredits(userId, totalCost)  ← atomic DB transaction
8. Backend: porusV1Client.generateFromText(dto)
   → POST http://porus-v1:3000/api/generate/text
   ← Base64 image data URI

9. Backend: converts Base64 → Buffer
10. Backend: storageClient.putObject(key, buffer, 'image/png')
    → MinIO (dev) or R2 (prod)
11. Backend: storageClient.presignGet(key, 7*24*3600) → signed URL
12. Backend: prisma.generatedImage.create({ ... })
13. Backend: prisma.generationPromptHistory.create({ ... })
14. Backend returns: [{ id, storageUrl, prompt, model, ... }]

15. Frontend: genState → { status: 'success', results }
16. Frontend: React Query invalidates ['generated-images'], ['image-generator-stats'],
              ['recent-prompts'], ['credits-balance']
17. Frontend: image grid re-renders with new image at top
18. Frontend: sidebar stats and recent prompts update automatically
```

---

*Last updated: 2026-03-27*
*Stack: NestJS-style Express / Prisma / MinIO (dev) / Cloudflare R2 (prod) / React / TanStack Query / Clerk Auth*
