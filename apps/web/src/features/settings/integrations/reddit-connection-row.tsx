import { Button } from '@/components/ui/button'
import { IntegrationIcon } from './integration-icon'
import { ActivePill, ConnectionStatePill } from './connected-account-badges'
import { type RedditConnection } from './api/get-reddit-connections'

function resolveConnectionState(status: RedditConnection['status']): 'connected' | 'issue' {
  return status === 'CONNECTED' ? 'connected' : 'issue'
}

function resolveConnectionLabel(status: RedditConnection['status']): string {
  if (status === 'CONNECTED') return 'Connected'
  if (status === 'TOKEN_EXPIRED') return 'Expired'
  if (status === 'REFRESH_FAILED') return 'Auth Failed'
  return 'Disconnected'
}

type RedditConnectionRowProps = {
  connection: RedditConnection
  redditIconUrl: string
  isBusy: boolean
  isFetching: boolean
  onDisconnect: (connectionId: string, redditUsername: string) => void
  onSetPrimary: (connectionId: string, redditUsername: string) => void
}

export function RedditConnectionRow({
  connection,
  redditIconUrl,
  isBusy,
  isFetching,
  onDisconnect,
  onSetPrimary,
}: RedditConnectionRowProps) {
  const totalKarma = (connection.linkKarma ?? 0) + (connection.commentKarma ?? 0)

  return (
    <li className='flex items-center gap-3 rounded-lg border bg-card px-4 py-3'>
      <div className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted p-1.5'>
        <IntegrationIcon
          app={{
            name: 'Reddit',
            connected: connection.status === 'CONNECTED',
            iconUrl: redditIconUrl,
            desc: 'Reddit connection',
          }}
          className='size-full object-contain'
        />
      </div>

      <div className='min-w-0 flex-1'>
        <p className='truncate text-sm font-medium'>u/{connection.redditUsername}</p>
        {totalKarma > 0 ? (
          <p className='text-xs text-muted-foreground'>{totalKarma.toLocaleString()} karma</p>
        ) : null}
      </div>

      <div className='flex shrink-0 items-center gap-2'>
        {connection.isPrimary ? <ActivePill /> : null}
        <ConnectionStatePill
          state={resolveConnectionState(connection.status)}
          label={resolveConnectionLabel(connection.status)}
          className='h-6'
        />
        {!connection.isPrimary && connection.status === 'CONNECTED' ? (
          <Button
            size='sm'
            variant='secondary'
            onClick={() => onSetPrimary(connection.id, connection.redditUsername)}
            disabled={isBusy || isFetching}
          >
            {isBusy ? 'Working...' : 'Use this account'}
          </Button>
        ) : null}
        <Button
          size='sm'
          variant='destructive'
          onClick={() => onDisconnect(connection.id, connection.redditUsername)}
          disabled={isBusy || isFetching}
        >
          {isBusy ? 'Working...' : 'Disconnect'}
        </Button>
      </div>
    </li>
  )
}
