import { Separator } from '@/components/ui/separator'
import { AppList } from './app-list'
import { IntegrationsHeader } from './integrations-header'
import { IntegrationsToolbar } from './integrations-toolbar'
import { useIntegrationsFilter } from './hooks/use-integrations-filter'
import { apps } from './data/apps'

export function SettingsIntegrations() {
  const {
    sort,
    appType,
    searchTerm,
    filteredApps,
    handleSearch,
    handleTypeChange,
    handleSortChange,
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
      />
      <Separator className='my-4 flex-none shadow-sm' />
      <AppList apps={filteredApps} />
    </div>
  )
}
