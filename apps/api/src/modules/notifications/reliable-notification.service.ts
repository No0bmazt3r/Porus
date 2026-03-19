import type { INotificationService, INotificationRepository, NotificationPayload } from '../../interfaces/notification.interfaces.js'

/**
 * Reliable notification service with retry and dead-letter handling.
 * Wraps a notification adapter and manages delivery failures.
 */
export class ReliableNotificationService implements INotificationService {
  constructor(
    private readonly adapter: INotificationService,
    private readonly repository: INotificationRepository
  ) {}

  async sendMusicPostReminder(payload: NotificationPayload): Promise<void> {
    try {
      // Try to send immediately
      await this.adapter.sendMusicPostReminder(payload)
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
    const pendingRetries = await this.repository.findPendingRetries(limit, now)

    let processed = 0
    let succeeded = 0
    let failed = 0

    for (const deadLetter of pendingRetries) {
      processed += 1

      try {
        await this.adapter.sendMusicPostReminder(
          deadLetter.payload as NotificationPayload
        )

        await this.repository.updateDeadLetterStatus(deadLetter.id, 'DELIVERED', {
          deliveredAt: new Date(),
        })

        succeeded += 1
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        const nextAttempt = deadLetter.attemptCount + 1

        if (nextAttempt >= deadLetter.maxRetries) {
          // Max retries exceeded — give up
          await this.repository.updateDeadLetterStatus(
            deadLetter.id,
            'FAILED_MAX_RETRIES',
            { failedAt: new Date() }
          )

          console.error(
            `Notification delivery failed after ${deadLetter.maxRetries} attempts for post ${deadLetter.scheduledPostId}`
          )
        } else {
          // Schedule next retry with exponential backoff
          const backoffMs = Math.pow(2, nextAttempt) * 5000 // 10s, 20s, 40s, etc.
          const nextRetryAt = new Date(now.getTime() + backoffMs)

          await this.repository.incrementAttempt(deadLetter.id, nextRetryAt, errorMessage)
        }

        failed += 1
      }
    }

    return { processed, succeeded, failed }
  }
}
