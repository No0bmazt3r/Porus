import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getApiBaseUrl } from './api/get-integrations-catalog'
import { useInstagramConnections } from './hooks/use-instagram-connections'
import { useAuthStore } from '@/stores/auth-store'
import { InstagramConnectionRow } from './instagram-connection-row'
import { useInstagramConnectionActions } from './use-instagram-connection-actions'

const instagramIconUrl = `${getApiBaseUrl()}/assets/integrations/instagram.svg`

export function ConnectedAccounts() {
  const { connections, isLoading, isFetching, isError, refetch } = useInstagramConnections()
  const { auth } = useAuthStore()
  const userId = auth.user?.accountNo ?? 'ACC001'
  const {
    actingConnectionId,
    isConnectingAnother,
    connectAnother,
    reconnectConnection,
    disconnectConnection,
    makePrimaryConnection,
  } = useInstagramConnectionActions(userId, refetch)

  if (isLoading) {
    return (
      <div className='space-y-3'>
        <Skeleton className='h-16 w-full rounded-lg' />
        <Skeleton className='h-16 w-full rounded-lg' />
      </div>
    )
  }

  if (isError) {
    return (
      <p className='text-sm text-destructive'>
        Could not load connected accounts.
      </p>
    )
  }

  if (connections.length === 0) {
    return (
      <div className='flex items-center justify-between gap-3 rounded-lg border border-dashed px-4 py-3'>
        <p className='text-sm text-muted-foreground'>No accounts connected yet.</p>
        <Button
          size='sm'
          onClick={connectAnother}
          disabled={isConnectingAnother}
        >
          {isConnectingAnother ? 'Connecting...' : 'Connect account'}
        </Button>
      </div>
    )
  }

  return (
    <div className='space-y-3'>
      <div className='flex items-center justify-end'>
        <Button
          size='sm'
          variant='outline'
          onClick={connectAnother}
          disabled={isConnectingAnother}
        >
          {isConnectingAnother ? 'Connecting...' : 'Connect another account'}
        </Button>
      </div>
      <ul className='space-y-3'>
        {connections.map((connection) => (
          <InstagramConnectionRow
            key={connection.id}
            connection={connection}
            instagramIconUrl={instagramIconUrl}
            isBusy={actingConnectionId === connection.id}
            isFetching={isFetching}
            onReconnect={reconnectConnection}
            onDisconnect={disconnectConnection}
            onSetPrimary={makePrimaryConnection}
          />
        ))}
      </ul>
    </div>
  )
}
