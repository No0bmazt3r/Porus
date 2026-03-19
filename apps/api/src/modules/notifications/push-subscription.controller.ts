import { Router } from 'express'
import { z } from 'zod'
import { getAuthUser } from '../../middleware/auth.middleware.js'
import { asyncHandler } from '../../middleware/async-handler.js'
import type {
  INotificationService,
  IPushSubscriptionRepository,
} from '../../interfaces/notification.interfaces.js'

const pushSubscriptionSchema = z.object({
  subscription: z.object({
    endpoint: z.string().url(),
    keys: z.object({
      auth: z.string().min(1),
      p256dh: z.string().min(1),
    }),
  }).passthrough(),
})

const remoteTestSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  body: z.string().min(1).max(240).optional(),
})

export function createUserPushSubscriptionRouter(
  repository: IPushSubscriptionRepository,
  notificationService: INotificationService
): Router {
  const router = Router()

  router.post('/push-subscription', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const payload = pushSubscriptionSchema.parse(req.body)

    await repository.upsertUserPushSubscription(user.id, payload.subscription)

    res.status(200).json({ success: true })
  }))

  router.post('/push-subscription/test-remote', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const payload = remoteTestSchema.parse(req.body ?? {})

    const subscription = await repository.getUserPushSubscription(user.id)
    if (!subscription) {
      res.status(400).json({
        success: false,
        message: 'No push subscription found for this user. Enable push notifications first.',
      })
      return
    }

    try {
      const delivery = await notificationService.sendMusicPostReminder({
        scheduledPostId: `test-${Date.now()}`,
        userId: user.id,
        platform: 'instagram',
        caption: payload.title ?? 'Remote push test',
        scheduledAtIso: new Date().toISOString(),
        subscription,
      })

      if (delivery.status !== 'DELIVERED') {
        res.status(503).json({
          success: false,
          status: delivery.status,
          message: delivery.message ?? 'Remote push test was not delivered.',
        })
        return
      }

      res.status(200).json({
        success: true,
        status: delivery.status,
        message: payload.body ?? 'Remote push notification request sent through worker.',
      })
      return
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Remote push test failed due to an unknown worker error.'

      res.status(502).json({
        success: false,
        message,
      })
      return
    }
  }))

  return router
}