import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getUpcomingPosts, type UpcomingPost } from '../api/analytics.api'
import { UPCOMING_POSTS } from '../constants'

const PLATFORM_COLORS: Record<string, string> = {
  Instagram: 'bg-pink-500',
  Facebook: 'bg-blue-600',
  Twitter: 'bg-sky-400',
  Linkedin: 'bg-blue-700',
  Tiktok: 'bg-black',
  Youtube: 'bg-red-600',
}

export function UpcomingPosts() {
  const [posts, setPosts] = useState<UpcomingPost[]>([])

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await getUpcomingPosts()
        setPosts(data)
      } catch {
        toast.error('Failed to load upcoming posts.')
        // Fallback to empty array to avoid crash
        setPosts([])
      }
    }

    fetchPosts()
  }, [])

  // Use fetched posts or fallback to hardcoded data
  const displayPosts =
    posts.length > 0
      ? posts.map((post) => ({
          id: post.id,
          title: post.title,
          platform: post.platform,
          date: post.scheduledAt, // Map scheduledAt to date
        }))
      : UPCOMING_POSTS.map((post, index) => ({
          id: `fallback-${index}`, // Fallback data doesn't have ID
          ...post,
        }))

  return (
    <Card className='shadow-none'>
      <CardHeader>
        <CardTitle className='text-base font-semibold'>
          Next Scheduled Posts
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className='relative no-scrollbar h-[300px] overflow-y-auto [mask-image:linear-gradient(to_bottom,black_92%,transparent)] pr-1'>
          <div className='space-y-3 pb-8'>
            {displayPosts.map((post) => {
              const platformColor = PLATFORM_COLORS[post.platform] || 'bg-gray-500'
              return (
                <div
                  key={post.id}
                  className='flex items-center gap-4 rounded-lg border bg-card p-4 transition-all hover:shadow-sm'
                >
                  <div className={cn('h-12 w-1 rounded-full', platformColor)} />
                  <div className='flex min-w-0 flex-col gap-0.5'>
                    <h4 className='truncate text-sm font-bold'>{post.title}</h4>
                    <p className='text-xs text-muted-foreground'>
                      {post.date || 'No date'} • {post.platform}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
