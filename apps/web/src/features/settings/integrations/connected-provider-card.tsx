import { IntegrationIcon } from './integration-icon'
import { type App } from './types'
import { ActivePill, ConnectionStatePill } from './connected-account-badges'

type ConnectedProviderCardProps = {
  app: App
}

export function ConnectedProviderCard({ app }: ConnectedProviderCardProps) {
  return (
    <div className='relative flex flex-col rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20'>
      <div className='flex items-start justify-between'>
        <div className='flex size-12 items-center justify-center rounded-xl bg-muted p-2'>
          <IntegrationIcon app={app} className='size-full object-contain' />
        </div>

        <div className='flex flex-col items-end gap-1'>
          {app.slug === 'instagram' ? <ActivePill className='h-7 min-w-[82px] justify-center' /> : null}
          <ConnectionStatePill state='connected' label='Connected' className='h-6 min-w-[82px]' />
        </div>
      </div>

      <div className='mt-4 flex-1'>
        <h3 className='truncate font-semibold text-foreground'>{app.name} account</h3>
        <p className='truncate text-xs text-muted-foreground'>Connected integration</p>
      </div>
    </div>
  )
}
