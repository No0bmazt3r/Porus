import { Router } from 'express'
import { z } from 'zod'
import { getAuthUser } from '../../middleware/auth.middleware.js'
import { LibraryService } from './library.service.js'

const createItemSchema = z.object({
  assetId: z.string().cuid(),
  caption: z.string().max(2200).optional(),
  hashtags: z.array(z.string()).default([]),
  platforms: z.array(z.string()).min(1),
})

const updateItemSchema = z.object({
  caption: z.string().max(2200).optional(),
  hashtags: z.array(z.string()).optional(),
  platforms: z.array(z.string()).min(1).optional(),
})

export function createLibraryRouter(service: LibraryService): Router {
  const router = Router()

  router.get('/', async (req, res) => {
    const user = getAuthUser(res)
    const queryStatus = req.query.status
    const queryPlatform = req.query.platform

    const data = await service.getItems(user.id, {
      status: typeof queryStatus === 'string' ? (queryStatus as 'DRAFT' | 'SCHEDULED' | 'POSTED' | 'FAILED') : undefined,
      platform: typeof queryPlatform === 'string' ? queryPlatform : undefined,
    })

    res.status(200).json({ data })
  })

  router.post('/', async (req, res) => {
    const user = getAuthUser(res)
    const payload = createItemSchema.parse(req.body)
    const data = await service.createItem(user.id, payload)
    res.status(201).json({ data })
  })

  router.patch('/:id', async (req, res) => {
    const user = getAuthUser(res)
    const payload = updateItemSchema.parse(req.body)
    const data = await service.updateItem(req.params.id, user.id, payload)
    res.status(200).json({ data })
  })

  router.delete('/:id', async (req, res) => {
    const user = getAuthUser(res)
    await service.deleteItem(req.params.id, user.id)
    res.status(204).send()
  })

  return router
}
