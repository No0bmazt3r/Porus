import { useRef } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { IntegrationIcon } from '@/features/settings/integrations/integration-icon'
import { useIntegrationsCatalog } from '@/features/settings/integrations/hooks/use-integrations-catalog'
import { analyticsDataMode } from '@/config/analytics-data-mode'
import { getApiBaseUrl } from '@/features/settings/integrations/api/get-integrations-catalog'

const MOCK_PLATFORMS = [
  { name: 'Instagram', connected: true, desc: '', iconUrl: `${getApiBaseUrl()}/assets/integrations/instagram.svg` },
  { name: 'TikTok', connected: true, desc: '', iconUrl: `${getApiBaseUrl()}/assets/integrations/tiktok.svg` },
  { name: 'Facebook', connected: true, desc: '', iconUrl: `${getApiBaseUrl()}/assets/integrations/facebook.svg` },
  { name: 'YouTube', connected: true, desc: '', iconUrl: `${getApiBaseUrl()}/assets/integrations/youtube.svg` },
  { name: 'LinkedIn', connected: true, desc: '', iconUrl: `${getApiBaseUrl()}/assets/integrations/linkedin.svg` },
  { name: 'X (Twitter)', connected: true, desc: '', iconUrl: `${getApiBaseUrl()}/assets/integrations/twitter.svg` },
  { name: 'Pinterest', connected: true, desc: '', iconUrl: `${getApiBaseUrl()}/assets/integrations/pinterest.svg` },
  { name: 'Threads', connected: true, desc: '', iconUrl: `${getApiBaseUrl()}/assets/integrations/threads.svg` },
]

export function ConnectedPlatforms() {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const { apps, isLoading } = useIntegrationsCatalog()

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      })
    }
  }

  // Only show connected apps or those that need attention on the dashboard
  const activePlatforms = analyticsDataMode.overviewLive
    ? apps.filter((app) => app.connected)
    : (MOCK_PLATFORMS as typeof apps)

  return (
    <Card className='shadow-none'>
      <CardHeader className='flex flex-row items-center justify-between pb-0'>
        <CardTitle className='text-base font-semibold'>
          Connected Platforms
        </CardTitle>
        <div className='flex items-center gap-1'>
          <Button
            variant='ghost'
            size='icon'
            className='size-8 rounded-full border'
            onClick={() => scroll('left')}
          >
            <ChevronLeft className='size-4' />
          </Button>
          <Button
            variant='ghost'
            size='icon'
            className='size-8 rounded-full border'
            onClick={() => scroll('right')}
          >
            <ChevronRight className='size-4' />
          </Button>
        </div>
      </CardHeader>
      <CardContent className='px-5 pt-0'>
        <div className='relative [mask-image:linear-gradient(to_right,black_calc(100%-40px),transparent)]'>
          <div
            ref={scrollContainerRef}
            className='no-scrollbar flex gap-4 overflow-x-auto pt-2 pr-10 pb-6 pl-6'
            style={{ scrollSnapType: 'x mandatory' }}
          >
            {activePlatforms.map((p) => (
              <div
                key={p.name}
                className='flex min-w-[280px] shrink-0 items-center gap-4 rounded-xl border bg-card p-4 shadow-sm transition-all duration-300 hover:border-primary/20 hover:shadow-md'
                style={{ scrollSnapAlign: 'start' }}
              >
                <div className='flex size-12 items-center justify-center rounded-xl bg-muted p-2.5 text-foreground'>
                  <IntegrationIcon app={p} className='size-full object-contain' />
                </div>
                <div className='flex flex-1 flex-col gap-1'>
                  <span className='text-sm leading-none font-bold'>
                    {p.name}
                  </span>
                  <div className='flex items-center gap-2'>
                    <div className='text-[10px] font-bold tracking-wider text-green-600 uppercase'>
                      ✓ Connected
                    </div>
                  </div>
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  asChild
                  className='h-8 border-blue-300 bg-blue-50 px-3 text-xs font-bold text-blue-700 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900'
                >
                  <Link to='/settings/integrations'>Manage</Link>
                </Button>
              </div>
            ))}

            {isLoading && analyticsDataMode.overviewLive && (
              <div className='flex w-full items-center justify-center py-4'>
                <p className='text-sm text-muted-foreground'>
                  Loading connected platforms...
                </p>
              </div>
            )}

            {!isLoading && activePlatforms.length === 0 && (
              <div className='flex w-full items-center justify-center py-4'>
                <p className='text-sm text-muted-foreground'>
                  No platforms connected yet.{' '}
                  <Link
                    to='/settings/integrations'
                    className='font-medium text-primary underline'
                  >
                    Connect now
                  </Link>
                </p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
