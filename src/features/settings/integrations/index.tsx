import { type ChangeEvent, useState } from 'react'
import { SlidersHorizontal, ArrowUpAZ, ArrowDownAZ } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { apps } from './data/apps'

type AppType = 'all' | 'connected' | 'notConnected'

const appText = new Map<AppType, string>([
  ['all', 'All Apps'],
  ['connected', 'Connected'],
  ['notConnected', 'Not Connected'],
])

export function SettingsIntegrations() {
  const [sort, setSort] = useState<'asc' | 'desc'>('asc')
  const [appType, setAppType] = useState<AppType>('all')
  const [searchTerm, setSearchTerm] = useState('')

  const filteredApps = apps
    .sort((a, b) =>
      sort === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    )
    .filter((app) =>
      appType === 'connected'
        ? app.connected
        : appType === 'notConnected'
          ? !app.connected
          : true
    )
    .filter((app) => app.name.toLowerCase().includes(searchTerm.toLowerCase()))

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
  }

  const handleTypeChange = (value: AppType) => {
    setAppType(value)
  }

  const handleSortChange = (sortValue: 'asc' | 'desc') => {
    setSort(sortValue)
  }

  return (
    <div className='flex flex-1 flex-col w-full'>
      <div className='flex-none'>
        <h3 className='text-lg font-medium'>Integrations</h3>
        <p className='text-sm text-muted-foreground'>Connect your favorite tools and services.</p>
      </div>
      <Separator className='my-4 flex-none' />
      <div className='flex items-end justify-between sm:items-center flex-none'>
        <div className='flex flex-col gap-4 sm:flex-row'>
          <Input
            placeholder='Filter apps...'
            className='h-9 w-40 lg:w-[250px]'
            value={searchTerm}
            onChange={handleSearch}
          />
          <Select value={appType} onValueChange={handleTypeChange}>
            <SelectTrigger className='w-36'>
              <SelectValue>{appText.get(appType)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Apps</SelectItem>
              <SelectItem value='connected'>Connected</SelectItem>
              <SelectItem value='notConnected'>Not Connected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Select value={sort} onValueChange={handleSortChange}>
          <SelectTrigger className='w-16'>
            <SelectValue>
              <SlidersHorizontal size={18} />
            </SelectValue>
          </SelectTrigger>
          <SelectContent align='end'>
            <SelectItem value='asc'>
              <div className='flex items-center gap-4'>
                <ArrowUpAZ size={16} />
                <span>Ascending</span>
              </div>
            </SelectItem>
            <SelectItem value='desc'>
              <div className='flex items-center gap-4'>
                <ArrowDownAZ size={16} />
                <span>Descending</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Separator className='my-4 shadow-sm flex-none' />
      <ul className='grid gap-4 overflow-auto pb-8 md:grid-cols-2 lg:grid-cols-3'>
        {filteredApps.map((app) => (
          <li
            key={app.name}
            className='rounded-lg border p-4 hover:shadow-md'
          >
            <div className='mb-8 flex items-center justify-between'>
              <div
                className='flex size-10 items-center justify-center rounded-lg bg-muted p-2'
              >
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
    </div>
  )
}
