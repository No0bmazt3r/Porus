import type { Prisma } from '@prisma/client'
import { prisma } from '../../shared/prisma.js'
import type { NotificationType } from '@prisma/client'
import type { Tx } from '../../shared/db/with-transaction.js'

export interface CreateNotificationDto {
  userId: string
  type: NotificationType
  title: string
  body: string
  meta?: Prisma.InputJsonValue
}

export class NotificationsRepository {
  async create(data: CreateNotificationDto, tx?: Tx) {
    const client = tx ?? prisma
    return client.notification.create({ data })
  }

  async findByUserId(userId: string, onlyUnread = false) {
    return prisma.notification.findMany({
      where: {
        userId,
        ...(onlyUnread ? { isRead: false } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
  }

  async markRead(id: string, _userId: string) {
    return prisma.notification.update({
      where: { id },
      data: { isRead: true },
    })
  }

  async markAllRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    })
  }

  async unreadCount(userId: string): Promise<number> {
    return prisma.notification.count({ where: { userId, isRead: false } })
  }

  async delete(id: string, userId: string) {
    await prisma.notification.deleteMany({ where: { id, userId } })
  }
}
