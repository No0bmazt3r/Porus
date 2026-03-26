import { Router } from 'express'
import { getAuthUser } from '../../middleware/auth.middleware.js'
import { asyncHandler } from '../../middleware/async-handler.js'
import { NotificationsService } from './notifications.service.js'

export function createNotificationsRouter(service: NotificationsService): Router {
  const router = Router()

  // GET /v1/notifications — list all (pass ?unread=true to filter)
  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const user = getAuthUser(res)
      const onlyUnread = req.query.unread === 'true'
      const data = await service.list(user.id, onlyUnread)
      res.json({ data })
    })
  )

  // GET /v1/notifications/unread-count
  router.get(
    '/unread-count',
    asyncHandler(async (_req, res) => {
      const user = getAuthUser(res)
      const data = await service.unreadCount(user.id)
      res.json({ data })
    })
  )

  // PATCH /v1/notifications/:id/read
  router.patch(
    '/:id/read',
    asyncHandler(async (req, res) => {
      const user = getAuthUser(res)
      const data = await service.markRead(req.params.id, user.id)
      res.json({ data })
    })
  )

  // PATCH /v1/notifications/read-all
  router.patch(
    '/read-all',
    asyncHandler(async (_req, res) => {
      const user = getAuthUser(res)
      await service.markAllRead(user.id)
      res.status(204).send()
    })
  )

  // DELETE /v1/notifications/:id
  router.delete(
    '/:id',
    asyncHandler(async (req, res) => {
      const user = getAuthUser(res)
      await service.delete(req.params.id, user.id)
      res.status(204).send()
    })
  )

  return router
}
