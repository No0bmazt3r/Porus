export type PlatformName =
  | 'Instagram'
  | 'TikTok'
  | 'LinkedIn'
  | 'Twitter'
  | 'Facebook'
  | 'Bluesky'
  | 'Mastodon'
  | 'Reddit'
  | 'Tumblr'
  | 'Pinterest'
  | 'YouTube'
  | 'Threads'

export type LibraryItemStatus = 'Draft' | 'Scheduled' | 'Posted' | 'Failed'

export type ContentItem = {
  id: string
  assetId?: string
  assetIds: string[]
  title: string
  caption: string
  platforms: PlatformName[]
  status: LibraryItemStatus
  type: 'image' | 'video'
  gradient: string
  size: string
  thumbnailUrl?: string | null
}

export type StatusFilter = 'All' | ContentItem['status']
export type PlatformFilter = 'All' | ContentItem['platforms'][number]
export type ViewMode = 'grid' | 'large' | 'list' | 'table'
