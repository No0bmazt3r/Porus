import { Button } from '@/components/ui/button'
import { IntegrationIcon } from './integration-icon'
import { ActivePill, ConnectionStatePill } from './connected-account-badges'
import { type RedditConnection } from './api/get-reddit-connections'

type RedditConnectionCardProps = {
  connection: RedditConnection
  redditIconUrl: string
  isBusy: boolean
  isFetching: boolean
  onDisconnect: (connectionId: string, redditUsername: string) => void
  onSetPrimary: (connectionId: string, redditUsername: string) => void
}

function resolveConnectionState(status: RedditConnection['status']): 'live' | 'issue' {
  return status === 'CONNECTED' ? 'live' : 'issue'
}

function resolveConnectionLabel(status: RedditConnection['status']): string {
  if (status === 'CONNECTED') return 'Live'
  if (status === 'TOKEN_EXPIRED') return 'Expired'
  if (status === 'REFRESH_FAILED') return 'Auth Failed'
  return 'Disconnected'
}

export function RedditConnectionCard({
  connection,
  redditIconUrl,
  isBusy,
  isFetching,
  onDisconnect,
  onSetPrimary,
}: RedditConnectionCardProps) {
  const totalKarma = (connection.linkKarma ?? 0) + (connection.commentKarma ?? 0)

  return (
    <div className='relative flex flex-col rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20'>
      <div className='flex items-start justify-between'>
        <div className='flex size-12 items-center justify-center rounded-xl bg-muted p-2'>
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

        <div className='flex flex-col items-end gap-1'>
          {connection.isPrimary ? <ActivePill className='h-7 min-w-[82px] justify-center' /> : null}
          <ConnectionStatePill
            state={resolveConnectionState(connection.status)}
            label={resolveConnectionLabel(connection.status)}
            className='h-6 min-w-[82px]'
          />
        </div>
      </div>

      <div className='mt-4 flex-1'>
        <h3 className='truncate font-semibold text-foreground'>u/{connection.redditUsername}</h3>
        {totalKarma > 0 && (
          <p className='mt-1 text-xs font-medium text-primary'>
            {totalKarma.toLocaleString()} karma
          </p>
        )}
      </div>

      <div className='mt-6 grid grid-cols-2 gap-2'>
        {!connection.isPrimary && connection.status === 'CONNECTED' ? (
          <Button
            size='sm'
            variant='secondary'
            className='h-9 w-full text-sm font-medium'
            onClick={() => onSetPrimary(connection.id, connection.redditUsername)}
            disabled={isBusy || isFetching}
          >
            {isBusy ? 'Working...' : 'Set active'}
          </Button>
        ) : (
          <div />
        )}
        <Button
          size='sm'
          variant='destructive'
          className='h-9 w-full text-sm font-medium'
          onClick={() => onDisconnect(connection.id, connection.redditUsername)}
          disabled={isBusy || isFetching}
        >
          {isBusy ? 'Working...' : 'Disconnect'}
        </Button>
      </div>
    </div>
  )
}
