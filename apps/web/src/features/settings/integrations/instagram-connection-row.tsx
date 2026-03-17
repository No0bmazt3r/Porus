import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { IntegrationIcon } from './integration-icon'
import { type InstagramConnection } from './api/get-instagram-connections'

function statusVariant(status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED') {
  if (status === 'CONNECTED') return 'default'
  if (status === 'TOKEN_EXPIRED') return 'destructive'
  return 'secondary'
}

function statusLabel(status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED') {
  if (status === 'CONNECTED') return 'Connected'
  if (status === 'TOKEN_EXPIRED') return 'Token expired'
  return 'Disconnected'
}

function actionLabel(isWorking: boolean, defaultLabel: string) {
  return isWorking ? 'Working...' : defaultLabel
}

type InstagramConnectionRowProps = {
  connection: InstagramConnection
  instagramIconUrl: string
  isBusy: boolean
  isFetching: boolean
  onReconnect: (connectionId: string) => void
  onDisconnect: (connectionId: string, igUserId: string) => void
  onSetPrimary: (connectionId: string, igUserId: string) => void
}

export function InstagramConnectionRow({
  connection,
  instagramIconUrl,
  isBusy,
  isFetching,
  onReconnect,
  onDisconnect,
  onSetPrimary,
}: InstagramConnectionRowProps) {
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
        {connection.followersCount != null ? (
          <p className='text-xs text-muted-foreground'>
            {connection.followersCount.toLocaleString()} followers
          </p>
        ) : null}
      </div>

      <div className='flex shrink-0 items-center gap-2'>
        {connection.isPrimary ? <Badge variant='outline'>Active</Badge> : null}
        <Badge variant={statusVariant(connection.status)}>{statusLabel(connection.status)}</Badge>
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