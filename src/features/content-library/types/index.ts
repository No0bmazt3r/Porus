export type ContentItem = {
  id: number
  title: string
  caption: string
  platforms: ('Instagram' | 'TikTok' | 'LinkedIn' | 'Twitter' | 'Facebook')[]
  status: 'Draft' | 'Scheduled' | 'Posted'
  type: 'image' | 'video'
  gradient: string
  size: string
}

export type StatusFilter = 'All' | ContentItem['status']
export type PlatformFilter = 'All' | ContentItem['platforms'][number]
export type ViewMode = 'grid' | 'large' | 'list' | 'table'
