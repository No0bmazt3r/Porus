import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { ExternalLink, Heart, Images, MessageCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { analyticsDataMode } from '@/config/analytics-data-mode'
import { IntegrationIcon } from '@/features/settings/integrations/integration-icon'
import { useIntegrationsCatalog } from '@/features/settings/integrations/hooks/use-integrations-catalog'
import { resolveUserPlan } from '@/lib/user-plan'
import { useAuthStore } from '@/stores/auth-store'
import {
  getTopPosts,
  type AnalyticsPlatform,
  type TopPost,
} from '../api/analytics.api'

const PLATFORM_LABELS: Record<AnalyticsPlatform, string> = {
  all: 'All Platforms',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
  twitter: 'Twitter',
  facebook: 'Facebook',
  youtube: 'YouTube',
  bluesky: 'Bluesky',
  mastodon: 'Mastodon',
  reddit: 'Reddit',
  tumblr: 'Tumblr',
  pinterest: 'Pinterest',
  threads: 'Threads',
}

function normalizePlatformSlug(value: string): AnalyticsPlatform | null {
  const normalized = value.trim().toLowerCase()
  if (normalized === 'instagram') return 'instagram'
  if (normalized === 'tiktok' || normalized === 'tik tok') return 'tiktok'
  if (normalized === 'linkedin') return 'linkedin'
  if (normalized === 'twitter' || normalized === 'x') return 'twitter'
  if (normalized === 'facebook') return 'facebook'
  if (normalized === 'youtube') return 'youtube'
  if (normalized === 'bluesky') return 'bluesky'
  if (normalized === 'mastodon') return 'mastodon'
  if (normalized === 'reddit') return 'reddit'
  if (normalized === 'tumblr') return 'tumblr'
  if (normalized === 'pinterest') return 'pinterest'
  if (normalized === 'threads') return 'threads'
  return null
}

function formatRelativeDate(isoDate: string): string {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) {
    return 'Recently'
  }

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export function TopPosts() {
  const [topPosts, setTopPosts] = useState<TopPost[]>([])
  const [platform, setPlatform] = useState<AnalyticsPlatform>('all')
  const [range] = useState<'7days' | 'monthly'>('7days')
  const user = useAuthStore((state) => state.auth.user)
  const userId = user?.userId
  const plan = resolveUserPlan(user)
  const { apps } = useIntegrationsCatalog()

  const platformOptions = useMemo<AnalyticsPlatform[]>(() => {
    const connected = apps
      .filter((app) => app.connected)
      .map((app) => normalizePlatformSlug(app.slug ?? app.name))
      .filter((value): value is AnalyticsPlatform => value !== null)

    const uniqueConnected = Array.from(new Set(connected))
    return ['all', ...uniqueConnected]
  }, [apps])

  useEffect(() => {
    const fetchTopPosts = async () => {
      try {
        if (!analyticsDataMode.topPostsLive) {
          setTopPosts([
            {
              id: 'mock-top-1',
              title: 'Instagram product carousel',
              platform: 'instagram',
              platformLabel: 'Instagram',
              likeCount: 3240,
              commentCount: 187,
              viewCount: 48500,
              interactionCount: 3427,
              engagementRate: 8.3,
              mediaCount: 5,
              postedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            },
            {
              id: 'mock-top-2',
              title: 'Behind-the-scenes reel — how we built this feature',
              platform: 'tiktok',
              platformLabel: 'TikTok',
              likeCount: 8920,
              commentCount: 412,
              viewCount: 134000,
              interactionCount: 9332,
              engagementRate: 11.6,
              postedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
            },
            {
              id: 'mock-top-3',
              title: 'Q1 growth recap: what worked and what didn\'t',
              platform: 'linkedin',
              platformLabel: 'LinkedIn',
              likeCount: 1540,
              commentCount: 98,
              viewCount: 22300,
              interactionCount: 1638,
              engagementRate: 7.1,
              postedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
            },
            {
              id: 'mock-top-4',
              title: 'Friday motivation — your brand story matters',
              platform: 'facebook',
              platformLabel: 'Facebook',
              likeCount: 2180,
              commentCount: 143,
              viewCount: 31700,
              interactionCount: 2323,
              engagementRate: 9.4,
              postedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            },
          ])
          return
        }

        if (!userId) {
          setTopPosts([])
          return
        }

        const data = await getTopPosts(range, platform)
        setTopPosts(data)
      } catch {
        toast.error('Failed to load top posts analytics.')
        setTopPosts([])
      }
    }

    fetchTopPosts()
  }, [userId, plan, range, platform])

  return (
    <Card className='shadow-none'>
      <CardHeader className='flex flex-row items-center justify-between gap-3'>
        <CardTitle className='text-base font-bold'>
          Top Posts
        </CardTitle>
        <Select
          value={platform}
          onValueChange={(value) => setPlatform(value as AnalyticsPlatform)}
        >
          <SelectTrigger className='h-8 w-[170px] text-xs'>
            <SelectValue placeholder='Select platform' />
          </SelectTrigger>
          <SelectContent>
            {platformOptions.map((option) => (
              <SelectItem key={option} value={option}>
                {PLATFORM_LABELS[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        {topPosts.length === 0 ? (
          <div className='flex h-[180px] items-center justify-center rounded-lg border border-dashed text-center text-sm text-muted-foreground'>
            No top posts found for the selected platform and range.
          </div>
        ) : (
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            {topPosts.map((post) => {
              const platformIcon = apps.find((app) => app.slug === post.platform || app.name.toLowerCase() === post.platform)

              return (
                <div
                  key={post.id}
                  className='group flex flex-col overflow-hidden rounded-xl border bg-card transition-all hover:shadow-lg'
                >
                  <div className='relative flex aspect-square w-full items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 p-6 text-white'>
                    {post.thumbnailUrl ? (
                      <img
                        src={post.thumbnailUrl}
                        alt={post.title}
                        className='absolute inset-0 h-full w-full object-cover'
                        loading='lazy'
                      />
                    ) : (
                      <Heart className='size-12 fill-white/20 stroke-white transition-transform group-hover:scale-110' />
                    )}

                    {post.mediaCount && post.mediaCount > 1 ? (
                      <span className='absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-1 text-[10px] font-semibold text-white'>
                        <Images className='size-3' />
                        {post.mediaCount}
                      </span>
                    ) : null}

                    <span className='absolute right-3 bottom-3 text-[11px] font-semibold text-white/85'>
                      {formatRelativeDate(post.postedAt)}
                    </span>
                  </div>
                  <div className='space-y-2 p-4'>
                    <h4 className='line-clamp-2 text-sm font-bold'>{post.title}</h4>
                    <div className='flex items-center justify-between text-[11px] font-bold tracking-wider text-muted-foreground uppercase'>
                      <div className='flex items-center gap-1.5'>
                        {platformIcon ? (
                          <span className='size-3.5'>
                            <IntegrationIcon app={platformIcon} className='size-full object-contain' />
                          </span>
                        ) : null}
                        {post.platformLabel}
                      </div>
                      <div className='flex items-center gap-1 text-red-500'>
                        <Heart className='size-3.5 fill-red-500' />
                        {post.likeCount.toLocaleString()}
                      </div>
                    </div>
                    <div className='flex items-center justify-between text-xs text-muted-foreground'>
                      <div className='flex items-center gap-1 text-sky-500'>
                        <MessageCircle className='size-3.5' />
                        {post.commentCount.toLocaleString()}
                      </div>
                      {post.mediaType === 'REELS' || post.mediaType === 'VIDEO' ? (
                        <span>{post.viewCount.toLocaleString()} views</span>
                      ) : null}
                    </div>
                    {post.permalink ? (
                      <a
                        href={post.permalink}
                        target='_blank'
                        rel='noreferrer'
                        className='inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline'
                      >
                        View post
                        <ExternalLink className='size-3' />
                      </a>
                    ) : null}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
