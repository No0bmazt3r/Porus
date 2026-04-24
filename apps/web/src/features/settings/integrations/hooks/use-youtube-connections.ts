import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import { getYoutubeConnections } from '../api/get-youtube-connections'

export function useYoutubeConnections() {
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const query = useQuery({
    queryKey: ['youtube', 'connections', userId],
    enabled: Boolean(userId),
    queryFn: () => getYoutubeConnections(),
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
