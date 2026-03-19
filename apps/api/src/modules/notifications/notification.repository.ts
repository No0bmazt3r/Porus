import { Prisma, PrismaClient } from '@prisma/client'
import type { INotificationRepository, NotificationPayload } from '../../interfaces/notification.interfaces.js'
import { env } from '../../shared/env.js'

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
        payload: payload as unknown as Prisma.InputJsonValue,
        lastError: error,
        status: 'PENDING_RETRY',
        attemptCount: 0,
        maxRetries: env.NOTIFICATION_MAX_RETRIES,
        nextRetryAt: new Date(Date.now() + env.NOTIFICATION_RETRY_BASE_DELAY_MS),
      },
    })

    return deadLetter.id
  }

  async updateDeadLetterStatus(
    deadLetterId: string,
    status: 'DELIVERED' | 'FAILED_MAX_RETRIES' | 'SKIPPED',
    options?: { deliveredAt?: Date; failedAt?: Date; attemptCount?: number; lastError?: string }
  ): Promise<void> {
    await this.prisma.notificationDeadLetter.update({
      where: { id: deadLetterId },
      data: {
        status,
        deliveredAt: options?.deliveredAt,
        failedAt: options?.failedAt,
        ...(typeof options?.attemptCount === 'number' ? { attemptCount: options.attemptCount } : {}),
        ...(typeof options?.lastError === 'string' ? { lastError: options.lastError } : {}),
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
    createdAt: Date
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
      createdAt: record.createdAt,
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

  async markScheduledPostAsNotified(scheduledPostId: string): Promise<void> {
    await this.prisma.scheduledPost.update({
      where: { id: scheduledPostId },
      data: {
        status: 'NOTIFIED',
        notifiedAt: new Date(),
        errorMessage: null,
      },
    })
  }

  async markScheduledPostAsRetrying(scheduledPostId: string, error: string): Promise<void> {
    await this.prisma.scheduledPost.update({
      where: { id: scheduledPostId },
      data: {
        status: 'PROCESSING',
        errorMessage: error,
      },
    })
  }

  async markScheduledPostAsFailed(scheduledPostId: string, error: string): Promise<void> {
    const post = await this.prisma.scheduledPost.update({
      where: { id: scheduledPostId },
      data: {
        status: 'FAILED',
        errorMessage: error,
      },
      select: {
        libraryItemId: true,
      },
    })

    await this.prisma.libraryItem.update({
      where: { id: post.libraryItemId },
      data: { status: 'FAILED' },
    })
  }
}
