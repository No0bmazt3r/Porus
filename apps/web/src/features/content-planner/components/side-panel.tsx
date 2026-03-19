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
import { type ScheduledPost, platformColors } from '../types/index'
import { PlatformBadge } from './platform-badge'

type SidePanelProps = {
  posts: ScheduledPost[]
  selectedDate: Date | null
  currentMonth: Date
  onNewPost: () => void
  onViewFailedPosts: () => void
  onCancelPost: (postId: string) => void
  isCancelling: boolean
}

export function SidePanel({
  posts,
  selectedDate,
  currentMonth,
  onNewPost,
  onViewFailedPosts,
  onCancelPost,
  isCancelling,
}: SidePanelProps) {
  const selectedPosts = selectedDate
    ? posts.filter((p) => isSameDay(p.date, selectedDate))
    : posts.filter((p) => isSameMonth(p.date, currentMonth))

  const dateLabel = selectedDate
    ? format(selectedDate, 'MMM d')
    : format(currentMonth, 'MMMM')

  const scheduledCount = posts.filter(
    (post) =>
      post.status === 'PENDING' ||
      post.status === 'PROCESSING'
  ).length
  const notifiedCount = posts.filter((post) => post.status === 'NOTIFIED').length
  const postedCount = posts.filter((post) => post.status === 'DONE').length
  const failedCount = posts.filter((post) => post.status === 'FAILED').length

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
            selectedPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onCancelPost={onCancelPost}
                isCancelling={isCancelling}
              />
            ))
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

      <Button variant='outline' onClick={onViewFailedPosts} className='w-full'>
        View Failed Posts Details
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
                value: scheduledCount,
                color: 'text-primary',
              },
              {
                label: 'Posted',
                value: postedCount,
                color: 'text-green-600 dark:text-green-400',
              },
              {
                label: 'Notified',
                value: notifiedCount,
                color: 'text-amber-600 dark:text-amber-400',
              },
              {
                label: 'Failed',
                value: failedCount,
                color: 'text-red-600 dark:text-red-400',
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

function PostCard({
  post,
  onCancelPost,
  isCancelling,
}: {
  post: ScheduledPost
  onCancelPost: (postId: string) => void
  isCancelling: boolean
}) {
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
      {post.status === 'PENDING' ? (
        <Button
          variant='ghost'
          size='sm'
          disabled={isCancelling}
          className='mt-2 h-7 px-2 text-xs text-destructive'
          onClick={() => onCancelPost(post.id)}
        >
          Cancel
        </Button>
      ) : null}
      {post.status === 'FAILED' ? (
        <div className='mt-2 rounded-md border border-destructive/20 bg-destructive/5 p-2'>
          <p className='text-[11px] font-semibold text-destructive'>Publish failed</p>
          <p className='text-[11px] text-muted-foreground'>
            {post.errorMessage ?? 'No failure reason was provided by the server.'}
          </p>
        </div>
      ) : null}
      {post.status === 'PROCESSING' && post.hasMusic ? (
        <div className='mt-2 rounded-md border border-blue-300 bg-blue-50 p-2'>
          <p className='text-[11px] font-semibold text-blue-900'>Reminder delivery in progress</p>
          <p className='text-[11px] text-blue-800'>
            {post.errorMessage ?? 'Reminder is queued for retry. We will mark this as notified once sent.'}
          </p>
        </div>
      ) : null}
      {post.status === 'NOTIFIED' && post.hasMusic ? (
        <div className='mt-2 rounded-md border border-amber-300 bg-amber-50 p-2'>
          <p className='text-[11px] font-semibold text-amber-900'>Manual publish reminder sent</p>
          <p className='text-[11px] text-amber-800'>
            This post includes music and requires final publish in Instagram app.
          </p>
        </div>
      ) : null}
    </div>
  )
}
