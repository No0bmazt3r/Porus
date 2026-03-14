import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useState } from 'react'
import { toast } from 'sonner'
import { IntegrationIcon } from './integration-icon'
import { disconnectInstagramConnection } from './api/disconnect-instagram-connection'
import { getApiBaseUrl } from './api/get-integrations-catalog'
import { getInstagramAuthUrl } from './api/get-instagram-auth-url'
import { setPrimaryInstagramConnection } from './api/set-primary-instagram-connection'
import { useInstagramConnections } from './hooks/use-instagram-connections'
import { useAuthStore } from '@/stores/auth-store'

const instagramIconUrl = `${getApiBaseUrl()}/assets/integrations/instagram.svg`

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

export function ConnectedAccounts() {
  const { connections, isLoading, isFetching, isError, refetch } = useInstagramConnections()
  const { auth } = useAuthStore()
  const userId = auth.user?.accountNo ?? 'ACC001'
  const [actingConnectionId, setActingConnectionId] = useState<string | null>(null)
  const [isConnectingAnother, setIsConnectingAnother] = useState(false)

  const handleConnectAnother = async () => {
    try {
      setIsConnectingAnother(true)
      const authUrl = await getInstagramAuthUrl(userId)
      window.location.href = authUrl
    } catch {
      toast.error('Unable to start Instagram connection flow.')
      setIsConnectingAnother(false)
    }
  }

  const handleReconnect = async (connectionId: string) => {
    try {
      setActingConnectionId(connectionId)
      const authUrl = await getInstagramAuthUrl(userId)
      window.location.href = authUrl
    } catch {
      toast.error('Unable to start reconnect flow.')
      setActingConnectionId(null)
    }
  }

  const handleDisconnect = async (connectionId: string, igUserId: string) => {
    try {
      setActingConnectionId(connectionId)
      await disconnectInstagramConnection(userId, igUserId)
      await refetch()
      toast.success('Instagram account disconnected.')
    } catch {
      toast.error('Unable to disconnect Instagram account.')
    } finally {
      setActingConnectionId(null)
    }
  }

  const handleSetPrimary = async (connectionId: string, igUserId: string) => {
    try {
      setActingConnectionId(connectionId)
      await setPrimaryInstagramConnection(userId, igUserId)
      await refetch()
      toast.success('Active Instagram account updated.')
    } catch {
      toast.error('Unable to switch active Instagram account.')
    } finally {
      setActingConnectionId(null)
    }
  }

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
          onClick={handleConnectAnother}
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
          onClick={handleConnectAnother}
          disabled={isConnectingAnother}
        >
          {isConnectingAnother ? 'Connecting...' : 'Connect another account'}
        </Button>
      </div>
      <ul className='space-y-3'>
      {connections.map((conn) => (
        <li
          key={conn.id}
          className='flex items-center gap-3 rounded-lg border bg-card px-4 py-3'
        >
          <div className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted p-1.5'>
            <IntegrationIcon
              app={{ name: 'Instagram', connected: conn.status === 'CONNECTED', iconUrl: instagramIconUrl }}
              className='size-full object-contain'
            />
          </div>

          <div className='min-w-0 flex-1'>
            <p className='truncate text-sm font-medium'>
              {conn.username ? `@${conn.username}` : conn.name ?? conn.pageName ?? conn.igUserId}
            </p>
            {conn.pageName ? (
              <p className='truncate text-xs text-muted-foreground'>{conn.pageName}</p>
            ) : null}
            {conn.followersCount != null ? (
              <p className='text-xs text-muted-foreground'>
                {conn.followersCount.toLocaleString()} followers
              </p>
            ) : null}
          </div>

          <div className='flex shrink-0 items-center gap-2'>
            {conn.isPrimary ? <Badge variant='outline'>Active</Badge> : null}
            <Badge variant={statusVariant(conn.status)}>{statusLabel(conn.status)}</Badge>
            {!conn.isPrimary && conn.status === 'CONNECTED' ? (
              <Button
                size='sm'
                variant='secondary'
                onClick={() => handleSetPrimary(conn.id, conn.igUserId)}
                disabled={actingConnectionId === conn.id || isFetching}
              >
                {actionLabel(actingConnectionId === conn.id, 'Use this account')}
              </Button>
            ) : null}
            <Button
              size='sm'
              variant='outline'
              onClick={() => handleReconnect(conn.id)}
              disabled={actingConnectionId === conn.id || isFetching}
            >
              {actionLabel(actingConnectionId === conn.id, 'Reconnect')}
            </Button>
            <Button
              size='sm'
              variant='destructive'
              onClick={() => handleDisconnect(conn.id, conn.igUserId)}
              disabled={actingConnectionId === conn.id || isFetching}
            >
              {actionLabel(actingConnectionId === conn.id, 'Disconnect')}
            </Button>
          </div>
        </li>
      ))}
      </ul>
    </div>
  )
}
