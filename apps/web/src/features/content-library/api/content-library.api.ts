import { z } from 'zod'
import { getApiBaseUrl } from '@/lib/api-base-url'

const mediaAssetSchema = z.object({
  id: z.string(),
  userId: z.string(),
  key: z.string(),
  filename: z.string(),
  mimeType: z.string(),
  size: z.number(),
  width: z.number().nullable(),
  height: z.number().nullable(),
  durationSec: z.number().nullable(),
  bucketName: z.string(),
  status: z.enum(['UPLOADING', 'READY', 'DELETED']),
  createdAt: z.string(),
  updatedAt: z.string(),
  previewUrl: z.string().url().nullable().optional(),
})

const libraryItemSchema = z.object({
  id: z.string(),
  userId: z.string(),
  assetId: z.string(),
  assetIds: z.array(z.string()).optional().default([]),
  title: z.string().nullable().optional(),
  caption: z.string().nullable(),
  hashtags: z.array(z.string()),
  platforms: z.array(z.string()),
  status: z.enum(['DRAFT', 'SCHEDULED', 'POSTED', 'FAILED']),
  createdAt: z.string(),
  updatedAt: z.string(),
})

const listMediaResponseSchema = z.object({
  data: z.array(mediaAssetSchema),
})

const listLibraryResponseSchema = z.object({
  data: z.array(libraryItemSchema),
})

const presignResponseSchema = z.object({
  assetId: z.string(),
  presignedUrl: z.string().url(),
  key: z.string(),
})

const singleMediaResponseSchema = z.object({
  data: mediaAssetSchema,
})

const singleLibraryResponseSchema = z.object({
  data: libraryItemSchema,
})

const captionSuggestionSchema = z.object({
  style: z.string(),
  caption: z.string(),
})

const captionSuggestionsResponseSchema = z.object({
  suggestions: z.array(captionSuggestionSchema),
})

export type MediaAsset = z.infer<typeof mediaAssetSchema>
export type LibraryItem = z.infer<typeof libraryItemSchema>
export type CaptionSuggestion = z.infer<typeof captionSuggestionSchema>

async function throwIfNotOk(response: Response, fallbackMessage: string) {
  if (response.ok) return

  let message = fallbackMessage
  try {
    const payload = (await response.json()) as { message?: string; error?: string }
    if (typeof payload.message === 'string' && payload.message.trim().length > 0) {
      message = payload.message
    } else if (typeof payload.error === 'string' && payload.error.trim().length > 0) {
      message = payload.error
    }
  } catch {
    message = `${fallbackMessage} (${response.status})`
  }

  throw new Error(message)
}

function getAuthHeaders(userId: string, plan: 'free' | 'pro' | 'enterprise') {
  return {
    'Content-Type': 'application/json',
    'x-user-id': userId,
    'x-user-plan': plan,
  }
}

export async function listMediaAssets(userId: string, plan: 'free' | 'pro' | 'enterprise') {
  const url = new URL(`${getApiBaseUrl()}/v1/media`)
  const response = await fetch(url.toString(), {
    headers: getAuthHeaders(userId, plan),
  })

  await throwIfNotOk(response, 'Failed to fetch media assets')

  return listMediaResponseSchema.parse(await response.json())
}

export async function requestMediaPresign(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  payload: { filename: string; mimeType: string; size: number }
) {
  const response = await fetch(`${getApiBaseUrl()}/v1/media/presign`, {
    method: 'POST',
    headers: getAuthHeaders(userId, plan),
    body: JSON.stringify(payload),
  })

  await throwIfNotOk(response, 'Failed to create upload URL')

  return presignResponseSchema.parse(await response.json())
}

export async function uploadFileToPresignedUrl(
  presignedUrl: string,
  file: File,
  mimeType: string
) {
  const response = await fetch(presignedUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': mimeType,
    },
    body: file,
  })

  if (!response.ok) {
    throw new Error(`Failed to upload file to storage (${response.status})`)
  }
}

export async function confirmMediaUpload(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  assetId: string
) {
  const response = await fetch(`${getApiBaseUrl()}/v1/media/${encodeURIComponent(assetId)}/confirm`, {
    method: 'PATCH',
    headers: getAuthHeaders(userId, plan),
  })

  await throwIfNotOk(response, 'Failed to confirm media upload')

  return singleMediaResponseSchema.parse(await response.json())
}

export async function deleteMediaAsset(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  assetId: string
) {
  const response = await fetch(`${getApiBaseUrl()}/v1/media/${encodeURIComponent(assetId)}`, {
    method: 'DELETE',
    headers: getAuthHeaders(userId, plan),
  })

  await throwIfNotOk(response, 'Failed to delete media asset')
}

export async function listLibraryItems(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  filters?: { status?: 'DRAFT' | 'SCHEDULED' | 'POSTED' | 'FAILED'; platform?: string }
) {
  const url = new URL(`${getApiBaseUrl()}/v1/library`)

  if (filters?.status) {
    url.searchParams.set('status', filters.status)
  }

  if (filters?.platform) {
    url.searchParams.set('platform', filters.platform)
  }

  const response = await fetch(url.toString(), {
    headers: getAuthHeaders(userId, plan),
  })

  await throwIfNotOk(response, 'Failed to fetch library items')

  return listLibraryResponseSchema.parse(await response.json())
}

export async function createLibraryItem(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  payload: {
    assetId?: string
    assetIds?: string[]
    title?: string
    caption?: string
    hashtags?: string[]
    platforms: string[]
  }
) {
  const response = await fetch(`${getApiBaseUrl()}/v1/library`, {
    method: 'POST',
    headers: getAuthHeaders(userId, plan),
    body: JSON.stringify(payload),
  })

  await throwIfNotOk(response, 'Failed to create library item')

  return singleLibraryResponseSchema.parse(await response.json())
}

export async function updateLibraryItem(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  itemId: string,
  payload: {
    title?: string
    caption?: string
    hashtags?: string[]
    platforms?: string[]
  }
) {
  const response = await fetch(`${getApiBaseUrl()}/v1/library/${encodeURIComponent(itemId)}`, {
    method: 'PATCH',
    headers: getAuthHeaders(userId, plan),
    body: JSON.stringify(payload),
  })

  await throwIfNotOk(response, 'Failed to update library item')

  return singleLibraryResponseSchema.parse(await response.json())
}

export async function deleteLibraryItem(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  itemId: string
) {
  const response = await fetch(`${getApiBaseUrl()}/v1/library/${encodeURIComponent(itemId)}`, {
    method: 'DELETE',
    headers: getAuthHeaders(userId, plan),
  })

  await throwIfNotOk(response, 'Failed to delete library item')
}

export async function generateCaptionSuggestions(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  payload: {
    assetId?: string
    objectKey?: string
    bucketName?: string
    mimeType?: string
    filename?: string
  }
) {
  const response = await fetch(`${getApiBaseUrl()}/v1/captions/generate`, {
    method: 'POST',
    headers: getAuthHeaders(userId, plan),
    body: JSON.stringify(payload),
  })

  await throwIfNotOk(response, 'Failed to generate captions')

  return captionSuggestionsResponseSchema.parse(await response.json())
}
