import { Button } from '@/components/ui/button'
import { IntegrationIcon } from './integration-icon'
import { ActivePill, ConnectionStatePill } from './connected-account-badges'
import { type InstagramConnection } from './api/get-instagram-connections'
import { formatFollowerLastUpdated } from './follower-last-updated'

type InstagramConnectionCardProps = {
  connection: InstagramConnection
  instagramIconUrl: string
  followerCount?: number
  followerUpdatedAt?: string
  isBusy: boolean
  isFetching: boolean
  onReconnect: (connectionId: string) => void
  onDisconnect: (connectionId: string, igUserId: string) => void
}

export function InstagramConnectionCard({
  connection,
  instagramIconUrl,
  followerCount,
  followerUpdatedAt,
  isBusy,
  isFetching,
  onReconnect,
  onDisconnect,
}: InstagramConnectionCardProps) {
  const resolvedFollowerCount = followerCount ?? connection.followersCount
  const followerUpdatedLabel = followerUpdatedAt
    ? formatFollowerLastUpdated(followerUpdatedAt)
    : null

  return (
    <div className='relative flex flex-col rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20'>
      <div className='flex items-start justify-between'>
        <div className='flex size-12 items-center justify-center rounded-xl bg-muted p-2'>
          <IntegrationIcon
            app={{
              name: 'Instagram',
              connected: connection.status === 'CONNECTED',
              iconUrl: instagramIconUrl,
              desc: 'Instagram connection',
            }}
            className='size-full object-contain'
          />
        </div>

        <div className='flex flex-col items-end gap-1'>
          {connection.isPrimary ? <ActivePill className='h-7 min-w-[82px] justify-center' /> : null}
          <ConnectionStatePill
            state={connection.status === 'CONNECTED' ? 'live' : 'issue'}
            label={connection.status === 'CONNECTED' ? 'Live' : 'Issue'}
            className='h-6 min-w-[82px]'
          />
        </div>
      </div>

      <div className='mt-4 flex-1'>
        <h3 className='truncate font-semibold text-foreground'>
          {connection.username ? `@${connection.username}` : connection.name ?? connection.pageName}
        </h3>
        <p className='truncate text-xs text-muted-foreground'>
          {connection.pageName || 'Instagram Business'}
        </p>
        {resolvedFollowerCount != null && (
          <p className='mt-1 text-xs font-medium text-primary'>
            {resolvedFollowerCount.toLocaleString()} followers
            {followerUpdatedLabel ? ` • Updated ${followerUpdatedLabel}` : ''}
          </p>
        )}
      </div>

      <div className='mt-6 grid grid-cols-2 gap-2'>
        <Button
          size='sm'
          variant='outline'
          className='h-9 w-full text-sm font-medium'
          onClick={() => onReconnect(connection.id)}
          disabled={isBusy || isFetching}
        >
          {isBusy ? 'Working...' : 'Reconnect'}
        </Button>
        <Button
          size='sm'
          variant='destructive'
          className='h-9 w-full text-sm font-medium'
          onClick={() => onDisconnect(connection.id, connection.igUserId)}
          disabled={isBusy || isFetching}
        >
          {isBusy ? 'Working...' : 'Disconnect'}
        </Button>
      </div>
    </div>
  )
}
