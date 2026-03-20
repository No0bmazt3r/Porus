import { format } from 'date-fns'
import { AlertTriangle, Clock, Image, Video } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { type ScheduledPost } from '../types'
import { PlatformBadge } from './platform-badge'

type FailedPostsViewProps = {
  failedPosts: ScheduledPost[]
  onOpenInCalendar: (date: Date) => void
}

export function FailedPostsView({ failedPosts, onOpenInCalendar }: FailedPostsViewProps) {
  if (failedPosts.length === 0) {
    return (
      <Card className='mt-6'>
        <CardHeader>
          <CardTitle className='text-base'>Failed Posts</CardTitle>
        </CardHeader>
        <CardContent>
          <p className='text-sm text-muted-foreground'>
            No failed posts right now. When a publish fails, the reason will appear here.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className='mt-6'>
      <CardHeader>
        <CardTitle className='text-base'>Failed Posts ({failedPosts.length})</CardTitle>
      </CardHeader>
      <CardContent className='space-y-3'>
        {failedPosts.map((post) => (
          <div key={post.id} className='rounded-lg border border-destructive/20 bg-card p-3'>
            <div className='flex items-start justify-between gap-3'>
              <div className='min-w-0 flex-1'>
                <div className='mb-2 overflow-hidden rounded-md border bg-muted'>
                  {post.thumbnailUrl && post.type === 'image' ? (
                    <img
                      src={post.thumbnailUrl}
                      alt={post.title}
                      className='h-36 w-full object-cover'
                      loading='lazy'
                    />
                  ) : (
                    <div className='flex h-24 items-center justify-center text-muted-foreground'>
                      {post.type === 'video' ? (
                        <Video className='size-5' />
                      ) : (
                        <Image className='size-5' />
                      )}
                    </div>
                  )}
                </div>
                <div className='mb-1 flex items-center gap-2'>
                  {post.type === 'video' ? (
                    <Video className='size-4 text-muted-foreground' />
                  ) : (
                    <Image className='size-4 text-muted-foreground' />
                  )}
                  <p className='truncate text-sm font-medium'>{post.title}</p>
                  <PlatformBadge platform={post.platform} />
                </div>
                <div className='mb-2 flex items-center gap-1 text-xs text-muted-foreground'>
                  <Clock className='size-3' />
                  <span>{format(post.date, 'MMM d, yyyy hh:mm a')}</span>
                </div>
                <div className='mb-2 rounded-md border p-2'>
                  <p className='mb-1 text-xs font-semibold'>Caption</p>
                  <p className='text-xs text-muted-foreground'>
                    {post.caption && post.caption.trim().length > 0
                      ? post.caption
                      : 'No caption was set for this post.'}
                  </p>
                </div>
                <div className='rounded-md border border-destructive/20 bg-destructive/5 p-2'>
                  <p className='mb-1 flex items-center gap-1 text-xs font-semibold text-destructive'>
                    <AlertTriangle className='size-3' />
                    Failure Reason
                  </p>
                  <p className='max-h-28 overflow-y-auto whitespace-pre-wrap break-words text-xs text-muted-foreground [overflow-wrap:anywhere]'>
                    {post.errorMessage ?? 'No failure reason was provided by the server.'}
                  </p>
                </div>
              </div>
              <Button
                size='sm'
                variant='outline'
                onClick={() => onOpenInCalendar(post.date)}
              >
                Open in Calendar
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
