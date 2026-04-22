import { useQuery } from '@tanstack/react-query'
import { getInstagramFollowerStats } from '../api/get-instagram-follower-stats'
import { type InstagramConnection } from '../api/get-instagram-connections'

export type FollowerSnapshot = {
  count: number
  fetchedAt: string
}

export function useInstagramFollowerStats(
  userId: string | undefined,
  connections: InstagramConnection[]
) {
  return useQuery({
    queryKey: ['instagram', 'followers-stats', userId, connections.map((c) => c.igUserId).join(',')],
    enabled: false,
    staleTime: 30 * 1000,
    queryFn: async () => {
      if (!userId) return {}

      const settled = await Promise.allSettled(
        connections.map(async (connection) => {
          const stats = await getInstagramFollowerStats(userId, connection.igUserId)
          return [connection.igUserId, stats.currentCount, new Date().toISOString()] as const
        })
      )

      const map: Record<string, FollowerSnapshot> = {}
      for (const result of settled) {
        if (result.status === 'fulfilled') {
          const [igUserId, currentCount, fetchedAt] = result.value
          map[igUserId] = { count: currentCount, fetchedAt }
        }
      }

      return map
    },
  })
}
