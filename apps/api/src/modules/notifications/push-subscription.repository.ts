import type { PrismaClient } from '@prisma/client'
import type {
  IPushSubscriptionRepository,
  NotificationPayload,
} from '../../interfaces/notification.interfaces.js'

export class PushSubscriptionRepository implements IPushSubscriptionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async upsertUserPushSubscription(
    userId: string,
    subscription: NotificationPayload['subscription']
  ): Promise<void> {
    const serializedSubscription = JSON.stringify(subscription)

    await this.prisma.$executeRaw`
      INSERT INTO "user_push_subscriptions" ("user_id", "subscription", "created_at", "updated_at")
      VALUES (${userId}, ${serializedSubscription}::jsonb, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT ("user_id") DO UPDATE
      SET "subscription" = EXCLUDED."subscription",
          "updated_at" = CURRENT_TIMESTAMP
    `
  }

  async getUserPushSubscription(
    userId: string
  ): Promise<NotificationPayload['subscription'] | null> {
    const rows = await this.prisma.$queryRaw<Array<{ subscription: unknown }>>`
      SELECT "subscription"
      FROM "user_push_subscriptions"
      WHERE "user_id" = ${userId}
      LIMIT 1
    `

    const subscription = rows[0]?.subscription

    if (!subscription || typeof subscription !== 'object' || Array.isArray(subscription)) {
      return null
    }

    return subscription as NotificationPayload['subscription']
  }
}