import { Button } from '@/components/ui/button'
import { type App } from './types/index'

interface AppListProps {
  apps: App[]
}

export function AppList({ apps }: AppListProps) {
  return (
    <ul className='grid gap-4 overflow-auto pb-8 md:grid-cols-2 lg:grid-cols-3'>
      {apps.map((app) => (
        <li key={app.name} className='rounded-lg border p-4 hover:shadow-md'>
          <div className='mb-8 flex items-center justify-between'>
            <div className='flex size-10 items-center justify-center rounded-lg bg-muted p-2'>
              {app.logo}
            </div>
            <Button
              variant='outline'
              size='sm'
              className={`${app.connected ? 'border border-blue-300 bg-blue-50 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-950 dark:hover:bg-blue-900' : ''}`}
            >
              {app.connected ? 'Connected' : 'Connect'}
            </Button>
          </div>
          <div>
            <h2 className='mb-1 font-semibold'>{app.name}</h2>
            <p className='line-clamp-2 text-gray-500'>{app.desc}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
