import { Button } from '@/components/ui/button'
import { IntegrationIcon } from './integration-icon'
import { ActivePill, ConnectionStatePill } from './connected-account-badges'
import { type BlueskyConnection } from './api/get-bluesky-connections'

type BlueskyConnectionCardProps = {
  connection: BlueskyConnection
  blueskyIconUrl: string
  isBusy: boolean
  isFetching: boolean
  onDisconnect: (connectionId: string, bskyDid: string) => void
  onSetPrimary: (connectionId: string, bskyDid: string) => void
}

function resolveConnectionState(status: BlueskyConnection['status']): 'live' | 'issue' {
  return status === 'CONNECTED' ? 'live' : 'issue'
}

function resolveConnectionLabel(status: BlueskyConnection['status']): string {
  if (status === 'CONNECTED') return 'Live'
  if (status === 'TOKEN_EXPIRED') return 'Expired'
  if (status === 'REFRESH_FAILED') return 'Auth Failed'
  return 'Disconnected'
}

export function BlueskyConnectionCard({
  connection,
  blueskyIconUrl,
  isBusy,
  isFetching,
  onDisconnect,
  onSetPrimary,
}: BlueskyConnectionCardProps) {
  return (
    <div className='relative flex flex-col rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20'>
      <div className='flex items-start justify-between'>
        <div className='flex size-12 items-center justify-center rounded-xl bg-muted p-2'>
          <IntegrationIcon
            app={{
              name: 'Bluesky',
              connected: connection.status === 'CONNECTED',
              iconUrl: blueskyIconUrl,
              desc: 'Bluesky connection',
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
        <h3 className='truncate font-semibold text-foreground'>
          {connection.handle ? `@${connection.handle}` : connection.bskyDid}
        </h3>
        <p className='truncate text-xs text-muted-foreground'>Bluesky</p>
        {connection.followersCount != null && (
          <p className='mt-1 text-xs font-medium text-primary'>
            {connection.followersCount.toLocaleString()} followers
          </p>
        )}
      </div>

      <div className='mt-6 grid grid-cols-2 gap-2'>
        {!connection.isPrimary && connection.status === 'CONNECTED' ? (
          <Button
            size='sm'
            variant='secondary'
            className='h-9 w-full text-sm font-medium'
            onClick={() => onSetPrimary(connection.id, connection.bskyDid)}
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
          onClick={() => onDisconnect(connection.id, connection.bskyDid)}
          disabled={isBusy || isFetching}
        >
          {isBusy ? 'Working...' : 'Disconnect'}
        </Button>
      </div>
    </div>
  )
}
