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

export const libraryItems: ContentItem[] = [
  {
    id: 1,
    title: 'Summer Collection Launch',
    caption:
      'Introducing our hottest summer styles. Shop now! 🌞 #Fashion #Summer',
    platforms: ['Instagram', 'Facebook'],
    status: 'Scheduled',
    type: 'image',
    gradient: 'from-amber-200 to-orange-300',
    size: '2.4 MB',
  },
  {
    id: 2,
    title: 'Behind the Scenes Reel',
    caption: 'Take a peek behind the curtain! Our team in action 🎬',
    platforms: ['TikTok', 'Instagram'],
    status: 'Draft',
    type: 'video',
    gradient: 'from-purple-200 to-pink-300',
    size: '12.1 MB',
  },
  {
    id: 3,
    title: 'Product Feature Post',
    caption: 'New feature drop — your workflow just got 10x easier ⚡',
    platforms: ['LinkedIn', 'Twitter'],
    status: 'Posted',
    type: 'image',
    gradient: 'from-blue-200 to-indigo-300',
    size: '1.8 MB',
  },
  {
    id: 4,
    title: 'Customer Testimonial',
    caption: '"This changed everything for us!" — Happy customer ❤️',
    platforms: ['Instagram'],
    status: 'Draft',
    type: 'image',
    gradient: 'from-emerald-200 to-teal-300',
    size: '980 KB',
  },
  {
    id: 5,
    title: 'Weekly Tips Carousel',
    caption: '5 tips to level up your social media game this week 👇',
    platforms: ['Instagram', 'LinkedIn'],
    status: 'Scheduled',
    type: 'image',
    gradient: 'from-rose-200 to-red-300',
    size: '3.2 MB',
  },
  {
    id: 6,
    title: 'Brand Announcement',
    caption: 'Big news coming your way. Stay tuned! 🔔 #ComingSoon',
    platforms: ['Twitter', 'Facebook'],
    status: 'Draft',
    type: 'image',
    gradient: 'from-cyan-200 to-sky-300',
    size: '1.1 MB',
  },
]
