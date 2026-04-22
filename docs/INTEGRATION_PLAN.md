# Porus V1 — Integration Plan

A comprehensive, production-grade guide for integrating the Porus V1 AI Image Generation API into any client application.

---

## Table of Contents

1. [Overview](#1-overview)
2. [Prerequisites](#2-prerequisites)
3. [API Contract Reference](#3-api-contract-reference)
4. [Architecture Principles](#4-architecture-principles)
5. [Phase 1 — Environment & Configuration](#phase-1--environment--configuration)
6. [Phase 2 — API Client Layer](#phase-2--api-client-layer)
7. [Phase 3 — Text-to-Image Integration](#phase-3--text-to-image-integration)
8. [Phase 4 — Image-to-Image Integration](#phase-4--image-to-image-integration)
9. [Phase 5 — Error Handling Strategy](#phase-5--error-handling-strategy)
10. [Phase 6 — Response Handling & Image Display](#phase-6--response-handling--image-display)
11. [Phase 7 — State Management](#phase-7--state-management)
12. [Phase 8 — Security Hardening](#phase-8--security-hardening)
13. [Phase 9 — Performance Optimizations](#phase-9--performance-optimizations)
14. [Phase 10 — Testing Strategy](#phase-10--testing-strategy)
15. [Checklist](#checklist)

---

## 1. Overview

### What is Porus V1?

Porus V1 is a Node.js/Express REST API (TypeScript) that provides:

| Feature | Endpoint | Provider Options |
|---|---|---|
| Text-to-Image generation | `POST /api/generate/text` | `huggingface`, `siliconflow` |
| Image-to-Image transformation | `POST /api/generate/image` | `huggingface`, `siliconflow` |
| Feature & model discovery | `GET /api/features` | — |
| Health check | `GET /health` | — |

### Key Characteristics to Design Around

- **Slow responses**: AI generation takes 5–120 seconds. Your UI **must** handle async loading states.
- **Large payloads**: Responses include Base64-encoded images (`data:image/png;base64,...`). Do not block the main thread while decoding.
- **No built-in auth**: The server has no per-request authentication. You must secure your own path to the API.
- **Two response forms**: Every image comes back as both a `url` (Base64 inline) and a `fileUrl` (static file path like `/outputs/filename.png`). Pick one and be consistent.
- **File uploads are multipart**: Image-to-image requires `multipart/form-data`, not JSON.

---

## 2. Prerequisites

### Porus V1 Server

| Requirement | Value |
|---|---|
| Runtime | Node.js 18+ with pnpm |
| Default port | `3000` |
| Environment variables | `HF_API_TOKEN`, `SILICONFLOW_API_KEY`, `ALLOWED_ORIGINS`, `PORT` |
| CORS | Your app's origin must be in `ALLOWED_ORIGINS` |

### Your Application

Before starting integration, confirm:

- [ ] You can make HTTP requests (fetch, axios, URLSession, Retrofit, etc.)
- [ ] You can render images from Base64 strings **or** from a URL
- [ ] You can handle `multipart/form-data` file uploads
- [ ] You have a place to store the Porus V1 base URL securely (not hardcoded)
- [ ] Porus V1 is running and accessible from your app's network

---

## 3. API Contract Reference

This is the single source of truth for all requests and responses. Your integration must conform to this contract exactly.

### 3.1 Health Check

```
GET /health
```

**Response 200**
```json
{
  "status": "ok",
  "timestamp": "2026-03-27T00:00:00.000Z"
}
```

Use this endpoint as a readiness probe before showing generation UI.

---

### 3.2 Feature Discovery

```
GET /api/features
```

**Response 200**
```json
{
  "features": {
    "textToImage": true,
    "imageToImage": true
  },
  "providers": {
    "huggingface": {
      "textToImage": ["stabilityai/stable-diffusion-xl-base-1.0", "..."],
      "imageToImage": ["stabilityai/stable-diffusion-xl-base-1.0", "..."]
    },
    "siliconflow": {
      "textToImage": ["black-forest-labs/FLUX.1-schnell", "..."],
      "imageToImage": ["black-forest-labs/FLUX.1-dev"]
    }
  }
}
```

Call this once on app load and cache the result. Use it to build provider and model picker UI dynamically instead of hardcoding model names.

---

### 3.3 Text-to-Image

```
POST /api/generate/text
Content-Type: application/json
```

**Request Body**

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| `prompt` | string | **Yes** | — | Describe the image |
| `provider` | string | No | `"huggingface"` | `"huggingface"` or `"siliconflow"` |
| `model` | string | No | Provider default | Must match a model from `/api/features` |
| `width` | number | No | 1024 | SiliconFlow only |
| `height` | number | No | 1024 | SiliconFlow only |

```json
{
  "prompt": "A cyberpunk city at night, neon lights, 8k, photorealistic",
  "provider": "siliconflow",
  "model": "black-forest-labs/FLUX.1-schnell",
  "width": 1024,
  "height": 1024
}
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "url": "data:image/png;base64,iVBOR...",
    "fileUrl": "/outputs/generated-1711510200000.png",
    "filename": "generated-1711510200000.png",
    "provider": "huggingface"
  }
}
```

**Response 400** (missing prompt)
```json
{
  "success": false,
  "error": "Prompt is required"
}
```

**Response 500** (all models failed / API error)
```json
{
  "success": false,
  "error": "Failed to generate image via HF..."
}
```

---

### 3.4 Image-to-Image

```
POST /api/generate/image
Content-Type: multipart/form-data
```

**Form Fields**

| Field | Type | Required | Notes |
|---|---|---|---|
| `image` | File | **Yes** | jpeg/jpg/png/webp, max 10 MB |
| `prompt` | string | No | Transformation description |
| `provider` | string | No | `"huggingface"` or `"siliconflow"` |
| `model` | string | No | Must match a model from `/api/features` |
| `strength` | string | No | `0.0`–`1.0`, HF only, default `"0.7"` |

**Response 200** — same shape as Text-to-Image response above.

**Response 400** (no image)
```json
{
  "success": false,
  "error": "Image file is required"
}
```

---

### 3.5 Canonical Error Shape

Every error response follows:
```json
{
  "success": false,
  "error": "<human readable message>"
}
```

Every success response follows:
```json
{
  "success": true,
  "data": { ... }
}
```

Design your client types/interfaces around this contract, not around what you think the server might return.

---

## 4. Architecture Principles

Apply these principles across all phases below.

### 4.1 Single Responsibility

Each module does exactly one thing:
- **Config module** → holds base URL, timeouts, defaults
- **API client module** → makes raw HTTP calls, nothing else
- **Service/use-case module** → composes API calls with business logic
- **UI layer** → renders state, never touches fetch/axios directly

### 4.2 Dependency Inversion

Your UI does not depend on `fetch`. It depends on an interface. The interface is backed by a real implementation (and a mock during tests).

```typescript
// Interface your UI depends on
interface ImageGenerationService {
  generateFromText(params: TextToImageParams): Promise<GenerationResult>;
  generateFromImage(params: ImageToImageParams): Promise<GenerationResult>;
}
```

### 4.3 Fail Fast at the Boundary

Validate all parameters **before** making a network call. Do not let invalid requests reach the server.

### 4.4 Never Block the UI

All network calls are async. Never `await` inside a render function or a synchronous pipeline. Always use loading states.

### 4.5 DRY — One Base URL

The Porus V1 base URL exists in exactly one place (an environment config). Never hardcode it anywhere else.

### 4.6 Design for Failure

Assume any request can fail. Every code path has a defined error state. Never assume `success: true`.

---

## 5. Phase 1 — Environment & Configuration

**Goal:** A single configuration module that the rest of the app imports.

### Step 1.1 — Add the base URL to your environment config

**.env (or equivalent)**
```
PORUS_V1_BASE_URL=http://localhost:3000
PORUS_V1_TIMEOUT_MS=120000
```

For React Native / Expo:
```
EXPO_PUBLIC_PORUS_V1_BASE_URL=http://localhost:3000
```

For mobile pointing to a LAN server:
```
EXPO_PUBLIC_PORUS_V1_BASE_URL=http://192.168.x.x:3000
```

### Step 1.2 — Create a typed config module

```typescript
// config/porus.config.ts

export const porusConfig = {
  baseUrl: process.env.PORUS_V1_BASE_URL ?? 'http://localhost:3000',
  timeoutMs: parseInt(process.env.PORUS_V1_TIMEOUT_MS ?? '120000'),
  defaults: {
    provider: 'huggingface' as const,
    width: 1024,
    height: 1024,
    strength: 0.7,
  },
} as const;
```

### Step 1.3 — Add CORS origin on the Porus V1 server

In the Porus V1 `.env`, add your app's dev origin:
```
ALLOWED_ORIGINS=http://localhost:8081,http://localhost:3001
```

For production, replace with your real domain:
```
ALLOWED_ORIGINS=https://yourapp.com
```

---

## 6. Phase 2 — API Client Layer

**Goal:** A raw HTTP client that speaks the Porus V1 API contract. No business logic here.

### Step 2.1 — Define shared types

```typescript
// types/porus.types.ts

export type Provider = 'huggingface' | 'siliconflow';

export interface GenerationResult {
  url: string;        // Base64 data URI
  fileUrl: string;    // Static file path, e.g. "/outputs/generated-xxx.png"
  filename: string;
  provider: Provider;
}

export interface PORUSResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface TextToImageParams {
  prompt: string;
  provider?: Provider;
  model?: string;
  width?: number;
  height?: number;
}

export interface ImageToImageParams {
  image: File | Blob;
  prompt?: string;
  provider?: Provider;
  model?: string;
  strength?: number;  // 0.0 – 1.0, HuggingFace only
}

export interface ProviderModels {
  textToImage: string[];
  imageToImage: string[];
}

export interface FeaturesResponse {
  features: { textToImage: boolean; imageToImage: boolean };
  providers: { huggingface: ProviderModels; siliconflow: ProviderModels };
}
```

### Step 2.2 — Build the HTTP client

```typescript
// services/porus.client.ts

import { porusConfig } from '../config/porus.config';
import type {
  PORUSResponse,
  GenerationResult,
  TextToImageParams,
  ImageToImageParams,
  FeaturesResponse,
} from '../types/porus.types';

class PORUSApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'PORUSApiError';
  }
}

async function request<T>(
  path: string,
  options: RequestInit,
): Promise<PORUSResponse<T>> {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    porusConfig.timeoutMs,
  );

  try {
    const res = await fetch(`${porusConfig.baseUrl}${path}`, {
      ...options,
      signal: controller.signal,
    });

    const body: PORUSResponse<T> = await res.json();

    if (!res.ok || !body.success) {
      throw new PORUSApiError(
        res.status,
        body.error ?? `HTTP ${res.status}`,
      );
    }

    return body;
  } catch (err) {
    if (err instanceof PORUSApiError) throw err;
    if ((err as Error).name === 'AbortError') {
      throw new PORUSApiError(408, 'Request timed out');
    }
    throw new PORUSApiError(0, (err as Error).message ?? 'Network error');
  } finally {
    clearTimeout(timer);
  }
}

export const porusClient = {
  async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${porusConfig.baseUrl}/health`);
      const body = await res.json();
      return body.status === 'ok';
    } catch {
      return false;
    }
  },

  async getFeatures(): Promise<FeaturesResponse> {
    const res = await request<FeaturesResponse>('/api/features', {
      method: 'GET',
    });
    return res.data!;
  },

  async generateFromText(
    params: TextToImageParams,
  ): Promise<GenerationResult> {
    const res = await request<GenerationResult>('/api/generate/text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: params.prompt,
        provider: params.provider ?? porusConfig.defaults.provider,
        model: params.model,
        width: params.width ?? porusConfig.defaults.width,
        height: params.height ?? porusConfig.defaults.height,
      }),
    });
    return res.data!;
  },

  async generateFromImage(
    params: ImageToImageParams,
  ): Promise<GenerationResult> {
    // Validate before touching the network
    if (!params.image) throw new Error('Image is required');

    const form = new FormData();
    form.append('image', params.image);
    if (params.prompt) form.append('prompt', params.prompt);
    if (params.provider) form.append('provider', params.provider);
    if (params.model) form.append('model', params.model);
    if (params.strength != null) {
      form.append('strength', String(params.strength));
    }

    const res = await request<GenerationResult>('/api/generate/image', {
      method: 'POST',
      // Do NOT set Content-Type header manually for multipart
      // The browser sets it automatically with the correct boundary
      body: form,
    });
    return res.data!;
  },
};
```

> **Critical:** Never set `Content-Type: multipart/form-data` manually when using `FormData`. The browser/runtime sets it automatically and includes the required `boundary`. Setting it manually will break the upload.

---

## 7. Phase 3 — Text-to-Image Integration

**Goal:** Connect a prompt input field to the `generateFromText` API call.

### Step 3.1 — Input validation (before hitting the network)

```typescript
function validateTextToImageInput(prompt: string): string | null {
  if (!prompt || prompt.trim().length === 0) {
    return 'Please enter a prompt';
  }
  if (prompt.trim().length > 1000) {
    return 'Prompt must be under 1000 characters';
  }
  return null; // valid
}
```

### Step 3.2 — React hook example

```typescript
// hooks/useTextToImage.ts

import { useState, useCallback } from 'react';
import { porusClient } from '../services/porus.client';
import type { GenerationResult, TextToImageParams } from '../types/porus.types';

interface UseTextToImageState {
  isLoading: boolean;
  result: GenerationResult | null;
  error: string | null;
}

export function useTextToImage() {
  const [state, setState] = useState<UseTextToImageState>({
    isLoading: false,
    result: null,
    error: null,
  });

  const generate = useCallback(async (params: TextToImageParams) => {
    // Validate first
    if (!params.prompt?.trim()) {
      setState(s => ({ ...s, error: 'Prompt is required' }));
      return;
    }

    setState({ isLoading: true, result: null, error: null });

    try {
      const result = await porusClient.generateFromText(params);
      setState({ isLoading: false, result, error: null });
    } catch (err) {
      setState({
        isLoading: false,
        result: null,
        error: (err as Error).message,
      });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ isLoading: false, result: null, error: null });
  }, []);

  return { ...state, generate, reset };
}
```

### Step 3.3 — Minimum viable UI pattern

```tsx
function TextToImageScreen() {
  const [prompt, setPrompt] = useState('');
  const { isLoading, result, error, generate, reset } = useTextToImage();

  return (
    <View>
      <TextInput
        value={prompt}
        onChangeText={setPrompt}
        placeholder="Describe your image..."
        editable={!isLoading}
        multiline
      />

      <Button
        title={isLoading ? 'Generating...' : 'Generate'}
        onPress={() => generate({ prompt, provider: 'siliconflow' })}
        disabled={isLoading || !prompt.trim()}
      />

      {/* Loading state: show spinner, never block UI */}
      {isLoading && (
        <ActivityIndicator size="large" />
        <Text>This may take up to 2 minutes...</Text>
      )}

      {/* Error state */}
      {error && (
        <View>
          <Text style={styles.error}>{error}</Text>
          <Button title="Try Again" onPress={reset} />
        </View>
      )}

      {/* Success state */}
      {result && (
        <Image
          source={{ uri: result.url }}  // Base64 data URI
          style={styles.generatedImage}
        />
      )}
    </View>
  );
}
```

---

## 8. Phase 4 — Image-to-Image Integration

**Goal:** Let the user pick a source image and transform it.

### Step 4.1 — File size validation before upload

```typescript
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB — matches server config

function validateImageFile(file: File | { size: number; type: string }): string | null {
  if (file.size > MAX_FILE_BYTES) {
    return `Image must be smaller than 10 MB (current: ${(file.size / 1024 / 1024).toFixed(1)} MB)`;
  }
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return 'Only JPEG, PNG, and WebP images are supported';
  }
  return null;
}
```

### Step 4.2 — React hook example

```typescript
// hooks/useImageToImage.ts

import { useState, useCallback } from 'react';
import { porusClient } from '../services/porus.client';
import type { GenerationResult } from '../types/porus.types';

export function useImageToImage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const transform = useCallback(async (
    image: File | Blob,
    prompt?: string,
    options?: { provider?: 'huggingface' | 'siliconflow'; strength?: number },
  ) => {
    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const data = await porusClient.generateFromImage({
        image,
        prompt,
        provider: options?.provider ?? 'siliconflow',
        strength: options?.strength,
      });
      setResult(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { isLoading, result, error, transform };
}
```

### Step 4.3 — React Native image picker integration

```typescript
import * as ImagePicker from 'expo-image-picker';

async function pickAndTransform() {
  const picked = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.9,
  });

  if (picked.canceled) return;

  const asset = picked.assets[0];

  // Convert to Blob for FormData
  const response = await fetch(asset.uri);
  const blob = await response.blob();

  const validationError = validateImageFile({
    size: blob.size,
    type: blob.type || 'image/jpeg',
  });

  if (validationError) {
    setError(validationError);
    return;
  }

  await transform(blob, 'Make it look like a watercolor painting');
}
```

---

## 9. Phase 5 — Error Handling Strategy

**Goal:** Every failure has a user-friendly message and a recovery path.

### 5.1 Error Classification

| Error Type | Cause | User Message | Recovery |
|---|---|---|---|
| Validation | Empty prompt, invalid file | Show inline | Fix input |
| Network | Server unreachable, timeout | "Server unreachable. Check your connection." | Retry button |
| API 400 | Bad request (caught by server validation) | Show `error` from response | Fix input |
| API 500 | Model failure, API key issue | "Generation failed. Please try again." | Retry button |
| Timeout | Generation took > 2 min | "This is taking longer than expected." | Retry with different provider |
| File too large | > 10 MB upload | Show before upload | Compress/resize |

### 5.2 Retry logic

Only retry on transient failures (network errors, 5xx). Never retry on 4xx.

```typescript
async function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 2,
  delayMs = 1500,
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const e = err as { statusCode?: number; message: string };
      // Do not retry on client errors
      if (e.statusCode && e.statusCode >= 400 && e.statusCode < 500) throw err;

      lastError = err as Error;
      if (attempt < maxAttempts) {
        await new Promise(r => setTimeout(r, delayMs * attempt));
      }
    }
  }

  throw lastError!;
}
```

### 5.3 Provider fallback

If the primary provider fails, try the secondary automatically:

```typescript
async function generateWithFallback(params: TextToImageParams): Promise<GenerationResult> {
  const providers: Provider[] = ['siliconflow', 'huggingface'];

  for (const provider of providers) {
    try {
      return await porusClient.generateFromText({ ...params, provider });
    } catch (err) {
      console.warn(`Provider ${provider} failed, trying next...`, err);
    }
  }

  throw new Error('All providers failed. Please try again later.');
}
```

---

## 10. Phase 6 — Response Handling & Image Display

**Goal:** Display generated images correctly, handle large Base64 payloads safely.

### 6.1 Choose a consistent image source strategy

| Strategy | When to Use | Notes |
|---|---|---|
| `result.url` (Base64) | Offline use, no server dependency | Large payload, decode on client |
| `result.fileUrl` (static path) | Web apps where Porus V1 is accessible | Lightweight, requires CORS |

For web apps:
```typescript
const imageSrc = `${porusConfig.baseUrl}${result.fileUrl}`;
// e.g. http://localhost:3000/outputs/generated-1711510200000.png
```

For mobile apps (React Native):
```typescript
// Always use Base64 (file URL requires cross-origin setup)
const imageSrc = result.url; // data:image/png;base64,...
```

### 6.2 Display the image

**React Native:**
```tsx
<Image
  source={{ uri: result.url }}
  style={{ width: '100%', aspectRatio: 1 }}
  resizeMode="contain"
  onError={() => setError('Failed to display image')}
/>
```

**React Web:**
```tsx
<img
  src={result.url}
  alt="AI Generated"
  style={{ maxWidth: '100%' }}
  onError={() => setError('Failed to display image')}
/>
```

### 6.3 Save / share the image (React Native)

```typescript
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

async function saveToGallery(base64DataUri: string) {
  // Strip the data URI prefix
  const base64 = base64DataUri.replace(/^data:image\/\w+;base64,/, '');
  const fileUri = `${FileSystem.cacheDirectory}generated_${Date.now()}.png`;

  await FileSystem.writeAsStringAsync(fileUri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const { status } = await MediaLibrary.requestPermissionsAsync();
  if (status !== 'granted') throw new Error('Media library permission denied');

  await MediaLibrary.saveToLibraryAsync(fileUri);
}
```

---

## 11. Phase 7 — State Management

**Goal:** Track loading, results, history, and models consistently across the app.

### 7.1 Generation state machine

Map generation to explicit states, not boolean flags:

```typescript
type GenerationState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; result: GenerationResult }
  | { status: 'error'; message: string };
```

This eliminates impossible states like `isLoading: true` and `error: "something"` being true simultaneously.

### 7.2 Available models (feature discovery cache)

```typescript
// store/features.store.ts

let cachedFeatures: FeaturesResponse | null = null;

export async function getFeatures(): Promise<FeaturesResponse> {
  if (cachedFeatures) return cachedFeatures;
  cachedFeatures = await porusClient.getFeatures();
  return cachedFeatures;
}

export function getModelsForProvider(
  provider: Provider,
  type: 'textToImage' | 'imageToImage',
): string[] {
  return cachedFeatures?.providers[provider][type] ?? [];
}
```

### 7.3 Generation history (optional)

Store recent results so users can revisit without regenerating:

```typescript
interface HistoryEntry {
  id: string;
  createdAt: number;
  prompt: string;
  provider: Provider;
  model?: string;
  result: GenerationResult;
}

// Use AsyncStorage (React Native) or localStorage (web) for persistence
```

---

## 12. Phase 8 — Security Hardening

**Goal:** Prevent misuse, credential exposure, and input injection.

### 8.1 Never expose API keys on the client

The HuggingFace and SiliconFlow API keys live **only** on the Porus V1 server, never in your frontend app or mobile bundle. This is already handled by design — your client only calls Porus V1, which holds the actual keys.

### 8.2 Add a proxy layer if Porus V1 is public

If your Porus V1 instance is internet-accessible, add a lightweight authentication layer:

**Option A — Simple shared secret header (quick)**

On the server side, add middleware:
```typescript
// In porus_v1/src/middleware/apiKey.ts
app.use((req, res, next) => {
  const key = req.headers['x-api-key'];
  if (key !== process.env.CLIENT_API_KEY) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  next();
});
```

On the client side:
```typescript
headers: {
  'Content-Type': 'application/json',
  'X-Api-Key': process.env.PORUS_CLIENT_KEY,
}
```

**Option B — JWT / OAuth (production-grade)**

Add Supabase/Clerk/Auth0 token verification on Porus V1 and pass the user's JWT from your client.

### 8.3 Sanitize prompt input

```typescript
function sanitizePrompt(input: string): string {
  return input
    .trim()
    .slice(0, 1000)          // Enforce max length
    .replace(/[<>]/g, '');   // Strip angle brackets (not needed by the API)
}
```

### 8.4 File validation before upload

Always validate on the client before sending (saves bandwidth and gives instant feedback):
- Enforce file type: `jpeg`, `jpg`, `png`, `webp`
- Enforce file size: ≤ 10 MB
- Do not trust the file extension alone — check `file.type`

---

## 13. Phase 9 — Performance Optimizations

### 9.1 Use SiliconFlow for fastest results

SiliconFlow's FLUX.1-schnell model typically responds in 5–15 seconds. HuggingFace's model chain can take 30–120 seconds (especially when models are cold). Default to SiliconFlow in production.

```typescript
// Best provider for speed
{ provider: 'siliconflow', model: 'black-forest-labs/FLUX.1-schnell' }

// Best provider for quality
{ provider: 'siliconflow', model: 'black-forest-labs/FLUX.1-dev' }
```

### 9.2 Show meaningful loading progress

Since you cannot get real progress from the server, fake meaningful stages in the UI:

```typescript
const LOADING_MESSAGES = [
  'Initializing model...',
  'Processing your prompt...',
  'Generating image...',
  'Almost done...',
];

// Cycle messages every ~15 seconds during loading
```

### 9.3 Debounce model/provider change events

If you offer live preview on input changes, debounce aggressively:
```typescript
const debouncedGenerate = useMemo(
  () => debounce(generate, 1000),
  [generate],
);
```

### 9.4 Cache the `/api/features` response

The available models do not change during a session. Fetch once on app initialization and cache:
```typescript
// In your app initialization
useEffect(() => {
  getFeatures().catch(console.error);
}, []);
```

### 9.5 Compress images before upload (image-to-image)

Large source images slow down both the upload and AI processing. Resize to max 1024×1024 before sending:

```typescript
// React Native with expo-image-manipulator
import * as ImageManipulator from 'expo-image-manipulator';

const resized = await ImageManipulator.manipulateAsync(
  imageUri,
  [{ resize: { width: 1024 } }],
  { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG },
);
```

---

## 14. Phase 10 — Testing Strategy

### 10.1 Unit tests — API client

Test your client in isolation using `msw` (Mock Service Worker) or a simple fetch mock:

```typescript
// __tests__/porus.client.test.ts

// Mock: success case
mockFetch.mockResolvedValueOnce({
  ok: true,
  json: async () => ({
    success: true,
    data: { url: 'data:image/png;base64,...', fileUrl: '/outputs/x.png', filename: 'x.png', provider: 'huggingface' },
  }),
});

const result = await porusClient.generateFromText({ prompt: 'a cat' });
expect(result.filename).toBe('x.png');

// Mock: error case
mockFetch.mockResolvedValueOnce({
  ok: false,
  status: 400,
  json: async () => ({ success: false, error: 'Prompt is required' }),
});

await expect(porusClient.generateFromText({ prompt: '' })).rejects.toThrow('Prompt is required');
```

### 10.2 Unit tests — validation

```typescript
test('rejects empty prompt', () => {
  expect(validateTextToImageInput('')).toBe('Please enter a prompt');
});

test('accepts valid prompt', () => {
  expect(validateTextToImageInput('A sunset over the ocean')).toBeNull();
});

test('rejects oversized file', () => {
  const fakeFile = { size: 11 * 1024 * 1024, type: 'image/jpeg' };
  expect(validateImageFile(fakeFile)).toMatch(/smaller than 10 MB/);
});
```

### 10.3 Integration tests — against real Porus V1

Run these against a local Porus V1 instance in your CI pipeline:

```typescript
// __tests__/integration/porus.integration.test.ts
// Requires Porus V1 running at localhost:3000

test('health check returns ok', async () => {
  const healthy = await porusClient.checkHealth();
  expect(healthy).toBe(true);
});

test('features endpoint lists models', async () => {
  const features = await porusClient.getFeatures();
  expect(features.providers.siliconflow.textToImage.length).toBeGreaterThan(0);
});
```

### 10.4 Manual smoke test checklist

Before shipping each release, verify:

- [ ] Text-to-image with HuggingFace provider returns a valid image
- [ ] Text-to-image with SiliconFlow provider returns a valid image
- [ ] Image-to-image with a JPEG source returns a valid image
- [ ] Empty prompt shows validation error (not a network call)
- [ ] Oversized image shows validation error before upload
- [ ] Error state shows retry button and retry works
- [ ] Generated image is saveable / shareable

---

## Checklist

Work through these in order. Each phase builds on the previous.

### Phase 1 — Config
- [ ] Porus V1 base URL in environment config only
- [ ] Your app's origin added to `ALLOWED_ORIGINS` on Porus V1
- [ ] Timeout configured (default: 120 000 ms)

### Phase 2 — API Client
- [ ] Shared response types defined (`PORUSResponse<T>`, `GenerationResult`)
- [ ] HTTP client with proper timeout and error wrapping
- [ ] `Content-Type` header NOT manually set for multipart requests

### Phase 3 — Text-to-Image
- [ ] Prompt validated before network call
- [ ] Loading state shown during generation
- [ ] Error state with retry on failure
- [ ] Image rendered from `result.url`

### Phase 4 — Image-to-Image
- [ ] File type validated before upload
- [ ] File size validated before upload (≤ 10 MB)
- [ ] FormData constructed correctly with all optional fields
- [ ] Source image preview shown before sending

### Phase 5 — Error Handling
- [ ] Every error has a user-visible message
- [ ] Every error has a recovery action (retry / fix input)
- [ ] Retry only on 5xx and network errors
- [ ] Provider fallback implemented

### Phase 6 — Response Handling
- [ ] Image displays correctly (Base64 or file URL)
- [ ] `onError` handler on Image component
- [ ] Save/share flow tested on device

### Phase 7 — State Management
- [ ] State machine with explicit statuses (idle / loading / success / error)
- [ ] Features cached after first fetch

### Phase 8 — Security
- [ ] No API keys in client bundle
- [ ] Prompt sanitized on client before sending
- [ ] Authentication middleware on Porus V1 if internet-accessible

### Phase 9 — Performance
- [ ] SiliconFlow as default provider
- [ ] Images resized to ≤ 1024px before upload
- [ ] `/api/features` fetched once and cached

### Phase 10 — Testing
- [ ] Unit tests for client (success + error cases)
- [ ] Unit tests for all validators
- [ ] Integration smoke test against local Porus V1
- [ ] Manual device test checklist passing

---

*Last updated: 2026-03-27*
*Porus V1 version analyzed: commit `38f8feeb`*
