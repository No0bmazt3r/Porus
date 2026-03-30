import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AppList } from './app-list'
import { ConnectedAccounts } from './connected-accounts'
import { InstagramOauthStatusAlert } from './instagram-oauth-status-alert'
import { BlueskyConnectDialog } from './bluesky-connect-dialog'
import { getInstagramAuthUrl } from './api/get-instagram-auth-url'
import { connectBluesky } from './api/connect-bluesky'
import { useIntegrationsCatalog } from './hooks/use-integrations-catalog'
import { useInstagramConnections } from './hooks/use-instagram-connections'
import { useIntegrationsFilter } from './hooks/use-integrations-filter'
import { useInstagramOauthCallback } from './hooks/use-instagram-oauth-callback'
import { IntegrationsHeader } from './integrations-header'
import { IntegrationsToolbar } from './integrations-toolbar'
import { type App } from './types'
import { useAuthStore } from '@/stores/auth-store'

export function SettingsIntegrations() {
  const [connectingSlug, setConnectingSlug] = useState<string | null>(null)
  const [blueskyDialogOpen, setBlueskyDialogOpen] = useState(false)
  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const { apps, isLoading, isError, refetch: refetchCatalog } = useIntegrationsCatalog()
  const { refetch: refetchConnections } = useInstagramConnections()

  const { statusMessage: oauthStatusMessage } = useInstagramOauthCallback({
    onSuccess: () => {
      if (!userId) {
        return
      }

      refetchCatalog()
      refetchConnections()
      void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
      void queryClient.invalidateQueries({ queryKey: ['instagram', 'connections', userId] })
      void queryClient.invalidateQueries({ queryKey: ['instagram', 'followers-stats', userId] })
    },
  })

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
    if (!userId) {
      toast.error('Please sign in first')
      return
    }

    if (!app.slug || app.connected) return

    if (app.slug === 'bluesky') {
      setBlueskyDialogOpen(true)
      return
    }

    if (app.slug !== 'instagram') {
      toast.info(`${app.name} connect flow is not implemented yet.`)
      return
    }

    try {
      setConnectingSlug(app.slug)
      const redirectTo = `${window.location.pathname}${window.location.search}`
      const authUrl = await getInstagramAuthUrl(userId, redirectTo)
      window.location.href = authUrl
    } catch {
      toast.error('Unable to start Instagram connection flow.')
      setConnectingSlug(null)
    }
  }

  const handleBlueskyConnect = async (identifier: string, appPassword: string) => {
    try {
      setConnectingSlug('bluesky')
      await connectBluesky(identifier, appPassword)
      toast.success('Bluesky account connected successfully.')
      setBlueskyDialogOpen(false)
      refetchCatalog()
      void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
      void queryClient.invalidateQueries({ queryKey: ['bluesky', 'connections', userId] })
    } catch {
      toast.error('Failed to connect Bluesky. Check your handle and app password.')
    } finally {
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

      <InstagramOauthStatusAlert statusMessage={oauthStatusMessage} />

      <BlueskyConnectDialog
        open={blueskyDialogOpen}
        onOpenChange={setBlueskyDialogOpen}
        onConnect={handleBlueskyConnect}
        isConnecting={connectingSlug === 'bluesky'}
      />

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
        filteredApps.length > 0 ? (
          <AppList
            apps={filteredApps}
            onConnect={handleConnect}
            connectingSlug={connectingSlug}
          />
        ) : (
          <div className='flex h-40 items-center justify-center rounded-lg border border-dashed'>
            <p className='text-muted-foreground'>No apps match this filter.</p>
          </div>
        )
      ) : null}

      <Separator className='my-6 flex-none' />

      <div className='space-y-3'>
        <h2 className='text-sm font-semibold'>Connected accounts</h2>
        <ConnectedAccounts />
      </div>
    </div>
  )
}
