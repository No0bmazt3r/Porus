import { type ChangeEvent, useState } from 'react'
import { type App, type AppType } from '../types/index'

interface UseIntegrationsFilterProps {
  initialApps: App[]
}

export function useIntegrationsFilter({
  initialApps,
}: UseIntegrationsFilterProps) {
  const [sort, setSort] = useState<'asc' | 'desc'>('asc')
  const [appType, setAppType] = useState<AppType>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState<string>('all')

  const filteredApps = [...initialApps]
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
    .filter((app) => (category === 'all' ? true : app.category === category))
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

  const handleCategoryChange = (value: string) => {
    setCategory(value)
  }

  return {
    sort,
    appType,
    searchTerm,
    category,
    filteredApps,
    handleSearch,
    handleTypeChange,
    handleSortChange,
    handleCategoryChange,
  }
}
