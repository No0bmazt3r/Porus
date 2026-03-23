import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getIntegrationsCatalog } from '../api/get-integrations-catalog'
import { type App } from '../types'
import { useAuthStore } from '@/stores/auth-store'

export function useIntegrationsCatalog() {
  const isDev = import.meta.env.DEV
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const query = useQuery({
    queryKey: ['integrations', 'catalog', userId],
    enabled: Boolean(userId),
    queryFn: () => getIntegrationsCatalog(userId),
    staleTime: isDev ? 30 * 1000 : 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: false,
    retry: 1,
  })

  const apps = useMemo<App[]>(() => {
    if (!query.data?.data) return []

    return query.data.data.map((item) => ({
      slug: item.slug,
      name: item.name,
      iconUrl: item.iconUrl,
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
