import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import { getMastodonConnections } from '../api/get-mastodon-connections'

export function useMastodonConnections() {
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const query = useQuery({
    queryKey: ['mastodon', 'connections', userId],
    enabled: Boolean(userId),
    queryFn: () => getMastodonConnections(),
    staleTime: 30 * 1000,
    refetchOnMount: 'always',
  })

  return {
    connections: query.data?.data ?? [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    refetch: query.refetch,
  }
}
