import type { Request, Response } from 'express'
import { Router } from 'express'
import { Webhook } from 'svix'
import { asyncHandler } from '../../middleware/async-handler.js'
import { getRequestAuth, requireAuth, requireOwner } from '../../middleware/auth.js'
import { requireAdmin } from '../../middleware/adminOnly.js'
import { prisma } from '../../shared/prisma.js'
import { logger } from '../../shared/logger.js'
import type { WebhookEvent, UserJSON, DeletedObjectJSON } from '@clerk/backend'

const log = logger.child({ module: 'security-routes' })

type Order = {
  id: string
  userId: string
  status: 'pending' | 'completed' | 'cancelled'
}

type Review = {
  id: string
  userId: string
  rating: number
  comment: string
}

const products = [
  { id: 'prod-1', name: 'Porus Starter', price: 29 },
  { id: 'prod-2', name: 'Porus Pro', price: 99 },
]

const categories = ['Social Media', 'Analytics', 'Automation']

const orders = new Map<string, Order>([
  ['order-1', { id: 'order-1', userId: 'user_1', status: 'pending' }],
  ['order-2', { id: 'order-2', userId: 'user_2', status: 'completed' }],
])

const reviews = new Map<string, Review>([
  ['review-1', { id: 'review-1', userId: 'user_1', rating: 5, comment: 'Great' }],
  ['review-2', { id: 'review-2', userId: 'user_2', rating: 4, comment: 'Solid' }],
])

type RawBodyRequest = Request & {
  rawBody?: string
}

async function handleClerkWebhook(req: Request, res: Response) {
  const request = req as RawBodyRequest
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET
  
  if (!webhookSecret) {
    log.error('Missing CLERK_WEBHOOK_SECRET')
    res.status(500).json({ error: 'Server Misconfigured', message: 'Missing webhook secret' })
    return
  }

  const svixId = request.header('svix-id')
  const svixTimestamp = request.header('svix-timestamp')
  const svixSignature = request.header('svix-signature')

  if (!svixId || !svixTimestamp || !svixSignature) {
    log.error({ svixId, svixTimestamp, hasSignature: !!svixSignature }, 'Missing svix headers')
    res.status(400).json({ error: 'Bad Request', message: 'Missing svix headers' })
    return
  }

  const rawBody = request.rawBody
  if (!rawBody) {
    log.error('No raw body available for verification')
    res.status(400).json({ error: 'Bad Request', message: 'No raw body available' })
    return
  }

  const webhook = new Webhook(webhookSecret)
  let event: WebhookEvent

  try {
    event = webhook.verify(rawBody, {
      'svix-id': svixId,
      'svix-timestamp': svixTimestamp,
      'svix-signature': svixSignature,
    }) as WebhookEvent
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    log.error({ message }, 'Webhook verification failed')
    res.status(400).json({ error: 'Bad Request', message: 'Webhook verification failed' })
    return
  }

  const payload = event
  log.info({ eventType: payload.type }, 'Received webhook event')

  try {
    if (payload.type === 'user.created' || payload.type === 'user.updated') {
      const userData = payload.data as UserJSON
      const email = userData.email_addresses?.[0]?.email_address ?? null
      const name = `${userData.first_name ?? ''} ${userData.last_name ?? ''}`.trim() || null
      const imageUrl = userData.image_url ?? null

      log.info({ userId: userData.id }, 'Syncing webhook user')
      await prisma.user.upsert({
        where: { clerkId: userData.id },
        create: {
          clerkId: userData.id,
          email,
          name,
          imageUrl,
        },
        update: {
          email,
          name,
          imageUrl,
        },
      })
      log.info({ userId: userData.id }, 'Successfully synced webhook user')
    }

    if (payload.type === 'user.deleted') {
      const deletedData = payload.data as DeletedObjectJSON
      log.info({ userId: deletedData.id }, 'Deleting webhook user')
      if (deletedData.id) {
        await prisma.user.deleteMany({
          where: { clerkId: deletedData.id },
        })
      }
      log.info({ userId: deletedData.id }, 'Successfully deleted webhook user')
    }
  } catch (dbError: unknown) {
    const error = dbError instanceof Error ? dbError : new Error(String(dbError))
    const prismaError = dbError as { code?: string; meta?: unknown }
    
    log.error({
      error: error.message,
      code: prismaError.code,
      meta: prismaError.meta,
    }, 'Webhook database operation failed')
    // We return 500 here because the sync failed
    res.status(500).json({ error: 'Database Error', message: 'Failed to sync user to database' })
    return
  }

  res.status(200).json({ ok: true })
}

export function createSecurityRouter(): Router {
  const router = Router()

  // Public
  router.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' })
  })

  router.get('/products', (_req, res) => {
    res.status(200).json(products)
  })

  router.get('/products/:id', (req, res) => {
    const product = products.find((item) => item.id === req.params.id)

    if (!product) {
      res.status(404).json({ error: 'Not Found', message: 'Resource not found' })
      return
    }

    res.status(200).json(product)
  })

  router.get('/categories', (_req, res) => {
    res.status(200).json(categories)
  })

  router.post('/contact', (req, res) => {
    res.status(200).json({ received: true, body: req.body ?? {} })
  })

  router.post('/auth/webhook', asyncHandler(handleClerkWebhook))

  // Authenticated
  router.get('/user/me', requireAuth, (req, res) => {
    const auth = getRequestAuth(req)
    res.status(200).json({ userId: auth?.userId })
  })

  router.put('/user/me', requireAuth, (req, res) => {
    const auth = getRequestAuth(req)
    res.status(200).json({ userId: auth?.userId, updated: true, payload: req.body ?? {} })
  })

  router.get('/dashboard', requireAuth, (req, res) => {
    const auth = getRequestAuth(req)
    res.status(200).json({ userId: auth?.userId, stats: { posts: 0, reach: 0 } })
  })

  router.get('/orders', requireAuth, (req, res) => {
    const auth = getRequestAuth(req)
    const userOrders = Array.from(orders.values()).filter((order) => order.userId === auth?.userId)
    res.status(200).json(userOrders)
  })

  router.post('/orders', requireAuth, (req, res) => {
    const auth = getRequestAuth(req)
    const id = `order-${Date.now()}`
    const order: Order = {
      id,
      userId: auth!.userId,
      status: 'pending',
    }
    orders.set(id, order)
    res.status(201).json({ ...order, payload: req.body ?? {} })
  })

  router.get('/cart', requireAuth, (req, res) => {
    const auth = getRequestAuth(req)
    res.status(200).json({ userId: auth?.userId, items: [] })
  })

  router.post('/cart', requireAuth, (req, res) => {
    const auth = getRequestAuth(req)
    res.status(201).json({ userId: auth?.userId, added: req.body ?? {} })
  })

  router.delete('/cart/:id', requireAuth, (req, res) => {
    const auth = getRequestAuth(req)
    res.status(200).json({ userId: auth?.userId, removed: req.params.id })
  })

  router.get('/notifications', requireAuth, (req, res) => {
    const auth = getRequestAuth(req)
    res.status(200).json({ userId: auth?.userId, notifications: [] })
  })

  router.post('/reviews', requireAuth, (req, res) => {
    const auth = getRequestAuth(req)
    const id = `review-${Date.now()}`
    const review: Review = {
      id,
      userId: auth!.userId,
      rating: typeof req.body?.rating === 'number' ? req.body.rating : 5,
      comment: typeof req.body?.comment === 'string' ? req.body.comment : '',
    }
    reviews.set(id, review)
    res.status(201).json(review)
  })

  // Owner
  const orderOwnerHandler = asyncHandler(async (req, res) => {
    const order = orders.get(req.params.id)

    if (!order) {
      res.status(404).json({ error: 'Not Found', message: 'Resource not found' })
      return
    }

    const auth = getRequestAuth(req)
    if (auth?.userId !== order.userId) {
      // Hide resource existence for non-owners.
      res.status(404).json({ error: 'Not Found', message: 'Resource not found' })
      return
    }

    if (req.method === 'PUT') {
      const status = req.body?.status
      if (status === 'pending' || status === 'completed' || status === 'cancelled') {
        order.status = status
      }
      orders.set(order.id, order)
    }

    if (req.method === 'DELETE') {
      orders.delete(order.id)
      res.status(200).json({ deleted: true })
      return
    }

    res.status(200).json(order)
  })

  router.get('/orders/:id', requireAuth, orderOwnerHandler)
  router.put('/orders/:id', requireAuth, orderOwnerHandler)
  router.delete('/orders/:id', requireAuth, orderOwnerHandler)

  const reviewOwnerHandler = asyncHandler(async (req, res) => {
    const review = reviews.get(req.params.id)

    if (!review) {
      res.status(404).json({ error: 'Not Found', message: 'Resource not found' })
      return
    }

    const auth = getRequestAuth(req)
    if (auth?.userId !== review.userId) {
      // Hide resource existence for non-owners.
      res.status(404).json({ error: 'Not Found', message: 'Resource not found' })
      return
    }

    if (req.method === 'PUT') {
      if (typeof req.body?.rating === 'number') {
        review.rating = req.body.rating
      }
      if (typeof req.body?.comment === 'string') {
        review.comment = req.body.comment
      }
      reviews.set(review.id, review)
    }

    if (req.method === 'DELETE') {
      reviews.delete(review.id)
      res.status(200).json({ deleted: true })
      return
    }

    res.status(200).json(review)
  })

  router.get('/reviews/:id', requireAuth, reviewOwnerHandler)
  router.put('/reviews/:id', requireAuth, reviewOwnerHandler)
  router.delete('/reviews/:id', requireAuth, reviewOwnerHandler)

  router.get('/profile/:userId', requireAuth, requireOwner((req) => req.params.userId), (req, res) => {
    const auth = getRequestAuth(req)
    res.status(200).json({ userId: auth?.userId, profile: { bio: '', timezone: 'UTC' } })
  })

  router.put('/profile/:userId', requireAuth, requireOwner((req) => req.params.userId), (req, res) => {
    const auth = getRequestAuth(req)
    res.status(200).json({ userId: auth?.userId, updated: true, payload: req.body ?? {} })
  })

  // Admin
  const adminRouter = Router()
  adminRouter.use(requireAuth, requireAdmin)

  adminRouter.get('/users', (_req, res) => {
    res.status(200).json([{ id: 'user_1' }, { id: 'user_2' }])
  })

  adminRouter.delete('/users/:id', (req, res) => {
    res.status(200).json({ deleted: req.params.id })
  })

  adminRouter.get('/orders', (_req, res) => {
    res.status(200).json(Array.from(orders.values()))
  })

  adminRouter.put('/orders/:id', (req, res) => {
    const order = orders.get(req.params.id)
    if (!order) {
      res.status(404).json({ error: 'Not Found', message: 'Resource not found' })
      return
    }

    if (req.body?.status === 'pending' || req.body?.status === 'completed' || req.body?.status === 'cancelled') {
      order.status = req.body.status
      orders.set(order.id, order)
    }

    res.status(200).json(order)
  })

  adminRouter.post('/products', (req, res) => {
    res.status(201).json({ created: true, payload: req.body ?? {} })
  })

  adminRouter.put('/products/:id', (req, res) => {
    res.status(200).json({ updated: req.params.id, payload: req.body ?? {} })
  })

  adminRouter.delete('/products/:id', (req, res) => {
    res.status(200).json({ deleted: req.params.id })
  })

  adminRouter.get('/analytics', (_req, res) => {
    res.status(200).json({ totalOrders: orders.size, totalReviews: reviews.size })
  })

  router.use('/admin', adminRouter)

  return router
}