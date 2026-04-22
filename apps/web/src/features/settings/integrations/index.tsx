import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AppList } from './app-list'
import { ConnectedAccounts } from './connected-accounts'
import { InstagramOauthStatusAlert } from './instagram-oauth-status-alert'
import { BlueskyConnectDialog } from './bluesky-connect-dialog'
import { MastodonConnectDialog } from './mastodon-connect-dialog'
import { getInstagramAuthUrl } from './api/get-instagram-auth-url'
import { connectBluesky } from './api/connect-bluesky'
import { getMastodonAuthUrl } from './api/get-mastodon-auth-url'
import { getRedditAuthUrl } from './api/get-reddit-auth-url'
import { useIntegrationsCatalog } from './hooks/use-integrations-catalog'
import { useInstagramConnections } from './hooks/use-instagram-connections'
import { useIntegrationsFilter } from './hooks/use-integrations-filter'
import { useInstagramOauthCallback } from './hooks/use-instagram-oauth-callback'
import { useMastodonOauthCallback } from './hooks/use-mastodon-oauth-callback'
import { useRedditOauthCallback } from './hooks/use-reddit-oauth-callback'
import { IntegrationsHeader } from './integrations-header'
import { IntegrationsToolbar } from './integrations-toolbar'
import { type App } from './types'
import { useAuthStore } from '@/stores/auth-store'

export function SettingsIntegrations() {
  const [connectingSlug, setConnectingSlug] = useState<string | null>(null)
  const [blueskyDialogOpen, setBlueskyDialogOpen] = useState(false)
  const [mastodonDialogOpen, setMastodonDialogOpen] = useState(false)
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

  useMastodonOauthCallback({
    onSuccess: () => {
      if (!userId) return
      refetchCatalog()
      void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
      void queryClient.invalidateQueries({ queryKey: ['mastodon', 'connections', userId] })
    },
  })

  useRedditOauthCallback({
    onSuccess: () => {
      if (!userId) return
      refetchCatalog()
      void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
      void queryClient.invalidateQueries({ queryKey: ['reddit', 'connections', userId] })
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

    if (app.slug === 'mastodon') {
      setMastodonDialogOpen(true)
      return
    }

    if (app.slug === 'reddit') {
      try {
        setConnectingSlug(app.slug)
        const redirectTo = `${window.location.pathname}${window.location.search}`
        const authUrl = await getRedditAuthUrl(userId, redirectTo)
        window.location.href = authUrl
      } catch {
        toast.error('Unable to start Reddit connection flow.')
        setConnectingSlug(null)
      }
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

  const handleMastodonConnect = async (instanceUrl: string) => {
    try {
      setConnectingSlug('mastodon')
      const redirectTo = `${window.location.pathname}${window.location.search}`
      if (!userId) throw new Error('User session required')
      const authUrl = await getMastodonAuthUrl(userId, instanceUrl, redirectTo)
      window.location.href = authUrl
    } catch {
      toast.error('Unable to start Mastodon connection flow.')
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

      <MastodonConnectDialog
        open={mastodonDialogOpen}
        onOpenChange={setMastodonDialogOpen}
        onConnect={handleMastodonConnect}
        isConnecting={connectingSlug === 'mastodon'}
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
