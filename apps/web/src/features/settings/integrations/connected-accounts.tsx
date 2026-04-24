import { useEffect, useMemo, useState } from 'react'
import { Plus, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getApiBaseUrl } from './api/get-integrations-catalog'
import { useInstagramConnections } from './hooks/use-instagram-connections'
import { useInstagramFollowerStats } from './hooks/use-instagram-follower-stats'
import { useBlueskyConnections } from './hooks/use-bluesky-connections'
import { useMastodonConnections } from './hooks/use-mastodon-connections'
import { useRedditConnections } from './hooks/use-reddit-connections'
import { useTumblrConnections } from './hooks/use-tumblr-connections'
import { usePinterestConnections } from './hooks/use-pinterest-connections'
import { useYoutubeConnections } from './hooks/use-youtube-connections'
import { useFacebookConnections } from './hooks/use-facebook-connections'
import { useIntegrationsCatalog } from './hooks/use-integrations-catalog'
import { useAuthStore } from '@/stores/auth-store'
import { useInstagramConnectionActions } from './use-instagram-connection-actions'
import { useBlueskyConnectionActions } from './use-bluesky-connection-actions'
import { useMastodonConnectionActions } from './use-mastodon-connection-actions'
import { useRedditConnectionActions } from './use-reddit-connection-actions'
import { useTumblrConnectionActions } from './use-tumblr-connection-actions'
import { usePinterestConnectionActions } from './use-pinterest-connection-actions'
import { useYoutubeConnectionActions } from './use-youtube-connection-actions'
import { useFacebookConnectionActions } from './use-facebook-connection-actions'
import { cn } from '@/lib/utils'
import {
  ConnectedAccountsViewToggle,
  type ConnectedAccountsViewMode,
} from './connected-accounts-view-toggle'
import { InstagramConnectionRow } from './instagram-connection-row'
import { BlueskyConnectionRow } from './bluesky-connection-row'
import { MastodonConnectionCard } from './mastodon-connection-card'
import { MastodonConnectionRow } from './mastodon-connection-row'
import { RedditConnectionCard } from './reddit-connection-card'
import { RedditConnectionRow } from './reddit-connection-row'
import { TumblrConnectionCard } from './tumblr-connection-card'
import { TumblrConnectionRow } from './tumblr-connection-row'
import { PinterestConnectionCard } from './pinterest-connection-card'
import { PinterestConnectionRow } from './pinterest-connection-row'
import { YoutubeConnectionCard } from './youtube-connection-card'
import { YoutubeConnectionRow } from './youtube-connection-row'
import { FacebookConnectionCard } from './facebook-connection-card'
import { FacebookConnectionRow } from './facebook-connection-row'
import { ConnectedProviderRow } from './connected-provider-row'
import { InstagramConnectionCard } from './instagram-connection-card'
import { BlueskyConnectionCard } from './bluesky-connection-card'
import { ConnectedProviderCard } from './connected-provider-card'
import { ConnectedAccountsTable } from './connected-accounts-table'

const instagramIconUrl = `${getApiBaseUrl()}/assets/integrations/instagram.svg`
const blueskyIconUrl = `${getApiBaseUrl()}/assets/integrations/bluesky.svg`
const mastodonIconUrl = `${getApiBaseUrl()}/assets/integrations/mastodon.svg`
const redditIconUrl = `${getApiBaseUrl()}/assets/integrations/reddit.svg`
const tumblrIconUrl = `${getApiBaseUrl()}/assets/integrations/tumblr.svg`
const pinterestIconUrl = `${getApiBaseUrl()}/assets/integrations/pinterest.svg`
const youtubeIconUrl = `${getApiBaseUrl()}/assets/integrations/youtube.svg`
const facebookIconUrl = `${getApiBaseUrl()}/assets/integrations/facebook.svg`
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
  const { connections: blueskyConnections, isLoading: isBlueskyLoading, isFetching: isBlueskyFetching, refetch: refetchBluesky } = useBlueskyConnections()
  const { connections: mastodonConnections, isLoading: isMastodonLoading, isFetching: isMastodonFetching, refetch: refetchMastodon } = useMastodonConnections()
  const { connections: redditConnections, isLoading: isRedditLoading, isFetching: isRedditFetching, refetch: refetchReddit } = useRedditConnections()
  const { connections: tumblrConnections, isLoading: isTumblrLoading, isFetching: isTumblrFetching, refetch: refetchTumblr } = useTumblrConnections()
  const { connections: pinterestConnections, isLoading: isPinterestLoading, isFetching: isPinterestFetching, refetch: refetchPinterest } = usePinterestConnections()
  const { connections: youtubeConnections, isLoading: isYoutubeLoading, isFetching: isYoutubeFetching, refetch: refetchYoutube } = useYoutubeConnections()
  const { connections: facebookConnections, isLoading: isFacebookLoading, isFetching: isFacebookFetching, refetch: refetchFacebook } = useFacebookConnections()
  const { apps, isLoading: isCatalogLoading } = useIntegrationsCatalog()
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const {
    actingConnectionId,
    isConnectingAnother,
    connectAnother,
    reconnectConnection,
    disconnectConnection,
    makePrimaryConnection,
  } = useInstagramConnectionActions(userId, refetch)

  const {
    actingConnectionId: blueskyActingConnectionId,
    disconnectConnection: disconnectBlueskyConnection,
    makePrimaryConnection: makeBlueskyPrimaryConnection,
  } = useBlueskyConnectionActions(refetchBluesky)

  const {
    actingConnectionId: mastodonActingConnectionId,
    disconnectConnection: disconnectMastodonConnection,
    makePrimaryConnection: makeMastodonPrimaryConnection,
  } = useMastodonConnectionActions(refetchMastodon)

  const {
    actingConnectionId: redditActingConnectionId,
    disconnectConnection: disconnectRedditConnection,
    makePrimaryConnection: makeRedditPrimaryConnection,
  } = useRedditConnectionActions(refetchReddit)

  const {
    actingConnectionId: tumblrActingConnectionId,
    disconnectConnection: disconnectTumblrConnection,
    makePrimaryConnection: makeTumblrPrimaryConnection,
  } = useTumblrConnectionActions(refetchTumblr)

  const {
    actingConnectionId: pinterestActingConnectionId,
    disconnectConnection: disconnectPinterestConnection,
    makePrimaryConnection: makePinterestPrimaryConnection,
  } = usePinterestConnectionActions(refetchPinterest)

  const {
    actingConnectionId: youtubeActingConnectionId,
    disconnectConnection: disconnectYoutubeConnection,
    makePrimaryConnection: makeYoutubePrimaryConnection,
  } = useYoutubeConnectionActions(refetchYoutube)

  const {
    actingConnectionId: facebookActingConnectionId,
    disconnectConnection: disconnectFacebookConnection,
    makePrimaryConnection: makeFacebookPrimaryConnection,
  } = useFacebookConnectionActions(refetchFacebook)

  const connectedApps = useMemo(() => apps.filter((app) => app.connected), [apps])
  const followerStatsQuery = useInstagramFollowerStats(userId, connections)

  const providerApps = useMemo(() => {
    // Exclude providers that have dedicated connection components
    const dedicated = new Set([
      'instagram',
      'bluesky',
      'mastodon',
      'reddit',
      'tumblr',
      'pinterest',
      'youtube',
      'facebook',
    ])
    return connectedApps.filter((app) => !app.slug || !dedicated.has(app.slug))
  }, [connectedApps])

  const hasConnectedAccounts =
    connections.length > 0 ||
    blueskyConnections.length > 0 ||
    mastodonConnections.length > 0 ||
    redditConnections.length > 0 ||
    tumblrConnections.length > 0 ||
    pinterestConnections.length > 0 ||
    youtubeConnections.length > 0 ||
    facebookConnections.length > 0 ||
    providerApps.length > 0

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, viewMode)
    } catch {
      // Ignore localStorage write failures (private mode / restricted environments)
    }
  }, [viewMode])

  if (
    isLoading ||
    isBlueskyLoading ||
    isMastodonLoading ||
    isRedditLoading ||
    isTumblrLoading ||
    isPinterestLoading ||
    isYoutubeLoading ||
    isFacebookLoading ||
    isCatalogLoading
  ) {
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
          {connections.length > 0 ||
          blueskyConnections.length > 0 ||
          mastodonConnections.length > 0 ||
          redditConnections.length > 0 ||
          tumblrConnections.length > 0 ||
          pinterestConnections.length > 0 ||
          youtubeConnections.length > 0 ||
          facebookConnections.length > 0 ? (
            <Button
              size='sm'
              variant='outline'
              onClick={() => void followerStatsQuery.refetch()}
              disabled={followerStatsQuery.isFetching}
              className='gap-2'
            >
              <RefreshCw className='size-4' />
              {followerStatsQuery.isFetching ? 'Refreshing...' : 'Refresh'}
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

          {blueskyConnections.map((connection) => (
            <BlueskyConnectionRow
              key={connection.id}
              connection={connection}
              blueskyIconUrl={blueskyIconUrl}
              isBusy={blueskyActingConnectionId === connection.id}
              isFetching={isBlueskyFetching}
              onDisconnect={disconnectBlueskyConnection}
              onSetPrimary={makeBlueskyPrimaryConnection}
            />
          ))}

          {mastodonConnections.map((connection) => (
            <MastodonConnectionRow
              key={connection.id}
              connection={connection}
              mastodonIconUrl={mastodonIconUrl}
              isBusy={mastodonActingConnectionId === connection.id}
              isFetching={isMastodonFetching}
              onDisconnect={disconnectMastodonConnection}
              onSetPrimary={makeMastodonPrimaryConnection}
            />
          ))}

          {redditConnections.map((connection) => (
            <RedditConnectionRow
              key={connection.id}
              connection={connection}
              redditIconUrl={redditIconUrl}
              isBusy={redditActingConnectionId === connection.id}
              isFetching={isRedditFetching}
              onDisconnect={disconnectRedditConnection}
              onSetPrimary={makeRedditPrimaryConnection}
            />
          ))}

          {tumblrConnections.map((connection) => (
            <TumblrConnectionRow
              key={connection.id}
              connection={connection}
              iconUrl={tumblrIconUrl}
              isBusy={tumblrActingConnectionId === connection.id}
              isFetching={isTumblrFetching}
              onDisconnect={disconnectTumblrConnection}
              onSetPrimary={makeTumblrPrimaryConnection}
            />
          ))}

          {pinterestConnections.map((connection) => (
            <PinterestConnectionRow
              key={connection.id}
              connection={connection}
              iconUrl={pinterestIconUrl}
              isBusy={pinterestActingConnectionId === connection.id}
              isFetching={isPinterestFetching}
              onDisconnect={disconnectPinterestConnection}
              onSetPrimary={makePinterestPrimaryConnection}
            />
          ))}

          {youtubeConnections.map((connection) => (
            <YoutubeConnectionRow
              key={connection.id}
              connection={connection}
              iconUrl={youtubeIconUrl}
              isBusy={youtubeActingConnectionId === connection.id}
              isFetching={isYoutubeFetching}
              onDisconnect={disconnectYoutubeConnection}
              onSetPrimary={makeYoutubePrimaryConnection}
            />
          ))}

          {facebookConnections.map((connection) => (
            <FacebookConnectionRow
              key={connection.id}
              connection={connection}
              iconUrl={facebookIconUrl}
              isBusy={facebookActingConnectionId === connection.id}
              isFetching={isFacebookFetching}
              onDisconnect={disconnectFacebookConnection}
              onSetPrimary={makeFacebookPrimaryConnection}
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

          {blueskyConnections.map((connection) => (
            <BlueskyConnectionCard
              key={connection.id}
              connection={connection}
              blueskyIconUrl={blueskyIconUrl}
              isBusy={blueskyActingConnectionId === connection.id}
              isFetching={isBlueskyFetching}
              onDisconnect={disconnectBlueskyConnection}
              onSetPrimary={makeBlueskyPrimaryConnection}
            />
          ))}

          {mastodonConnections.map((connection) => (
            <MastodonConnectionCard
              key={connection.id}
              connection={connection}
              mastodonIconUrl={mastodonIconUrl}
              isBusy={mastodonActingConnectionId === connection.id}
              isFetching={isMastodonFetching}
              onDisconnect={disconnectMastodonConnection}
              onSetPrimary={makeMastodonPrimaryConnection}
            />
          ))}

          {redditConnections.map((connection) => (
            <RedditConnectionCard
              key={connection.id}
              connection={connection}
              redditIconUrl={redditIconUrl}
              isBusy={redditActingConnectionId === connection.id}
              isFetching={isRedditFetching}
              onDisconnect={disconnectRedditConnection}
              onSetPrimary={makeRedditPrimaryConnection}
            />
          ))}

          {tumblrConnections.map((connection) => (
            <TumblrConnectionCard
              key={connection.id}
              connection={connection}
              iconUrl={tumblrIconUrl}
              isBusy={tumblrActingConnectionId === connection.id}
              isFetching={isTumblrFetching}
              onDisconnect={disconnectTumblrConnection}
              onSetPrimary={makeTumblrPrimaryConnection}
            />
          ))}

          {pinterestConnections.map((connection) => (
            <PinterestConnectionCard
              key={connection.id}
              connection={connection}
              iconUrl={pinterestIconUrl}
              isBusy={pinterestActingConnectionId === connection.id}
              isFetching={isPinterestFetching}
              onDisconnect={disconnectPinterestConnection}
              onSetPrimary={makePinterestPrimaryConnection}
            />
          ))}

          {youtubeConnections.map((connection) => (
            <YoutubeConnectionCard
              key={connection.id}
              connection={connection}
              iconUrl={youtubeIconUrl}
              isBusy={youtubeActingConnectionId === connection.id}
              isFetching={isYoutubeFetching}
              onDisconnect={disconnectYoutubeConnection}
              onSetPrimary={makeYoutubePrimaryConnection}
            />
          ))}

          {facebookConnections.map((connection) => (
            <FacebookConnectionCard
              key={connection.id}
              connection={connection}
              iconUrl={facebookIconUrl}
              isBusy={facebookActingConnectionId === connection.id}
              isFetching={isFacebookFetching}
              onDisconnect={disconnectFacebookConnection}
              onSetPrimary={makeFacebookPrimaryConnection}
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
