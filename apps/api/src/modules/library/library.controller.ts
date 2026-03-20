import { Router } from 'express'
import { z } from 'zod'
import { getAuthUser } from '../../middleware/auth.middleware.js'
import { asyncHandler } from '../../middleware/async-handler.js'
import { LibraryService } from './library.service.js'

const createItemSchema = z.object({
  assetId: z.string().cuid().optional(),
  assetIds: z.array(z.string().cuid()).min(1).optional(),
  title: z.string().max(120).optional(),
  caption: z.string().max(2200).optional(),
  hashtags: z.array(z.string()).default([]),
  platforms: z.array(z.string()).min(1),
}).refine((value) => Boolean(value.assetId || value.assetIds?.length), {
  message: 'Either assetId or assetIds is required',
  path: ['assetId'],
})

const updateItemSchema = z.object({
  title: z.string().max(120).optional(),
  caption: z.string().max(2200).optional(),
  hashtags: z.array(z.string()).optional(),
  platforms: z.array(z.string()).min(1).optional(),
})

export function createLibraryRouter(service: LibraryService): Router {
  const router = Router()

  router.get('/', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const queryStatus = req.query.status
    const queryPlatform = req.query.platform

    const data = await service.getItems(user.id, {
      status: typeof queryStatus === 'string' ? (queryStatus as 'DRAFT' | 'SCHEDULED' | 'POSTED' | 'FAILED') : undefined,
      platform: typeof queryPlatform === 'string' ? queryPlatform : undefined,
    })

    res.status(200).json({ data })
  }))

  router.post('/', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const payload = createItemSchema.parse(req.body)
    const data = await service.createItem(user.id, payload)
    res.status(201).json({ data })
  }))

  router.patch('/:id', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const payload = updateItemSchema.parse(req.body)
    const data = await service.updateItem(req.params.id, user.id, payload)
    res.status(200).json({ data })
  }))

  router.delete('/:id', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    await service.deleteItem(req.params.id, user.id)
    res.status(204).send()
  }))

  return router
}
