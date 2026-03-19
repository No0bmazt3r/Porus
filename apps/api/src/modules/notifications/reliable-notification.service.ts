import type {
  NotificationDeliveryResult,
  INotificationRepository,
  INotificationService,
  NotificationPayload,
} from '../../interfaces/notification.interfaces.js'
import { env } from '../../shared/env.js'

/**
 * Reliable notification service with retry and dead-letter handling.
 * Wraps a notification adapter and manages delivery failures.
 */
export class ReliableNotificationService implements INotificationService {
  constructor(
    private readonly adapter: INotificationService,
    private readonly repository: INotificationRepository
  ) {}

  async sendMusicPostReminder(payload: NotificationPayload): Promise<NotificationDeliveryResult> {
    try {
      // Try to send immediately
      return await this.adapter.sendMusicPostReminder(payload)
    } catch (error) {
      // If delivery fails, track it for retry
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      await this.repository.createDeadLetter(
        payload.scheduledPostId,
        payload.userId,
        payload,
        errorMessage
      )

      // Don't throw — let the scheduler continue. Retries will happen async.
      console.warn(
        `Notification delivery failed for post ${payload.scheduledPostId}, queued for retry:`,
        errorMessage
      )

      return {
        status: 'QUEUED_RETRY',
        message: errorMessage,
      }
    }
  }

  /**
   * Process pending retries. Call this periodically (e.g., every minute via cron).
   */
  async processPendingRetries(limit: number = 10, now = new Date()): Promise<{
    processed: number
    succeeded: number
    failed: number
  }> {
    const retryWindowMs = env.NOTIFICATION_RETRY_WINDOW_MINUTES * 60 * 1000
    const pendingRetries = await this.repository.findPendingRetries(limit, now)

    let processed = 0
    let succeeded = 0
    let failed = 0

    for (const deadLetter of pendingRetries) {
      processed += 1

      if (now.getTime() > deadLetter.createdAt.getTime() + retryWindowMs) {
        const timeoutMessage =
          `Notification retry window expired after ${env.NOTIFICATION_RETRY_WINDOW_MINUTES} minutes`

        await this.repository.updateDeadLetterStatus(
          deadLetter.id,
          'FAILED_MAX_RETRIES',
          {
            failedAt: now,
            attemptCount: deadLetter.attemptCount,
            lastError: timeoutMessage,
          }
        )
        await this.repository.markScheduledPostAsFailed(deadLetter.scheduledPostId, timeoutMessage)
        failed += 1
        continue
      }

      try {
        const delivery = await this.adapter.sendMusicPostReminder(
          deadLetter.payload as NotificationPayload
        )

        if (delivery.status === 'SKIPPED') {
          await this.repository.updateDeadLetterStatus(deadLetter.id, 'SKIPPED', {
            lastError: delivery.message ?? 'Notification channel is not configured',
          })
          await this.repository.markScheduledPostAsFailed(
            deadLetter.scheduledPostId,
            delivery.message ?? 'Notification channel is not configured'
          )
          failed += 1
          continue
        }

        await this.repository.updateDeadLetterStatus(deadLetter.id, 'DELIVERED', {
          deliveredAt: new Date(),
        })
        await this.repository.markScheduledPostAsNotified(deadLetter.scheduledPostId)

        succeeded += 1
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        const nextAttempt = deadLetter.attemptCount + 1

        if (nextAttempt >= deadLetter.maxRetries) {
          // Max retries exceeded — give up
          await this.repository.updateDeadLetterStatus(
            deadLetter.id,
            'FAILED_MAX_RETRIES',
            {
              failedAt: new Date(),
              attemptCount: nextAttempt,
              lastError: errorMessage,
            }
          )
          await this.repository.markScheduledPostAsFailed(deadLetter.scheduledPostId, errorMessage)

          console.error(
            `Notification delivery failed after ${deadLetter.maxRetries} attempts for post ${deadLetter.scheduledPostId}`
          )
        } else {
          // Schedule next retry with exponential backoff
          const backoffMs =
            Math.pow(2, nextAttempt) * env.NOTIFICATION_RETRY_BASE_DELAY_MS
          const nextRetryAt = new Date(now.getTime() + backoffMs)

          await this.repository.incrementAttempt(deadLetter.id, nextRetryAt, errorMessage)
          await this.repository.markScheduledPostAsRetrying(
            deadLetter.scheduledPostId,
            `Reminder delivery pending retry (${nextAttempt}/${deadLetter.maxRetries})`
          )
        }

        failed += 1
      }
    }

    return { processed, succeeded, failed }
  }
}
