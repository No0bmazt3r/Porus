import { useQuery } from '@tanstack/react-query'
import { notificationsApi } from '../api/notifications.api'

export function useUnreadCount() {
  return useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: notificationsApi.unreadCount,
    refetchInterval: 60_000, // poll every 60 s
    staleTime: 30_000,
  })
}
