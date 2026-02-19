export type ScheduledPost = {
  id: number
  title: string
  time: string
  platform: 'Instagram' | 'TikTok' | 'LinkedIn' | 'Twitter' | 'Facebook'
  date: Date
  type: 'image' | 'video'
  libraryItemId?: number
}

export const scheduledPosts: ScheduledPost[] = [
  {
    id: 1,
    title: 'Product Launch Post',
    time: '09:00 AM',
    platform: 'Instagram',
    date: new Date(2026, 1, 2),
    type: 'image',
  },
  {
    id: 2,
    title: 'Tutorial Video',
    time: '02:30 PM',
    platform: 'TikTok',
    date: new Date(2026, 1, 5),
    type: 'video',
  },
  {
    id: 3,
    title: 'Weekly Newsletter',
    time: '06:00 PM',
    platform: 'LinkedIn',
    date: new Date(2026, 1, 8),
    type: 'image',
  },
  {
    id: 4,
    title: 'Brand Story Reel',
    time: '11:00 AM',
    platform: 'Instagram',
    date: new Date(2026, 1, 15),
    type: 'video',
  },
  {
    id: 5,
    title: 'Promo Banner',
    time: '03:00 PM',
    platform: 'Facebook',
    date: new Date(2026, 1, 19),
    type: 'image',
  },
  {
    id: 6,
    title: 'Q&A Thread',
    time: '07:00 PM',
    platform: 'Twitter',
    date: new Date(2026, 1, 23),
    type: 'image',
  },
  {
    id: 7,
    title: 'Team Spotlight',
    time: '10:00 AM',
    platform: 'LinkedIn',
    date: new Date(2026, 1, 28),
    type: 'image',
  },
  {
    id: 8,
    title: 'March Campaign',
    time: '10:00 AM',
    platform: 'Instagram',
    date: new Date(2026, 2, 5),
    type: 'image',
  },
  {
    id: 9,
    title: 'Spring Sale',
    time: '02:00 PM',
    platform: 'Facebook',
    date: new Date(2026, 2, 15),
    type: 'image',
  },
]

export const platformColors: Record<ScheduledPost['platform'], string> = {
  Instagram: 'border-l-pink-500',
  TikTok: 'border-l-zinc-500',
  LinkedIn: 'border-l-blue-500',
  Twitter: 'border-l-sky-500',
  Facebook: 'border-l-indigo-500',
}
