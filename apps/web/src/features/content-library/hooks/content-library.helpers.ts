import { type LibraryItem, type MediaAsset } from '../api/content-library.api'
import {
  type ContentItem,
  type LibraryItemStatus,
  type PlatformName,
} from '../types'

const gradientClasses = [
  'from-amber-200 to-orange-300',
  'from-purple-200 to-pink-300',
  'from-blue-200 to-indigo-300',
  'from-emerald-200 to-teal-300',
  'from-rose-200 to-red-300',
  'from-cyan-200 to-sky-300',
]

export function toApiPlatform(platform: PlatformName): string {
  if (platform === 'Instagram') return 'instagram'
  if (platform === 'TikTok') return 'tiktok'
  if (platform === 'LinkedIn') return 'linkedin'
  if (platform === 'Twitter') return 'twitter'
  if (platform === 'Bluesky') return 'bluesky'
  if (platform === 'Mastodon') return 'mastodon'
  if (platform === 'Reddit') return 'reddit'
  if (platform === 'Tumblr') return 'tumblr'
  if (platform === 'Pinterest') return 'pinterest'
  if (platform === 'YouTube') return 'youtube'
  if (platform === 'Threads') return 'threads'
  return 'facebook'
}

export function platformFromSlug(slug: string): PlatformName | null {
  if (slug === 'instagram') return 'Instagram'
  if (slug === 'tiktok') return 'TikTok'
  if (slug === 'linkedin') return 'LinkedIn'
  if (slug === 'twitter' || slug === 'x-twitter') return 'Twitter'
  if (slug === 'facebook') return 'Facebook'
  if (slug === 'bluesky') return 'Bluesky'
  if (slug === 'mastodon') return 'Mastodon'
  if (slug === 'reddit') return 'Reddit'
  if (slug === 'tumblr') return 'Tumblr'
  if (slug === 'pinterest') return 'Pinterest'
  if (slug === 'youtube') return 'YouTube'
  if (slug === 'threads') return 'Threads'
  return null
}

export function toContentItem(item: LibraryItem, asset: MediaAsset | undefined): ContentItem {
  const mimeType = asset?.mimeType ?? 'image/jpeg'
  const fileType = mimeType.startsWith('video/') ? 'video' : 'image'
  const safePlatforms = item.platforms.length > 0 ? item.platforms : ['instagram']
  const assetIds = item.assetIds.length > 0 ? item.assetIds : [item.assetId]
  const seed = item.id.charCodeAt(item.id.length - 1) ?? 0

  return {
    id: item.id,
    assetId: item.assetId,
    assetIds,
    title:
      item.title?.trim() ||
      (asset ? titleFromFilename(asset.filename) : `Content ${item.id.slice(0, 6)}`),
    caption: item.caption ?? '',
    platforms: safePlatforms.map(normalizePlatform),
    status: normalizeStatus(item.status),
    type: fileType,
    gradient: gradientClasses[seed % gradientClasses.length],
    size: asset ? formatSize(asset.size) : '0 KB',
    thumbnailUrl: asset?.previewUrl ?? null,
  }
}

export function slugifyTitle(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function signatureFromFile(file: File): string {
  return `${file.name}:${file.size}:${file.lastModified}:${file.type}`
}

function normalizePlatform(platform: string): PlatformName {
  const normalized = platform.trim().toLowerCase()

  if (normalized === 'instagram') return 'Instagram'
  if (normalized === 'tiktok') return 'TikTok'
  if (normalized === 'linkedin') return 'LinkedIn'
  if (normalized === 'twitter' || normalized === 'x-twitter') return 'Twitter'
  if (normalized === 'bluesky') return 'Bluesky'
  if (normalized === 'mastodon') return 'Mastodon'
  if (normalized === 'reddit') return 'Reddit'
  if (normalized === 'tumblr') return 'Tumblr'
  if (normalized === 'pinterest') return 'Pinterest'
  if (normalized === 'youtube') return 'YouTube'
  if (normalized === 'threads') return 'Threads'
  return 'Facebook'
}

function normalizeStatus(status: LibraryItem['status']): LibraryItemStatus {
  if (status === 'DRAFT') return 'Draft'
  if (status === 'SCHEDULED') return 'Scheduled'
  if (status === 'POSTED') return 'Posted'
  return 'Failed'
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function titleFromFilename(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, '')
  return withoutExt
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
