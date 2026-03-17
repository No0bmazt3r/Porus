import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import { getInstagramConnections } from '../api/get-instagram-connections'

export function useInstagramConnections() {
  const { auth } = useAuthStore()
  const userId = auth.user?.accountNo ?? 'ACC001'

  const query = useQuery({
    queryKey: ['instagram', 'connections', userId],
    queryFn: () => getInstagramConnections(userId),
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
