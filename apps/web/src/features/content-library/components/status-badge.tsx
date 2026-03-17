import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { type ContentItem } from '../types'

type StatusBadgeProps = {
  status: ContentItem['status']
}

const statusStyles: Record<ContentItem['status'], string> = {
  Draft: 'bg-muted text-muted-foreground',
  Scheduled: 'bg-primary/10 text-primary',
  Posted: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400',
  Failed: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400',
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge
      variant='secondary'
      className={cn('text-xs font-medium', statusStyles[status])}
    >
      {status}
    </Badge>
  )
}
