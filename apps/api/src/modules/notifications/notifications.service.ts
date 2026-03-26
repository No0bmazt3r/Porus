import { NotificationsRepository, type CreateNotificationDto } from './notifications.repository.js'

export class NotificationsService {
  constructor(private readonly repo: NotificationsRepository) {}

  async list(userId: string, onlyUnread?: boolean) {
    return this.repo.findByUserId(userId, onlyUnread)
  }

  async unreadCount(userId: string) {
    const count = await this.repo.unreadCount(userId)
    return { count }
  }

  async markRead(id: string, userId: string) {
    return this.repo.markRead(id, userId)
  }

  async markAllRead(userId: string) {
    await this.repo.markAllRead(userId)
  }

  async delete(id: string, userId: string) {
    await this.repo.delete(id, userId)
  }

  /** Internal helper used by other services to fire a notification. */
  async create(data: CreateNotificationDto) {
    return this.repo.create(data)
  }
}
