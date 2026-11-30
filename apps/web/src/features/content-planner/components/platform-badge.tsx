import { Badge } from '@/components/ui/badge'

// Platform hue lives only in the dot; the badge itself stays neutral.
const platformDot: Record<string, string> = {
  Instagram: 'bg-pink-500',
  TikTok: 'bg-zinc-900 dark:bg-zinc-100',
  LinkedIn: 'bg-blue-700',
  Twitter: 'bg-sky-500',
  Facebook: 'bg-blue-600',
  Bluesky: 'bg-sky-400',
  Mastodon: 'bg-indigo-500',
  Reddit: 'bg-orange-500',
  YouTube: 'bg-red-600',
  Tumblr: 'bg-slate-700',
  Pinterest: 'bg-red-500',
  Threads: 'bg-zinc-900 dark:bg-zinc-100',
}

export function PlatformBadge({ platform }: { platform: string }) {
  return (
    <Badge variant='outline' className='gap-1.5 font-normal text-muted-foreground'>
      <span
        className={`size-1.5 rounded-full ${platformDot[platform] ?? 'bg-muted-foreground'}`}
        aria-hidden
      />
      {platform}
    </Badge>
  )
}
