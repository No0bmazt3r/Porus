export type NotificationPayload = {
  scheduledPostId: string
  userId: string
  platform: string
  caption: string
  scheduledAtIso: string
  subscription: {
    endpoint: string
    keys: {
      p256dh: string
      auth: string
    }
  }
}

export type NotificationDeliveryResult = {
  status: 'DELIVERED' | 'QUEUED_RETRY' | 'SKIPPED'
  message?: string
}

export interface INotificationService {
  sendMusicPostReminder(payload: NotificationPayload): Promise<NotificationDeliveryResult>
}

export interface IPushSubscriptionRepository {
  upsertUserPushSubscription(
    userId: string,
    subscription: NotificationPayload['subscription']
  ): Promise<void>
  getUserPushSubscription(userId: string): Promise<NotificationPayload['subscription'] | null>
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
    options?: { deliveredAt?: Date; failedAt?: Date; attemptCount?: number; lastError?: string }
  ): Promise<void>

  findPendingRetries(limit: number, now?: Date): Promise<Array<{
    id: string
    scheduledPostId: string
    userId: string
    payload: NotificationPayload
    attemptCount: number
    maxRetries: number
    createdAt: Date
  }>>

  incrementAttempt(deadLetterId: string, nextRetryAt: Date, error: string): Promise<void>

  markScheduledPostAsNotified(scheduledPostId: string): Promise<void>

  markScheduledPostAsRetrying(scheduledPostId: string, error: string): Promise<void>

  markScheduledPostAsFailed(scheduledPostId: string, error: string): Promise<void>
}
