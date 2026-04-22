import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import { getRedditConnections } from '../api/get-reddit-connections'

export function useRedditConnections() {
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const query = useQuery({
    queryKey: ['reddit', 'connections', userId],
    enabled: Boolean(userId),
    queryFn: () => getRedditConnections(),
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
