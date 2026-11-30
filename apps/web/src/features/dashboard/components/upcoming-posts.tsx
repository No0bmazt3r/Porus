import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { analyticsDataMode } from '@/config/analytics-data-mode'
import { resolveUserPlan } from '@/lib/user-plan'
import { useAuthStore } from '@/stores/auth-store'
import { getUpcomingPosts, type UpcomingPost } from '../api/analytics.api'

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
  const [hasFetched, setHasFetched] = useState(false)
  const user = useAuthStore((state) => state.auth.user)
  const userId = user?.userId
  const plan = resolveUserPlan(user)

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        if (!analyticsDataMode.upcomingPostsLive) {
          setPosts([
            {
              id: 'mock-upcoming-1',
              title: 'Behind the scenes of our creative process',
              platform: 'Instagram',
              date: 'Mar 28, 2026 · 6:00 PM',
            },
            {
              id: 'mock-upcoming-2',
              title: 'Three content tips for Q2 growth',
              platform: 'Tiktok',
              date: 'Mar 29, 2026 · 9:00 AM',
            },
            {
              id: 'mock-upcoming-3',
              title: 'Our brand story — from idea to reality',
              platform: 'Linkedin',
              date: 'Mar 30, 2026 · 12:00 PM',
            },
            {
              id: 'mock-upcoming-4',
              title: 'Ramadan special: community-first content',
              platform: 'Facebook',
              date: 'Mar 31, 2026 · 7:00 PM',
            },
            {
              id: 'mock-upcoming-5',
              title: 'April product launch teaser — save the date',
              platform: 'Instagram',
              date: 'Apr 1, 2026 · 10:00 AM',
            },
            {
              id: 'mock-upcoming-6',
              title: 'New YouTube short: 60-second brand recap',
              platform: 'Youtube',
              date: 'Apr 2, 2026 · 3:00 PM',
            },
            {
              id: 'mock-upcoming-7',
              title: 'Thread: lessons from 6 months of consistent posting',
              platform: 'Twitter',
              date: 'Apr 3, 2026 · 8:00 AM',
            },
            {
              id: 'mock-upcoming-8',
              title: 'Weekend engagement boost — poll your audience',
              platform: 'Instagram',
              date: 'Apr 5, 2026 · 5:00 PM',
            },
          ])
          return
        }

        if (!userId) {
          setPosts([])
          return
        }

        const data = await getUpcomingPosts()
        setPosts(data)
      } catch {
        toast.error('Failed to load upcoming posts.')
        setPosts([])
      } finally {
        setHasFetched(true)
      }
    }

    fetchPosts()
  }, [userId, plan])

  // If we haven't fetched yet, show nothing or a skeleton (optional)
  if (!hasFetched) return null

  return (
    <Card className='shadow-none'>
      <CardHeader>
        <CardTitle className='text-base font-semibold'>
          Next scheduled posts
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className='relative no-scrollbar h-[300px] overflow-y-auto [mask-image:linear-gradient(to_bottom,black_92%,transparent)] pr-1'>
          {posts.length === 0 ? (
            <div className='flex h-full flex-col items-center justify-center space-y-2 pb-8 text-center'>
              <div className='rounded-full bg-muted p-3'>
                <Calendar className='size-6 text-muted-foreground' />
              </div>
              <p className='text-sm font-medium'>No posts scheduled yet</p>
              <p className='text-xs text-muted-foreground'>
                Your upcoming posts will appear here.
              </p>
            </div>
          ) : (
            <div className='space-y-3 pb-8'>
              {posts.map((post) => {
                const platformColor = PLATFORM_COLORS[post.platform] || 'bg-muted-foreground'
                return (
                  <div
                    key={post.id}
                    className='flex items-center gap-3 rounded-lg border bg-card px-4 py-3 transition-colors hover:border-foreground/20'
                  >
                    <span className={cn('size-2 shrink-0 rounded-full', platformColor)} aria-hidden />
                    <div className='flex min-w-0 flex-col gap-0.5'>
                      <h4 className='truncate text-sm font-medium'>{post.title}</h4>
                      <p className='text-xs text-muted-foreground tabular-nums'>
                        {post.date} · {post.platform}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
