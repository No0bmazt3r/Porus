import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { UPCOMING_POSTS } from '../constants'

export function UpcomingPosts() {
  return (
    <Card className='shadow-none'>
      <CardHeader>
        <CardTitle className='text-base font-semibold'>
          Next Scheduled Posts
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-3'>
        {UPCOMING_POSTS.map((post) => (
          <div
            key={post.title}
            className='flex items-center gap-4 rounded-lg border bg-card p-4 transition-all hover:shadow-sm'
          >
            <div className={cn('h-12 w-1 rounded-full', post.color)} />
            <div className='flex flex-col gap-0.5'>
              <h4 className='text-sm font-bold'>{post.title}</h4>
              <p className='text-xs text-muted-foreground'>
                {post.date} • {post.platform}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
