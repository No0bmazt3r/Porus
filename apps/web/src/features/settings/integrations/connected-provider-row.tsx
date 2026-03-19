import { IntegrationIcon } from './integration-icon'
import { type App } from './types'
import { ActivePill, ConnectionStatePill } from './connected-account-badges'

type ConnectedProviderRowProps = {
  app: App
}

export function ConnectedProviderRow({ app }: ConnectedProviderRowProps) {
  return (
    <li className='flex items-center gap-3 rounded-lg border bg-card px-4 py-3'>
      <div className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted p-1.5'>
        <IntegrationIcon app={app} className='size-full object-contain' />
      </div>

      <div className='min-w-0 flex-1'>
        <p className='truncate text-sm font-medium'>{app.name} account</p>
        <p className='truncate text-xs text-muted-foreground'>Connected integration</p>
      </div>

      <div className='flex shrink-0 items-center gap-2'>
        {app.slug === 'instagram' ? <ActivePill /> : null}
        <ConnectionStatePill state='connected' label='Connected' />
      </div>
    </li>
  )
}
