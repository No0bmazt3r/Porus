import { PrismaClient } from '@prisma/client'
import type { INotificationRepository, NotificationPayload } from '../../interfaces/notification.interfaces.js'

export class NotificationRepository implements INotificationRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async createDeadLetter(
    scheduledPostId: string,
    userId: string,
    payload: NotificationPayload,
    error: string
  ): Promise<string> {
    const deadLetter = await this.prisma.notificationDeadLetter.create({
      data: {
        scheduledPostId,
        userId,
        payload,
        lastError: error,
        status: 'PENDING_RETRY',
        attemptCount: 0,
        nextRetryAt: new Date(Date.now() + 5000), // Retry in 5 seconds
      },
    })

    return deadLetter.id
  }

  async updateDeadLetterStatus(
    deadLetterId: string,
    status: 'DELIVERED' | 'FAILED_MAX_RETRIES' | 'SKIPPED',
    options?: { deliveredAt?: Date; failedAt?: Date }
  ): Promise<void> {
    await this.prisma.notificationDeadLetter.update({
      where: { id: deadLetterId },
      data: {
        status,
        deliveredAt: options?.deliveredAt,
        failedAt: options?.failedAt,
      },
    })
  }

  async findPendingRetries(limit: number, now = new Date()): Promise<Array<{
    id: string
    scheduledPostId: string
    userId: string
    payload: NotificationPayload
    attemptCount: number
    maxRetries: number
  }>> {
    const records = await this.prisma.notificationDeadLetter.findMany({
      where: {
        status: 'PENDING_RETRY',
        nextRetryAt: {
          lte: now,
        },
      },
      take: limit,
      orderBy: { nextRetryAt: 'asc' },
    })

    return records.map(record => ({
      id: record.id,
      scheduledPostId: record.scheduledPostId,
      userId: record.userId,
      payload: record.payload as unknown as NotificationPayload,
      attemptCount: record.attemptCount,
      maxRetries: record.maxRetries,
    }))
  }

  async incrementAttempt(deadLetterId: string, nextRetryAt: Date, error: string): Promise<void> {
    await this.prisma.notificationDeadLetter.update({
      where: { id: deadLetterId },
      data: {
        attemptCount: {
          increment: 1,
        },
        lastError: error,
        nextRetryAt,
      },
    })
  }
}
