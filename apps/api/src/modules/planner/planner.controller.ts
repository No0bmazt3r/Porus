import { Router } from 'express'
import { z } from 'zod'
import { getAuthUser } from '../../middleware/auth.middleware.js'
import { asyncHandler } from '../../middleware/async-handler.js'
import { SchedulerService } from '../scheduler/scheduler.service.js'

const scheduleSchema = z.object({
  libraryItemId: z.string().cuid(),
  platform: z.enum(['instagram']),
  scheduledAt: z.string().datetime().transform((value) => new Date(value)),
  captionOverride: z.string().max(2200).optional(),
})

const rescheduleSchema = z.object({
  scheduledAt: z.string().datetime().transform((value) => new Date(value)),
})

export function createPlannerRouter(service: SchedulerService): Router {
  const router = Router()

  router.get('/calendar', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const year = Number(req.query.year)
    const month = Number(req.query.month)

    if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
      throw Object.assign(new Error('Invalid year/month query'), { statusCode: 422 })
    }

    const data = await service.getCalendarPosts(user.id, year, month)
    res.status(200).json({ data })
  }))

  router.post('/schedule', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const payload = scheduleSchema.parse(req.body)
    const data = await service.schedulePost(user.id, payload)
    res.status(201).json({ data })
  }))

  router.patch('/:id/reschedule', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const payload = rescheduleSchema.parse(req.body)
    const data = await service.reschedulePost(req.params.id, user.id, payload.scheduledAt)
    res.status(200).json({ data })
  }))

  router.delete('/:id', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    await service.cancelPost(req.params.id, user.id)
    res.status(204).send()
  }))

  router.get('/:id/status', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const data = await service.getPostStatus(req.params.id, user.id)
    res.status(200).json({ data })
  }))

  return router
}
