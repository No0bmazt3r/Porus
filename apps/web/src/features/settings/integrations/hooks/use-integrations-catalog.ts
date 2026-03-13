import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  getApiBaseUrl,
  getIntegrationsCatalog,
} from '../api/get-integrations-catalog'
import { type App } from '../types'

export function useIntegrationsCatalog() {
  const isDev = import.meta.env.DEV

  const query = useQuery({
    queryKey: ['integrations', 'catalog'],
    queryFn: getIntegrationsCatalog,
    staleTime: isDev ? 0 : 60 * 1000,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    refetchInterval: isDev ? 2000 : false,
  })

  const apps = useMemo<App[]>(() => {
    if (!query.data?.data) return []

    const apiBaseUrl = getApiBaseUrl()

    return query.data.data.map((item) => ({
      slug: item.slug,
      name: item.name,
      iconUrl: `${apiBaseUrl}/assets/integrations/${item.iconKey}.svg`,
      iconKey: item.iconKey,
      connected: item.connected,
      desc: item.description,
      category: item.category,
      sortOrder: item.sortOrder,
    }))
  }, [query.data])

  return {
    data: query.data,
    error: query.error,
    isError: query.isError,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    refetch: query.refetch,
    apps,
  }
}
