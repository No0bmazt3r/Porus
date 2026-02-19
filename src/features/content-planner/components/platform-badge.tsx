import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { type ScheduledPost } from '../data/scheduled-posts'

const platformStyles: Record<ScheduledPost['platform'], string> = {
  Instagram:
    'bg-pink-50 text-pink-600 border-pink-200 dark:bg-pink-950 dark:text-pink-400 dark:border-pink-800',
  TikTok:
    'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
  LinkedIn:
    'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950 dark:text-blue-400 dark:border-blue-800',
  Twitter:
    'bg-sky-50 text-sky-600 border-sky-200 dark:bg-sky-950 dark:text-sky-400 dark:border-sky-800',
  Facebook:
    'bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-400 dark:border-indigo-800',
}

type PlatformBadgeProps = {
  platform: ScheduledPost['platform']
}

export function PlatformBadge({ platform }: PlatformBadgeProps) {
  return (
    <Badge
      variant='outline'
      className={cn('text-xs font-medium', platformStyles[platform])}
    >
      {platform}
    </Badge>
  )
}
