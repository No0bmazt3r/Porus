import { Router } from 'express'
import { z } from 'zod'
import { getAuthUser } from '../../middleware/auth.middleware.js'
import { asyncHandler } from '../../middleware/async-handler.js'
import type { IPushSubscriptionRepository } from '../../interfaces/notification.interfaces.js'

const pushSubscriptionSchema = z.object({
  subscription: z.object({
    endpoint: z.string().url(),
    keys: z.object({
      auth: z.string().min(1),
      p256dh: z.string().min(1),
    }),
  }).passthrough(),
})

export function createUserPushSubscriptionRouter(
  repository: IPushSubscriptionRepository
): Router {
  const router = Router()

  router.post('/push-subscription', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const payload = pushSubscriptionSchema.parse(req.body)

    await repository.upsertUserPushSubscription(user.id, payload.subscription)

    res.status(200).json({ success: true })
  }))

  return router
}