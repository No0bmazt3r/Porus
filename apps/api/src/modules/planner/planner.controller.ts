import { Router } from 'express'
import { z } from 'zod'
import { getAuthUser } from '../../middleware/auth.middleware.js'
import { asyncHandler } from '../../middleware/async-handler.js'
import { SchedulerService } from '../scheduler/scheduler.service.js'

const timeZoneSchema = z
  .string()
  .min(1)
  .refine((value) => {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: value })
      return true
    } catch {
      return false
    }
  }, 'Invalid IANA timezone')

const scheduleSchema = z.object({
  libraryItemId: z.string().cuid(),
  platform: z.enum(['instagram']),
  scheduledAt: z.string().datetime().transform((value) => new Date(value)),
  captionOverride: z.string().max(2200).optional(),
  hasMusic: z.boolean().optional().default(false),
  timeZone: timeZoneSchema.optional(),
})

const rescheduleSchema = z.object({
  scheduledAt: z.string().datetime().transform((value) => new Date(value)),
  timeZone: timeZoneSchema.optional(),
})

const calendarQuerySchema = z.object({
  year: z.coerce.number().int(),
  month: z.coerce.number().int().min(1).max(12),
  timeZone: timeZoneSchema.optional(),
})

export function createPlannerRouter(service: SchedulerService): Router {
  const router = Router()

  router.get('/calendar', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const query = calendarQuerySchema.parse(req.query)
    const data = await service.getCalendarPosts(
      user.id,
      query.year,
      query.month,
      query.timeZone ?? 'UTC'
    )
    res.status(200).json({ data })
  }))

  router.post('/schedule', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const payload = scheduleSchema.parse(req.body)
    const scheduleInput = {
      libraryItemId: payload.libraryItemId,
      platform: payload.platform,
      scheduledAt: payload.scheduledAt,
      captionOverride: payload.captionOverride,
      hasMusic: payload.hasMusic,
    }
    const data = await service.schedulePost(user.id, scheduleInput)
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
