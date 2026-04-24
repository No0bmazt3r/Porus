import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import { getFacebookConnections } from '../api/get-facebook-connections'

export function useFacebookConnections() {
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const query = useQuery({
    queryKey: ['facebook', 'connections', userId],
    enabled: Boolean(userId),
    queryFn: () => getFacebookConnections(),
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
