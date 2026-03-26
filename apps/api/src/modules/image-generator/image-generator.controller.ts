import { Router } from 'express'
import { z } from 'zod'
import { getAuthUser } from '../../middleware/auth.middleware.js'
import { asyncHandler } from '../../middleware/async-handler.js'
import { ImageGenerationService } from './image-generation.service.js'
import { ImageHistoryService } from './image-history.service.js'
import { ImageStatsService } from './image-stats.service.js'
import { CreditsService } from './credits.service.js'
import type { UserPlan } from './image-generator.tier-limits.js'

const addToLibrarySchema = z.object({
  caption: z.string().max(2200).optional(),
  hashtags: z.array(z.string()).default([]),
  platforms: z.array(z.string()).min(1, 'Select at least one platform'),
})

const generateSchema = z.object({
  prompt: z.string().min(1).max(1000),
  provider: z.enum(['huggingface']),
  model: z.string().min(1),
  style: z.string().optional(),
  ratio: z.enum(['1:1', '4:5', '16:9', '9:16', '3:2', '2:3']),
  quality: z.enum(['standard', 'high', 'ultra']),
  count: z.union([z.literal(1), z.literal(2), z.literal(4)]),
})

export function createImageGeneratorRouter(
  generationService: ImageGenerationService,
  historyService: ImageHistoryService,
  statsService: ImageStatsService
): Router {
  const router = Router()

  router.post(
    '/generate',
    asyncHandler(async (req, res) => {
      const user = getAuthUser(res)
      const dto = generateSchema.parse(req.body)
      const results = await generationService.generate(user.id, user.plan as UserPlan, dto)
      res.status(200).json({ data: results })
    })
  )

  router.get(
    '/images',
    asyncHandler(async (req, res) => {
      const user = getAuthUser(res)
      const page = Math.max(1, parseInt(String(req.query.page ?? 1)))
      const limit = Math.min(40, Math.max(1, parseInt(String(req.query.limit ?? 20))))
      const filter = req.query.filter === 'favorites' ? 'favorites' : 'all'
      const result = await historyService.listImages(user.id, page, limit, filter)
      res.status(200).json({ data: result })
    })
  )

  router.delete(
    '/images/:id',
    asyncHandler(async (req, res) => {
      const user = getAuthUser(res)
      await historyService.deleteImage(user.id, req.params.id)
      res.status(204).send()
    })
  )

  router.post(
    '/images/:id/add-to-library',
    asyncHandler(async (req, res) => {
      const user = getAuthUser(res)
      const dto = addToLibrarySchema.parse(req.body)
      const result = await historyService.addToLibrary(user.id, req.params.id, dto)
      res.status(200).json({ data: result })
    })
  )

  router.patch(
    '/images/:id/favorite',
    asyncHandler(async (req, res) => {
      const user = getAuthUser(res)
      const result = await historyService.toggleFavorite(user.id, req.params.id)
      res.status(200).json({ data: result })
    })
  )

  router.get(
    '/stats',
    asyncHandler(async (_req, res) => {
      const user = getAuthUser(res)
      const stats = await statsService.getStats(user.id)
      res.status(200).json({ data: stats })
    })
  )

  router.get(
    '/recent-prompts',
    asyncHandler(async (req, res) => {
      const user = getAuthUser(res)
      const limit = Math.min(50, Math.max(1, parseInt(String(req.query.limit ?? 10))))
      const prompts = await statsService.getRecentPrompts(user.id, limit)
      res.status(200).json({ data: prompts })
    })
  )

  router.get(
    '/models',
    asyncHandler(async (_req, res) => {
      const models = await statsService.getModels()
      res.status(200).json({ data: models })
    })
  )

  return router
}

export function createCreditsRouter(service: CreditsService): Router {
  const router = Router()

  router.get(
    '/balance',
    asyncHandler(async (_req, res) => {
      const user = getAuthUser(res)
      const balance = await service.getBalance(user.id, user.plan as UserPlan)
      res.status(200).json({ data: balance })
    })
  )

  return router
}
