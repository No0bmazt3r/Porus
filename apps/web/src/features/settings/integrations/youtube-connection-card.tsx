import { Button } from '@/components/ui/button'
import { IntegrationIcon } from './integration-icon'
import { ActivePill, ConnectionStatePill } from './connected-account-badges'
import { type YoutubeConnection } from './api/get-youtube-connections'

function resolveState(s: YoutubeConnection['status']): 'live' | 'issue' {
  return s === 'CONNECTED' ? 'live' : 'issue'
}

function resolveLabel(s: YoutubeConnection['status']): string {
  if (s === 'CONNECTED') return 'Live'
  if (s === 'TOKEN_EXPIRED') return 'Expired'
  if (s === 'REFRESH_FAILED') return 'Auth Failed'
  return 'Disconnected'
}

type Props = {
  connection: YoutubeConnection
  iconUrl: string
  isBusy: boolean
  isFetching: boolean
  onDisconnect: (connectionId: string, youtubeChannelId: string) => void
  onSetPrimary: (connectionId: string, youtubeChannelId: string) => void
}

export function YoutubeConnectionCard({
  connection,
  iconUrl,
  isBusy,
  isFetching,
  onDisconnect,
  onSetPrimary,
}: Props) {
  const label = connection.channelTitle ?? connection.youtubeChannelId

  return (
    <div className='relative flex flex-col rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20'>
      <div className='flex items-start justify-between'>
        <div className='flex size-12 items-center justify-center rounded-xl bg-muted p-2'>
          <IntegrationIcon
            app={{
              name: 'YouTube',
              connected: connection.status === 'CONNECTED',
              iconUrl,
              desc: 'YouTube connection',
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
        {connection.channelHandle ? (
          <p className='truncate text-xs text-muted-foreground'>{connection.channelHandle}</p>
        ) : null}
        {connection.subscriberCount != null && (
          <p className='mt-1 text-xs font-medium text-primary'>
            {connection.subscriberCount.toLocaleString()} subscribers
          </p>
        )}
      </div>

      <div className='mt-6 grid grid-cols-2 gap-2'>
        {!connection.isPrimary && connection.status === 'CONNECTED' ? (
          <Button
            size='sm'
            variant='secondary'
            className='h-9 w-full text-sm font-medium'
            onClick={() => onSetPrimary(connection.id, connection.youtubeChannelId)}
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
          onClick={() => onDisconnect(connection.id, connection.youtubeChannelId)}
          disabled={isBusy || isFetching}
        >
          {isBusy ? 'Working...' : 'Disconnect'}
        </Button>
      </div>
    </div>
  )
}
