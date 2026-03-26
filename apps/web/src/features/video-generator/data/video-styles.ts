export interface VideoStyle {
  id: string
  name: string
  description: string
  tag: string
  thumbnail: string // emoji placeholder until real thumbnails
  duration: string
  aspectRatio: '9:16' | '16:9' | '1:1'
  comingSoon?: boolean
}

export const VIDEO_STYLES: VideoStyle[] = [
  {
    id: 'cinematic',
    name: 'Cinematic',
    description: 'Wide-angle, moody lighting with film-grade colour grading.',
    tag: 'Popular',
    thumbnail: '🎬',
    duration: '5–10s',
    aspectRatio: '16:9',
  },
  {
    id: 'social-reel',
    name: 'Social Reel',
    description: 'Punchy vertical cuts optimised for Instagram & TikTok.',
    tag: 'Trending',
    thumbnail: '📱',
    duration: '10–30s',
    aspectRatio: '9:16',
  },
  {
    id: 'product-showcase',
    name: 'Product Showcase',
    description: 'Clean orbiting reveal with soft studio lighting.',
    tag: 'Business',
    thumbnail: '📦',
    duration: '5–15s',
    aspectRatio: '1:1',
  },
  {
    id: 'animated-logo',
    name: 'Animated Logo',
    description: 'Bring your brand mark to life with motion graphics.',
    tag: 'Branding',
    thumbnail: '✨',
    duration: '3–5s',
    aspectRatio: '1:1',
    comingSoon: true,
  },
  {
    id: 'ai-avatar',
    name: 'AI Avatar',
    description: 'Talking head presenter powered by generative AI.',
    tag: 'Creators',
    thumbnail: '🧑‍💻',
    duration: '15–60s',
    aspectRatio: '9:16',
    comingSoon: true,
  },
  {
    id: 'text-to-motion',
    name: 'Text to Motion',
    description: 'Animated typography that moves to your message.',
    tag: 'Design',
    thumbnail: '🔤',
    duration: '5–10s',
    aspectRatio: '16:9',
    comingSoon: true,
  },
]
