import { Button } from '@/components/ui/button'
import { IntegrationIcon } from './integration-icon'
import { ActivePill, ConnectionStatePill } from './connected-account-badges'
import { type PinterestConnection } from './api/get-pinterest-connections'

function resolveState(s: PinterestConnection['status']): 'live' | 'issue' {
  return s === 'CONNECTED' ? 'live' : 'issue'
}

function resolveLabel(s: PinterestConnection['status']): string {
  if (s === 'CONNECTED') return 'Live'
  if (s === 'TOKEN_EXPIRED') return 'Expired'
  if (s === 'REFRESH_FAILED') return 'Auth Failed'
  return 'Disconnected'
}

type Props = {
  connection: PinterestConnection
  iconUrl: string
  isBusy: boolean
  isFetching: boolean
  onDisconnect: (connectionId: string, pinterestUserId: string) => void
  onSetPrimary: (connectionId: string, pinterestUserId: string) => void
}

export function PinterestConnectionCard({
  connection,
  iconUrl,
  isBusy,
  isFetching,
  onDisconnect,
  onSetPrimary,
}: Props) {
  const label = connection.pinterestUsername
    ? `@${connection.pinterestUsername}`
    : connection.pinterestUserId

  return (
    <div className='relative flex flex-col rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20'>
      <div className='flex items-start justify-between'>
        <div className='flex size-12 items-center justify-center rounded-xl bg-muted p-2'>
          <IntegrationIcon
            app={{
              name: 'Pinterest',
              connected: connection.status === 'CONNECTED',
              iconUrl,
              desc: 'Pinterest connection',
            }}
            className='size-full object-contain'
          />
        </div>
        <div className='flex flex-col items-end gap-1'>
          {connection.isPrimary ? <ActivePill className='h-7 min-w-[82px] justify-center' /> : null}
          <ConnectionStatePill
            state={resolveState(connection.status)}
            label={resolveLabel(connection.status)}
            className='h-6 min-w-[82px]'
          />
        </div>
      </div>

      <div className='mt-4 flex-1'>
        <h3 className='truncate font-semibold text-foreground'>{label}</h3>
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
            onClick={() => onSetPrimary(connection.id, connection.pinterestUserId)}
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
          onClick={() => onDisconnect(connection.id, connection.pinterestUserId)}
          disabled={isBusy || isFetching}
        >
          {isBusy ? 'Working...' : 'Disconnect'}
        </Button>
      </div>
    </div>
  )
}
