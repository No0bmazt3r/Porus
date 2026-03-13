import { Heart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TOP_POSTS } from '../constants'

export function TopPosts() {
  return (
    <Card className='shadow-none'>
      <CardHeader>
        <CardTitle className='text-base font-bold'>
          Top Posts This Month
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {TOP_POSTS.map((post) => (
            <div
              key={post.title}
              className='group flex flex-col overflow-hidden rounded-xl border bg-card transition-all hover:shadow-lg'
            >
              <div
                className={cn(
                  'relative flex aspect-square w-full items-center justify-center bg-gradient-to-br p-6 text-white',
                  post.color
                )}
              >
                <Heart className='size-12 fill-white/20 stroke-white transition-transform group-hover:scale-110' />
              </div>
              <div className='p-4'>
                <h4 className='mb-1 truncate text-sm font-bold'>
                  {post.title}
                </h4>
                <div className='flex items-center justify-between text-[11px] font-bold tracking-wider text-muted-foreground uppercase'>
                  <div className='flex items-center gap-1.5'>
                    <post.icon className='size-3' />
                    {post.platform}
                  </div>
                  <div className='text-indigo-600 dark:text-indigo-400'>
                    {post.likes} likes
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
