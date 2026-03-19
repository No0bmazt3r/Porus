import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { type InstagramConnection } from './api/get-instagram-connections'
import { type App } from './types'
import { ActivePill, ConnectionStatePill } from './connected-account-badges'

type ConnectedAccountsTableProps = {
  connections: InstagramConnection[]
  providerApps: App[]
  actingConnectionId: string | null
  isFetching: boolean
  onReconnect: (connectionId: string) => void
  onDisconnect: (connectionId: string, igUserId: string) => void
  onSetPrimary: (connectionId: string, igUserId: string) => void
}

export function ConnectedAccountsTable({
  connections,
  providerApps,
  actingConnectionId,
  isFetching,
  onReconnect,
  onDisconnect,
  onSetPrimary,
}: ConnectedAccountsTableProps) {
  const actionButtonClass = 'h-8 min-w-[108px]'

  return (
    <div className='overflow-hidden rounded-lg border'>
      <Table>
        <TableHeader>
          <TableRow className='bg-muted/50'>
            <TableHead className='text-center'>Account</TableHead>
            <TableHead className='text-center'>Provider</TableHead>
            <TableHead className='text-center'>Status</TableHead>
            <TableHead className='text-center'>Active</TableHead>
            <TableHead className='text-center'>Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {connections.map((connection) => {
            const isBusy = actingConnectionId === connection.id

            return (
              <TableRow key={connection.id}>
                <TableCell className='text-center align-middle font-medium'>
                  {connection.username ? `@${connection.username}` : connection.name ?? connection.pageName ?? connection.igUserId}
                </TableCell>
                <TableCell className='text-center align-middle'>
                  Instagram
                </TableCell>
                <TableCell className='text-center align-middle'>
                  <div className='flex justify-center'>
                    <ConnectionStatePill
                      state={connection.status === 'CONNECTED' ? 'live' : 'issue'}
                      label={connection.status === 'CONNECTED' ? 'Live' : 'Issue'}
                    />
                  </div>
                </TableCell>
                <TableCell className='text-center align-middle'>
                  <div className='flex justify-center'>
                    {connection.isPrimary ? <ActivePill /> : <span className='text-sm text-muted-foreground'>No</span>}
                  </div>
                </TableCell>
                <TableCell className='text-center align-middle'>
                  <div className='flex items-center justify-center gap-2'>
                    {!connection.isPrimary && connection.status === 'CONNECTED' ? (
                      <Button
                        size='sm'
                        variant='secondary'
                        className={actionButtonClass}
                        onClick={() => onSetPrimary(connection.id, connection.igUserId)}
                        disabled={isBusy || isFetching}
                      >
                        {isBusy ? 'Working...' : 'Set active'}
                      </Button>
                    ) : null}
                    <Button
                      size='sm'
                      variant='outline'
                      className={actionButtonClass}
                      onClick={() => onReconnect(connection.id)}
                      disabled={isBusy || isFetching}
                    >
                      {isBusy ? 'Working...' : 'Reconnect'}
                    </Button>
                    <Button
                      size='sm'
                      variant='destructive'
                      className={actionButtonClass}
                      onClick={() => onDisconnect(connection.id, connection.igUserId)}
                      disabled={isBusy || isFetching}
                    >
                      {isBusy ? 'Working...' : 'Disconnect'}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}

          {providerApps.map((app) => (
            <TableRow key={app.slug ?? app.name}>
              <TableCell className='text-center align-middle font-medium'>{app.name} account</TableCell>
              <TableCell className='text-center align-middle'>
                {app.name}
              </TableCell>
              <TableCell className='text-center align-middle'>
                <div className='flex justify-center'>
                  <ConnectionStatePill state='connected' label='Connected' />
                </div>
              </TableCell>
              <TableCell className='text-center align-middle'>
                <div className='flex justify-center'>
                  {app.slug === 'instagram' ? <ActivePill /> : <span className='text-sm text-muted-foreground'>No</span>}
                </div>
              </TableCell>
              <TableCell className='text-center align-middle text-sm text-muted-foreground'>
                Manage from provider settings
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
