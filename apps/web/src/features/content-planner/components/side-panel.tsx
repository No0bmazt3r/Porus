import { isSameDay, isSameMonth, format } from 'date-fns'
import {
  Calendar,
  Clock,
  Image,
  Video,
  MoreHorizontal,
  Plus,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { scheduledPosts } from '../data/scheduled-posts'
import { type ScheduledPost, platformColors } from '../types/index'
// Corrected import
import { PlatformBadge } from './platform-badge'

type SidePanelProps = {
  selectedDate: Date | null
  currentMonth: Date
  onNewPost: () => void
}

export function SidePanel({
  selectedDate,
  currentMonth,
  onNewPost,
}: SidePanelProps) {
  const selectedPosts = selectedDate
    ? scheduledPosts.filter((p) => isSameDay(p.date, selectedDate))
    : scheduledPosts.filter((p) => isSameMonth(p.date, currentMonth))

  const dateLabel = selectedDate
    ? format(selectedDate, 'MMM d')
    : format(currentMonth, 'MMMM')

  return (
    <div className='flex w-72 flex-col gap-4'>
      {/* Selected Day Posts */}
      <Card>
        <CardHeader className='flex-row items-center gap-2 space-y-0 border-b py-4'>
          <Calendar className='size-4 text-muted-foreground' />
          <CardTitle className='text-sm'>
            {selectedDate ? `${dateLabel} Posts` : `${dateLabel} Posts`}
          </CardTitle>
        </CardHeader>
        <CardContent className='max-h-72 space-y-2 overflow-y-auto p-3'>
          {selectedPosts.length > 0 ? (
            selectedPosts.map((post) => <PostCard key={post.id} post={post} />)
          ) : (
            <p className='py-4 text-center text-xs text-muted-foreground'>
              No posts on {dateLabel}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Schedule New Post Button */}
      <Button onClick={onNewPost} className='w-full gap-2'>
        <Plus className='size-4' /> Schedule New Post
      </Button>

      {/* Quick Stats */}
      <Card>
        <CardContent className='p-4'>
          <p className='mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
            This Month
          </p>
          <div className='space-y-2.5'>
            {[
              {
                label: 'Scheduled',
                value: scheduledPosts.length,
                color: 'text-primary',
              },
              {
                label: 'Posted',
                value: 3,
                color: 'text-green-600 dark:text-green-400',
              },
              {
                label: 'Drafts',
                value: 2,
                color: 'text-amber-600 dark:text-amber-400',
              },
            ].map((s) => (
              <div key={s.label} className='flex items-center justify-between'>
                <span className='text-sm text-muted-foreground'>{s.label}</span>
                <span className={cn('text-sm font-bold', s.color)}>
                  {s.value}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function PostCard({ post }: { post: ScheduledPost }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-l-4 bg-card p-3 shadow-sm transition-shadow hover:shadow-md',
        platformColors[post.platform]
      )}
    >
      <div className='flex items-start justify-between gap-2'>
        <div className='min-w-0 flex-1'>
          <div className='mb-1 flex items-center gap-1.5'>
            <span className='text-muted-foreground'>
              {post.type === 'video' ? (
                <Video className='size-3.5' />
              ) : (
                <Image className='size-3.5' />
              )}
            </span>
            <p className='truncate text-sm font-medium'>{post.title}</p>
          </div>
          <div className='flex items-center gap-1 text-xs text-muted-foreground'>
            <Clock className='size-3' />
            <span>{post.time}</span>
          </div>
          <div className='mt-2'>
            <PlatformBadge platform={post.platform} />
          </div>
        </div>
        <Button variant='ghost' size='icon' className='size-6 shrink-0'>
          <MoreHorizontal className='size-4' />
        </Button>
      </div>
    </div>
  )
}
