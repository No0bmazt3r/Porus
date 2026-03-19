import { useEffect, useMemo, useState } from 'react'
import { Plus, RefreshCw } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getApiBaseUrl } from './api/get-integrations-catalog'
import { getInstagramFollowerStats } from './api/get-instagram-follower-stats'
import { useInstagramConnections } from './hooks/use-instagram-connections'
import { useIntegrationsCatalog } from './hooks/use-integrations-catalog'
import { useAuthStore } from '@/stores/auth-store'
import { useInstagramConnectionActions } from './use-instagram-connection-actions'
import { cn } from '@/lib/utils'
import {
  ConnectedAccountsViewToggle,
  type ConnectedAccountsViewMode,
} from './connected-accounts-view-toggle'
import { InstagramConnectionRow } from './instagram-connection-row'
import { ConnectedProviderRow } from './connected-provider-row'
import { InstagramConnectionCard } from './instagram-connection-card'
import { ConnectedProviderCard } from './connected-provider-card'
import { ConnectedAccountsTable } from './connected-accounts-table'

const instagramIconUrl = `${getApiBaseUrl()}/assets/integrations/instagram.svg`
const VIEW_MODE_STORAGE_KEY = 'settings.integrations.connectedAccountsViewMode'
const DEFAULT_VIEW_MODE: ConnectedAccountsViewMode = 'grid'

function getInitialViewMode(): ConnectedAccountsViewMode {
  try {
    const raw = localStorage.getItem(VIEW_MODE_STORAGE_KEY)
    if (raw === 'grid' || raw === 'large' || raw === 'list' || raw === 'table') {
      return raw
    }
  } catch {
    return DEFAULT_VIEW_MODE
  }

  return DEFAULT_VIEW_MODE
}

export function ConnectedAccounts() {
  const [viewMode, setViewMode] = useState<ConnectedAccountsViewMode>(getInitialViewMode)
  const { connections, isLoading, isFetching, isError, refetch } = useInstagramConnections()
  const { apps, isLoading: isCatalogLoading } = useIntegrationsCatalog()
  const { auth } = useAuthStore()
  const userId = auth.user?.accountNo ?? 'ACC001'

  const {
    actingConnectionId,
    isConnectingAnother,
    connectAnother,
    reconnectConnection,
    disconnectConnection,
    makePrimaryConnection,
  } = useInstagramConnectionActions(userId, refetch)

  const connectedApps = useMemo(() => apps.filter((app) => app.connected), [apps])

  type FollowerSnapshot = {
    count: number
    fetchedAt: string
  }

  const followerStatsQuery = useQuery({
    queryKey: ['instagram', 'followers-stats', userId, connections.map((c) => c.igUserId).join(',')],
    enabled: connections.length > 0,
    staleTime: 30 * 1000,
    refetchOnMount: 'always',
    queryFn: async () => {
      const settled = await Promise.allSettled(
        connections.map(async (connection) => {
          const stats = await getInstagramFollowerStats(userId, connection.igUserId)
          return [connection.igUserId, stats.currentCount, new Date().toISOString()] as const
        })
      )

      const map: Record<string, FollowerSnapshot> = {}
      for (const result of settled) {
        if (result.status === 'fulfilled') {
          const [igUserId, currentCount, fetchedAt] = result.value
          map[igUserId] = {
            count: currentCount,
            fetchedAt,
          }
        }
      }

      return map
    },
  })

  const providerApps = useMemo(() => {
    const nonInstagramApps = connectedApps.filter((app) => app.slug !== 'instagram')
    const hasInstagramCatalogEntry = connectedApps.some((app) => app.slug === 'instagram')

    if (hasInstagramCatalogEntry && connections.length === 0) {
      return connectedApps
    }

    return nonInstagramApps
  }, [connectedApps, connections.length])

  const hasConnectedAccounts = connections.length > 0 || providerApps.length > 0

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, viewMode)
    } catch {
      // Ignore localStorage write failures (private mode / restricted environments)
    }
  }, [viewMode])

  if (isLoading || isCatalogLoading) {
    return (
      <div className='space-y-3'>
        <Skeleton className='h-16 w-full rounded-lg' />
        <Skeleton className='h-16 w-full rounded-lg' />
      </div>
    )
  }

  if (isError) {
    return <p className='text-sm text-destructive'>Could not load connected accounts.</p>
  }

  if (!hasConnectedAccounts) {
    return (
      <div className='flex items-center justify-between gap-3 rounded-lg border border-dashed px-4 py-3'>
        <p className='text-sm text-muted-foreground'>No accounts connected yet.</p>
        <Button size='sm' onClick={connectAnother} disabled={isConnectingAnother}>
          {isConnectingAnother ? 'Connecting...' : 'Connect account'}
        </Button>
      </div>
    )
  }

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <ConnectedAccountsViewToggle viewMode={viewMode} setViewMode={setViewMode} />

        <div className='flex items-center gap-2'>
          {connections.length > 0 ? (
            <Button
              size='sm'
              variant='outline'
              onClick={() => void followerStatsQuery.refetch()}
              disabled={followerStatsQuery.isFetching}
              className='gap-2'
            >
              <RefreshCw className='size-4' />
              {followerStatsQuery.isFetching ? 'Refreshing...' : 'Refresh followers'}
            </Button>
          ) : null}

          <Button
            size='sm'
            variant='outline'
            onClick={connectAnother}
            disabled={isConnectingAnother}
            className='gap-2'
          >
            {isConnectingAnother ? (
              'Connecting...'
            ) : (
              <>
                <Plus className='size-4' />
                <span>Connect another</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {viewMode === 'table' ? (
        <ConnectedAccountsTable
          connections={connections}
          providerApps={providerApps}
          actingConnectionId={actingConnectionId}
          isFetching={isFetching}
          onReconnect={reconnectConnection}
          onDisconnect={disconnectConnection}
          onSetPrimary={makePrimaryConnection}
        />
      ) : viewMode === 'list' ? (
        <ul className='space-y-3'>
          {connections.map((connection) => (
            <InstagramConnectionRow
              key={connection.id}
              connection={connection}
              instagramIconUrl={instagramIconUrl}
              followerCount={followerStatsQuery.data?.[connection.igUserId]?.count}
              followerUpdatedAt={followerStatsQuery.data?.[connection.igUserId]?.fetchedAt}
              isBusy={actingConnectionId === connection.id}
              isFetching={isFetching}
              onReconnect={reconnectConnection}
              onDisconnect={disconnectConnection}
              onSetPrimary={makePrimaryConnection}
            />
          ))}

          {providerApps.map((app) => (
            <ConnectedProviderRow key={app.slug ?? app.name} app={app} />
          ))}
        </ul>
      ) : (
        <div
          className={cn(
            'grid gap-4',
            viewMode === 'large'
              ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          )}
        >
          {connections.map((connection) => (
            <InstagramConnectionCard
              key={connection.id}
              connection={connection}
              instagramIconUrl={instagramIconUrl}
              followerCount={followerStatsQuery.data?.[connection.igUserId]?.count}
              followerUpdatedAt={followerStatsQuery.data?.[connection.igUserId]?.fetchedAt}
              isBusy={actingConnectionId === connection.id}
              isFetching={isFetching}
              onReconnect={reconnectConnection}
              onDisconnect={disconnectConnection}
            />
          ))}

          {providerApps.map((app) => (
            <ConnectedProviderCard key={app.slug ?? app.name} app={app} />
          ))}
        </div>
      )}
    </div>
  )
}
