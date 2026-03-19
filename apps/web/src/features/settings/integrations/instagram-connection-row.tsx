import { Button } from '@/components/ui/button'
import { IntegrationIcon } from './integration-icon'
import { type InstagramConnection } from './api/get-instagram-connections'
import { ActivePill, ConnectionStatePill } from './connected-account-badges'
import { formatFollowerLastUpdated } from './follower-last-updated'

function actionLabel(isWorking: boolean, defaultLabel: string) {
  return isWorking ? 'Working...' : defaultLabel
}

type InstagramConnectionRowProps = {
  connection: InstagramConnection
  instagramIconUrl: string
  followerCount?: number
  followerUpdatedAt?: string
  isBusy: boolean
  isFetching: boolean
  onReconnect: (connectionId: string) => void
  onDisconnect: (connectionId: string, igUserId: string) => void
  onSetPrimary: (connectionId: string, igUserId: string) => void
}

export function InstagramConnectionRow({
  connection,
  instagramIconUrl,
  followerCount,
  followerUpdatedAt,
  isBusy,
  isFetching,
  onReconnect,
  onDisconnect,
  onSetPrimary,
}: InstagramConnectionRowProps) {
  const resolvedFollowerCount = followerCount ?? connection.followersCount
  const followerUpdatedLabel = followerUpdatedAt
    ? formatFollowerLastUpdated(followerUpdatedAt)
    : null

  return (
    <li className='flex items-center gap-3 rounded-lg border bg-card px-4 py-3'>
      <div className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted p-1.5'>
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

      <div className='min-w-0 flex-1'>
        <p className='truncate text-sm font-medium'>
          {connection.username ? `@${connection.username}` : connection.name ?? connection.pageName ?? connection.igUserId}
        </p>
        {connection.pageName ? (
          <p className='truncate text-xs text-muted-foreground'>{connection.pageName}</p>
        ) : null}
        {resolvedFollowerCount != null ? (
          <p className='text-xs text-muted-foreground'>
            {resolvedFollowerCount.toLocaleString()} followers
            {followerUpdatedLabel ? ` • Updated ${followerUpdatedLabel}` : ''}
          </p>
        ) : null}
      </div>

      <div className='flex shrink-0 items-center gap-2'>
        {connection.isPrimary ? <ActivePill /> : null}
        <ConnectionStatePill
          state={connection.status === 'CONNECTED' ? 'connected' : 'issue'}
          label={connection.status === 'CONNECTED' ? 'Connected' : 'Issue'}
          className='h-6'
        />
        {!connection.isPrimary && connection.status === 'CONNECTED' ? (
          <Button
            size='sm'
            variant='secondary'
            onClick={() => onSetPrimary(connection.id, connection.igUserId)}
            disabled={isBusy || isFetching}
          >
            {actionLabel(isBusy, 'Use this account')}
          </Button>
        ) : null}
        <Button
          size='sm'
          variant='outline'
          onClick={() => onReconnect(connection.id)}
          disabled={isBusy || isFetching}
        >
          {actionLabel(isBusy, 'Reconnect')}
        </Button>
        <Button
          size='sm'
          variant='destructive'
          onClick={() => onDisconnect(connection.id, connection.igUserId)}
          disabled={isBusy || isFetching}
        >
          {actionLabel(isBusy, 'Disconnect')}
        </Button>
      </div>
    </li>
  )
}