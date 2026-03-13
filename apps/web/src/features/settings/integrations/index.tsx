import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AppList } from './app-list'
import { useIntegrationsCatalog } from './hooks/use-integrations-catalog'
import { useIntegrationsFilter } from './hooks/use-integrations-filter'
import { IntegrationsHeader } from './integrations-header'
import { IntegrationsToolbar } from './integrations-toolbar'

export function SettingsIntegrations() {
  const { apps, isLoading, isError } = useIntegrationsCatalog()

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

  const categories = Array.from(
    new Set(apps.map((app) => app.category).filter(Boolean) as string[])
  )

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
        categories={categories}
      />
      <Separator className='my-4 flex-none shadow-sm' />

      {isLoading ? (
        <div className='flex h-40 items-center justify-center rounded-lg border border-dashed'>
          <p className='text-muted-foreground'>Loading integrations...</p>
        </div>
      ) : null}

      {isError ? (
        <Alert variant='destructive'>
          <AlertTitle>Unable to load integrations</AlertTitle>
          <AlertDescription>
            The integrations catalog could not be loaded. Please check the API
            server and try again.
          </AlertDescription>
        </Alert>
      ) : null}

      {!isLoading && !isError ? <AppList apps={filteredApps} /> : null}
    </div>
  )
}
