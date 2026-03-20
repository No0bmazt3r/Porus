import { Router } from 'express'
import { z } from 'zod'
import type { PrismaClient } from '@prisma/client'
import { asyncHandler } from '../../middleware/async-handler.js'
import { env } from '../../shared/env.js'

const confirmPostSchema = z.object({
  found: z.boolean(),
  mediaId: z.string().optional(),
  permalink: z.string().url().optional(),
})

function assertWorkerAuthorized(authHeader: string | undefined) {
  const token = env.PORUS_AUTH_TOKEN ?? env.PUSH_NOTIFY_AUTH_TOKEN

  if (!token) {
    throw Object.assign(new Error('Worker confirmation token is not configured'), {
      statusCode: 503,
    })
  }

  if (!authHeader?.startsWith('Bearer ')) {
    throw Object.assign(new Error('Missing bearer token'), {
      statusCode: 401,
    })
  }

  const providedToken = authHeader.slice('Bearer '.length).trim()
  if (providedToken !== token) {
    throw Object.assign(new Error('Unauthorized worker confirmation request'), {
      statusCode: 401,
    })
  }
}

export function createWorkerConfirmationRouter(prisma: PrismaClient): Router {
  const router = Router()

  router.post('/:id/confirm', asyncHandler(async (req, res) => {
    assertWorkerAuthorized(req.header('authorization') ?? undefined)

    const { id } = req.params
    const body = confirmPostSchema.parse(req.body)

    const post = await prisma.scheduledPost.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        libraryItemId: true,
      },
    })

    if (!post) {
      throw Object.assign(new Error('Scheduled post not found'), {
        statusCode: 404,
      })
    }

    if (post.status !== 'NOTIFIED' && post.status !== 'PROCESSING') {
      throw Object.assign(new Error('Scheduled post is not awaiting confirmation'), {
        statusCode: 409,
      })
    }

    if (body.found) {
      await prisma.$transaction([
        prisma.scheduledPost.update({
          where: { id: post.id },
          data: {
            status: 'DONE',
            publishedAt: new Date(),
            errorMessage: null,
          },
        }),
        prisma.libraryItem.update({
          where: { id: post.libraryItemId },
          data: {
            status: 'POSTED',
          },
        }),
      ])

      res.status(200).json({
        data: {
          scheduledPostId: post.id,
          found: true,
          mediaId: body.mediaId ?? null,
          permalink: body.permalink ?? null,
        },
      })
      return
    }

    await prisma.$transaction([
      prisma.scheduledPost.update({
        where: { id: post.id },
        data: {
          status: 'FAILED',
          errorMessage: 'Post not found during confirmation window',
        },
      }),
      prisma.libraryItem.update({
        where: { id: post.libraryItemId },
        data: {
          status: 'FAILED',
        },
      }),
    ])

    res.status(200).json({
      data: {
        scheduledPostId: post.id,
        found: false,
      },
    })
  }))

  return router
}
