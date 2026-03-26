import { apiClient } from '@/lib/api-client'
import type { Notification } from '../types'

export const notificationsApi = {
  async list(onlyUnread = false): Promise<Notification[]> {
    const { data } = await apiClient.get('/v1/notifications', {
      params: onlyUnread ? { unread: 'true' } : {},
    })
    return data.data as Notification[]
  },

  async unreadCount(): Promise<number> {
    const { data } = await apiClient.get('/v1/notifications/unread-count')
    return (data.data as { count: number }).count
  },

  async markRead(id: string): Promise<Notification> {
    const { data } = await apiClient.patch(`/v1/notifications/${id}/read`)
    return data.data as Notification
  },

  async markAllRead(): Promise<void> {
    await apiClient.patch('/v1/notifications/read-all')
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/v1/notifications/${id}`)
  },
}
