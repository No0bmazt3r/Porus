export type NotificationPayload = {
  scheduledPostId: string
  userId: string
  platform: string
  caption: string
  scheduledAtIso: string
}

export interface INotificationService {
  sendMusicPostReminder(payload: NotificationPayload): Promise<void>
}

export interface INotificationRepository {
  createDeadLetter(
    scheduledPostId: string,
    userId: string,
    payload: NotificationPayload,
    error: string
  ): Promise<string>

  updateDeadLetterStatus(
    deadLetterId: string,
    status: 'DELIVERED' | 'FAILED_MAX_RETRIES' | 'SKIPPED',
    options?: { deliveredAt?: Date; failedAt?: Date }
  ): Promise<void>

  findPendingRetries(limit: number, now?: Date): Promise<Array<{
    id: string
    scheduledPostId: string
    userId: string
    payload: NotificationPayload
    attemptCount: number
    maxRetries: number
  }>>

  incrementAttempt(deadLetterId: string, nextRetryAt: Date, error: string): Promise<void>
}
