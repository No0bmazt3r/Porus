import { Button } from '@/components/ui/button'
import { IntegrationIcon } from './integration-icon'
import { type App } from './types/index'

interface AppListProps {
  apps: App[]
  onConnect: (app: App) => void
  connectingSlug?: string | null
}

export function AppList({ apps, onConnect, connectingSlug }: AppListProps) {
  // Group apps by category
  const groupedApps = apps.reduce(
    (acc, app) => {
      const category = app.category || 'Other'
      if (!acc[category]) {
        acc[category] = []
      }
      acc[category].push(app)
      return acc
    },
    {} as Record<string, App[]>
  )

  return (
    <div className='space-y-8 overflow-auto pb-8'>
      {Object.entries(groupedApps).map(([category, categoryApps]) => (
        <div key={category} className='space-y-4'>
          <h3 className='text-sm font-medium tracking-wider text-muted-foreground uppercase'>
            {category}
          </h3>
          <ul className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
            {categoryApps.map((app) => {
              const isConnectAvailable =
                app.slug === 'instagram' ||
                app.slug === 'bluesky' ||
                app.slug === 'mastodon' ||
                app.slug === 'reddit' ||
                app.slug === 'tumblr' ||
                app.slug === 'pinterest' ||
                app.slug === 'youtube' ||
                app.slug === 'facebook'

              return (
                <li
                  key={app.name}
                  className='rounded-lg border bg-card p-4 transition-shadow hover:shadow-md'
                >
                  <div className='mb-8 flex items-center justify-between'>
                    <div className='flex size-10 items-center justify-center rounded-lg bg-muted p-2'>
                      <IntegrationIcon app={app} className='size-full object-contain' />
                    </div>
                    <Button
                      variant='outline'
                      size='sm'
                      disabled={
                        app.connected ||
                        connectingSlug === app.slug ||
                        !isConnectAvailable
                      }
                      onClick={() => onConnect(app)}
                      className={
                        app.connected
                          ? 'border border-blue-300 bg-blue-50 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-950 dark:hover:bg-blue-900'
                          : !isConnectAvailable
                            ? 'cursor-not-allowed border border-dashed'
                            : ''
                      }
                    >
                      {app.connected
                        ? 'Connected'
                        : !isConnectAvailable
                          ? 'Coming soon'
                          : connectingSlug === app.slug
                            ? 'Connecting...'
                            : 'Connect'}
                    </Button>
                  </div>
                  <div>
                    <h2 className='mb-1 font-semibold'>{app.name}</h2>
                    <p className='line-clamp-2 text-sm text-muted-foreground'>
                      {app.desc}
                    </p>
                    {!isConnectAvailable && (
                      <p className='mt-2 text-xs text-muted-foreground'>
                        OAuth flow for this provider has not been implemented yet.
                      </p>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
      {apps.length === 0 && (
        <div className='flex h-40 items-center justify-center rounded-lg border border-dashed'>
          <p className='text-muted-foreground'>No apps found.</p>
        </div>
      )}
    </div>
  )
}
