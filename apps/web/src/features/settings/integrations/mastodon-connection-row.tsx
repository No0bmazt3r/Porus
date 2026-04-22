import { Button } from '@/components/ui/button'
import { IntegrationIcon } from './integration-icon'
import { ActivePill, ConnectionStatePill } from './connected-account-badges'
import { type MastodonConnection } from './api/get-mastodon-connections'

function resolveConnectionState(status: MastodonConnection['status']): 'connected' | 'issue' {
  return status === 'CONNECTED' ? 'connected' : 'issue'
}

function resolveConnectionLabel(status: MastodonConnection['status']): string {
  if (status === 'CONNECTED') return 'Connected'
  if (status === 'TOKEN_EXPIRED') return 'Expired'
  if (status === 'REFRESH_FAILED') return 'Auth Failed'
  return 'Disconnected'
}

type MastodonConnectionRowProps = {
  connection: MastodonConnection
  mastodonIconUrl: string
  isBusy: boolean
  isFetching: boolean
  onDisconnect: (connectionId: string, mastodonAccountId: string, instanceUrl: string) => void
  onSetPrimary: (connectionId: string, mastodonAccountId: string, instanceUrl: string) => void
}

export function MastodonConnectionRow({
  connection,
  mastodonIconUrl,
  isBusy,
  isFetching,
  onDisconnect,
  onSetPrimary,
}: MastodonConnectionRowProps) {
  const accountLabel = connection.username
    ? `@${connection.username}@${connection.instanceUrl}`
    : connection.mastodonAccountId

  return (
    <li className='flex items-center gap-3 rounded-lg border bg-card px-4 py-3'>
      <div className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted p-1.5'>
        <IntegrationIcon
          app={{
            name: 'Mastodon',
            connected: connection.status === 'CONNECTED',
            iconUrl: mastodonIconUrl,
            desc: 'Mastodon connection',
          }}
          className='size-full object-contain'
        />
      </div>

      <div className='min-w-0 flex-1'>
        <p className='truncate text-sm font-medium'>{accountLabel}</p>
        <p className='truncate text-xs text-muted-foreground'>{connection.instanceUrl}</p>
        {connection.followersCount != null ? (
          <p className='text-xs text-muted-foreground'>
            {connection.followersCount.toLocaleString()} followers
          </p>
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
            onClick={() => onSetPrimary(connection.id, connection.mastodonAccountId, connection.instanceUrl)}
            disabled={isBusy || isFetching}
          >
            {isBusy ? 'Working...' : 'Use this account'}
          </Button>
        ) : null}
        <Button
          size='sm'
          variant='destructive'
          onClick={() => onDisconnect(connection.id, connection.mastodonAccountId, connection.instanceUrl)}
          disabled={isBusy || isFetching}
        >
          {isBusy ? 'Working...' : 'Disconnect'}
        </Button>
      </div>
    </li>
  )
}
