import { Button } from '@/components/ui/button'
import { IntegrationIcon } from './integration-icon'
import { ActivePill, ConnectionStatePill } from './connected-account-badges'
import { type TumblrConnection } from './api/get-tumblr-connections'

function resolveState(s: TumblrConnection['status']): 'connected' | 'issue' {
  return s === 'CONNECTED' ? 'connected' : 'issue'
}

function resolveLabel(s: TumblrConnection['status']): string {
  if (s === 'CONNECTED') return 'Connected'
  if (s === 'TOKEN_EXPIRED') return 'Expired'
  if (s === 'REFRESH_FAILED') return 'Auth Failed'
  return 'Disconnected'
}

type Props = {
  connection: TumblrConnection
  iconUrl: string
  isBusy: boolean
  isFetching: boolean
  onDisconnect: (connectionId: string, tumblrUserName: string) => void
  onSetPrimary: (connectionId: string, tumblrUserName: string) => void
}

export function TumblrConnectionRow({
  connection,
  iconUrl,
  isBusy,
  isFetching,
  onDisconnect,
  onSetPrimary,
}: Props) {
  return (
    <li className='flex items-center gap-3 rounded-lg border bg-card px-4 py-3'>
      <div className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted p-1.5'>
        <IntegrationIcon
          app={{
            name: 'Tumblr',
            connected: connection.status === 'CONNECTED',
            iconUrl,
            desc: 'Tumblr connection',
          }}
          className='size-full object-contain'
        />
      </div>

      <div className='min-w-0 flex-1'>
        <p className='truncate text-sm font-medium'>{connection.tumblrUserName}</p>
        {connection.primaryBlogName ? (
          <p className='truncate text-xs text-muted-foreground'>Blog: {connection.primaryBlogName}</p>
        ) : null}
      </div>

      <div className='flex shrink-0 items-center gap-2'>
        {connection.isPrimary ? <ActivePill /> : null}
        <ConnectionStatePill
          state={resolveState(connection.status)}
          label={resolveLabel(connection.status)}
          className='h-6'
        />
        {!connection.isPrimary && connection.status === 'CONNECTED' ? (
          <Button
            size='sm'
            variant='secondary'
            onClick={() => onSetPrimary(connection.id, connection.tumblrUserName)}
            disabled={isBusy || isFetching}
          >
            {isBusy ? 'Working...' : 'Use this account'}
          </Button>
        ) : null}
        <Button
          size='sm'
          variant='destructive'
          onClick={() => onDisconnect(connection.id, connection.tumblrUserName)}
          disabled={isBusy || isFetching}
        >
          {isBusy ? 'Working...' : 'Disconnect'}
        </Button>
      </div>
    </li>
  )
}
