import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { IntegrationIcon } from './integration-icon'
import { getApiBaseUrl } from './api/get-integrations-catalog'
import { useInstagramConnections } from './hooks/use-instagram-connections'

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

export function ConnectedAccounts() {
  const { connections, isLoading, isError } = useInstagramConnections()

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
      <p className='text-sm text-muted-foreground'>
        No accounts connected yet.
      </p>
    )
  }

  return (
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
            <Badge variant={statusVariant(conn.status)}>{statusLabel(conn.status)}</Badge>
            {conn.status !== 'CONNECTED' ? (
              <Button
                size='sm'
                variant='outline'
                asChild
              >
                <a href={conn.reconnectUrl}>Reconnect</a>
              </Button>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  )
}
