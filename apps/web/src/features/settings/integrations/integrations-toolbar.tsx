import { type ChangeEvent } from 'react'
import { ArrowDownAZ, ArrowUpAZ, SlidersHorizontal } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { apps } from './data/apps'
import { type AppType, appText } from './types/index'

interface IntegrationsToolbarProps {
  searchTerm: string
  handleSearch: (e: ChangeEvent<HTMLInputElement>) => void
  appType: AppType
  handleTypeChange: (value: AppType) => void
  sort: 'asc' | 'desc'
  handleSortChange: (value: 'asc' | 'desc') => void
  category: string
  handleCategoryChange: (value: string) => void
}

export function IntegrationsToolbar({
  searchTerm,
  handleSearch,
  appType,
  handleTypeChange,
  sort,
  handleSortChange,
  category,
  handleCategoryChange,
}: IntegrationsToolbarProps) {
  const categories = Array.from(
    new Set(apps.map((app) => app.category).filter(Boolean))
  )

  return (
    <div className='flex flex-none items-end justify-between sm:items-center'>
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
        <Select value={category} onValueChange={handleCategoryChange}>
          <SelectTrigger className='w-44'>
            <SelectValue placeholder='Select Category' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat!}>
                {cat}
              </SelectItem>
            ))}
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
  )
}
