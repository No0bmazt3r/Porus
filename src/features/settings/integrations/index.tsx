import { Separator } from '@/components/ui/separator'
import { AppList } from './app-list'
import { apps } from './data/apps'
import { useIntegrationsFilter } from './hooks/use-integrations-filter'
import { IntegrationsHeader } from './integrations-header'
import { IntegrationsToolbar } from './integrations-toolbar'

export function SettingsIntegrations() {
  const {
    sort,
    appType,
    searchTerm,
    category,
    filteredApps,
    handleSearch,
    handleTypeChange,
    handleSortChange,
    handleCategoryChange,
  } = useIntegrationsFilter({ initialApps: apps })

  return (
    <div className='flex w-full flex-1 flex-col'>
      <IntegrationsHeader />
      <Separator className='my-4 flex-none' />
      <IntegrationsToolbar
        searchTerm={searchTerm}
        handleSearch={handleSearch}
        appType={appType}
        handleTypeChange={handleTypeChange}
        sort={sort}
        handleSortChange={handleSortChange}
        category={category}
        handleCategoryChange={handleCategoryChange}
      />
      <Separator className='my-4 flex-none shadow-sm' />
      <AppList apps={filteredApps} />
    </div>
  )
}
