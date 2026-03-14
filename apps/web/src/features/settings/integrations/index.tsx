import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AppList } from './app-list'
import { ConnectedAccounts } from './connected-accounts'
import { getInstagramAuthUrl } from './api/get-instagram-auth-url'
import { useIntegrationsCatalog } from './hooks/use-integrations-catalog'
import { useInstagramConnections } from './hooks/use-instagram-connections'
import { useIntegrationsFilter } from './hooks/use-integrations-filter'
import { IntegrationsHeader } from './integrations-header'
import { IntegrationsToolbar } from './integrations-toolbar'
import { type App } from './types'
import { useAuthStore } from '@/stores/auth-store'
import { Route } from '@/routes/_authenticated/settings/integrations'

export function SettingsIntegrations() {
  const [connectingSlug, setConnectingSlug] = useState<string | null>(null)
  const { auth } = useAuthStore()
  const userId = auth.user?.accountNo ?? 'ACC001'
  const navigate = useNavigate()

  // Read OAuth callback query params injected by the backend redirect
  const { connected, error } = Route.useSearch()
  const oauthStatusMessage =
    connected === 'instagram'
      ? 'Instagram account connected successfully.'
      : error
        ? `Connection failed: ${decodeURIComponent(error)}`
        : null

  const { apps, isLoading, isError, refetch: refetchCatalog } = useIntegrationsCatalog()
  const { refetch: refetchConnections } = useInstagramConnections()

  // React to OAuth callback params and clear them from the URL after handling.
  useEffect(() => {
    if (connected === 'instagram') {
      toast.success('Instagram account connected successfully!')
      refetchCatalog()
      refetchConnections()
      void navigate({ to: '/settings/integrations', search: {}, replace: true })
    } else if (error) {
      toast.error(`Connection failed: ${decodeURIComponent(error)}`)
      void navigate({ to: '/settings/integrations', search: {}, replace: true })
    }
  }, [connected, error, navigate, refetchCatalog, refetchConnections])

  const {
    sort,
    appType,
    searchTerm,
    category,
    filteredApps,
    handleSearch,
    handleTypeChange,
    handleSortChange,
    handleCategoryChange,
  } = useIntegrationsFilter({ initialApps: apps })

  const categories = Array.from(
    new Set(apps.map((app) => app.category).filter(Boolean) as string[])
  )

  const handleConnect = async (app: App) => {
    if (!app.slug || app.connected) return

    if (app.slug !== 'instagram') {
      toast.info(`${app.name} connect flow is not implemented yet.`)
      return
    }

    try {
      setConnectingSlug(app.slug)
      const authUrl = await getInstagramAuthUrl(userId)
      window.location.href = authUrl
    } catch {
      toast.error('Unable to start Instagram connection flow.')
      setConnectingSlug(null)
    }
  }

  return (
    <div className='flex w-full flex-1 flex-col'>
      <IntegrationsHeader />
      <Separator className='my-4 flex-none' />
      <IntegrationsToolbar
        searchTerm={searchTerm}
        handleSearch={handleSearch}
        appType={appType}
        handleTypeChange={handleTypeChange}
        sort={sort}
        handleSortChange={handleSortChange}
        category={category}
        handleCategoryChange={handleCategoryChange}
        categories={categories}
      />
      <Separator className='my-4 flex-none shadow-sm' />

      {oauthStatusMessage ? (
        <Alert>
          <AlertTitle>Instagram OAuth Status</AlertTitle>
          <AlertDescription>{oauthStatusMessage}</AlertDescription>
        </Alert>
      ) : null}

      {isLoading ? (
        <div className='flex h-40 items-center justify-center rounded-lg border border-dashed'>
          <p className='text-muted-foreground'>Loading integrations...</p>
        </div>
      ) : null}

      {isError ? (
        <Alert variant='destructive'>
          <AlertTitle>Unable to load integrations</AlertTitle>
          <AlertDescription>
            The integrations catalog could not be loaded. Please check the API
            server and try again.
          </AlertDescription>
        </Alert>
      ) : null}

      {!isLoading && !isError ? (
        <AppList
          apps={filteredApps}
          onConnect={handleConnect}
          connectingSlug={connectingSlug}
        />
      ) : null}

      <Separator className='my-6 flex-none' />

      <div className='space-y-3'>
        <h2 className='text-sm font-semibold'>Connected accounts</h2>
        <ConnectedAccounts />
      </div>
    </div>
  )
}
