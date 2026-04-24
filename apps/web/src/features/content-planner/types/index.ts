export type ScheduledPost = {
  id: string
  title: string
  time: string
  platform:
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
  date: Date
  type: 'image' | 'video'
  caption?: string
  thumbnailUrl?: string | null
  libraryItemId?: string
  status?: 'PENDING' | 'PROCESSING' | 'DONE' | 'FAILED' | 'CANCELLED'
  errorMessage?: string | null
}

export const platformColors: Record<ScheduledPost['platform'], string> = {
  Instagram: 'border-l-pink-500',
  TikTok: 'border-l-zinc-500',
  LinkedIn: 'border-l-blue-500',
  Twitter: 'border-l-sky-500',
  Facebook: 'border-l-indigo-500',
  Bluesky: 'border-l-sky-400',
  Mastodon: 'border-l-purple-500',
  Reddit: 'border-l-orange-500',
  Tumblr: 'border-l-indigo-400',
  Pinterest: 'border-l-red-500',
  YouTube: 'border-l-red-600',
  Threads: 'border-l-neutral-800',
}
