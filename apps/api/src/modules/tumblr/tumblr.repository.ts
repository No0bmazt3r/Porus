import type { Prisma } from '@prisma/client'
import { prisma } from '../../shared/prisma.js'

type TumblrConnectionStatus = 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'

export class TumblrRepository {
  upsertConnection(input: {
    userId: string
    tumblrUserName: string
    encryptedToken: string
    encryptedRefreshToken?: string
    tokenExpiresAt?: Date
    blogNames?: unknown
    primaryBlogName?: string
  }) {
    return prisma.$transaction(async (tx) => {
      await tx.tumblrConnection.updateMany({
        where: { userId: input.userId, isPrimary: true },
        data: { isPrimary: false },
      })

      return tx.tumblrConnection.upsert({
        where: {
          userId_tumblrUserName: {
            userId: input.userId,
            tumblrUserName: input.tumblrUserName,
          },
        },
        update: {
          encryptedToken: input.encryptedToken,
          encryptedRefreshToken: input.encryptedRefreshToken,
          tokenExpiresAt: input.tokenExpiresAt,
          blogNames: input.blogNames as Prisma.InputJsonValue | undefined,
          primaryBlogName: input.primaryBlogName,
          isPrimary: true,
          status: 'CONNECTED',
        },
        create: {
          userId: input.userId,
          tumblrUserName: input.tumblrUserName,
          encryptedToken: input.encryptedToken,
          encryptedRefreshToken: input.encryptedRefreshToken,
          tokenExpiresAt: input.tokenExpiresAt,
          blogNames: input.blogNames as Prisma.InputJsonValue | undefined,
          primaryBlogName: input.primaryBlogName,
          isPrimary: true,
          status: 'CONNECTED',
        },
      })
    })
  }

  getConnection(userId: string, tumblrUserName: string) {
    return prisma.tumblrConnection.findUnique({
      where: { userId_tumblrUserName: { userId, tumblrUserName } },
    })
  }

  getPrimaryConnection(userId: string) {
    return prisma.tumblrConnection.findFirst({
      where: { userId, status: 'CONNECTED', isPrimary: true },
    })
  }

  listConnections(userId: string) {
    return prisma.tumblrConnection.findMany({
      where: { userId },
      orderBy: [{ isPrimary: 'desc' }, { connectedAt: 'desc' }],
    })
  }

  updateToken(input: {
    id: string
    encryptedToken: string
    tokenExpiresAt?: Date
    status?: TumblrConnectionStatus
  }) {
    return prisma.tumblrConnection.update({
      where: { id: input.id },
      data: {
        encryptedToken: input.encryptedToken,
        tokenExpiresAt: input.tokenExpiresAt,
        status: input.status ?? 'CONNECTED',
      },
    })
  }

  updateStatus(id: string, status: TumblrConnectionStatus) {
    return prisma.tumblrConnection.update({
      where: { id },
      data: { status },
    })
  }

  findConnectionsExpiringSoon(thresholdDays: number) {
    const cutoff = new Date(Date.now() + thresholdDays * 24 * 60 * 60 * 1000)
    return prisma.tumblrConnection.findMany({
      where: {
        status: 'CONNECTED',
        tokenExpiresAt: { not: null, lte: cutoff },
      },
    })
  }

  disconnectConnection(userId: string, tumblrUserName: string) {
    return prisma.$transaction(async (tx) => {
      const disconnected = await tx.tumblrConnection.update({
        where: { userId_tumblrUserName: { userId, tumblrUserName } },
        data: { status: 'DISCONNECTED', isPrimary: false },
      })

      if (disconnected.isPrimary) {
        const fallback = await tx.tumblrConnection.findFirst({
          where: { userId, status: 'CONNECTED' },
          orderBy: { connectedAt: 'desc' },
        })
        if (fallback) {
          await tx.tumblrConnection.update({
            where: { id: fallback.id },
            data: { isPrimary: true },
          })
        }
      }

      return disconnected
    })
  }

  setPrimaryConnection(userId: string, tumblrUserName: string) {
    return prisma.$transaction(async (tx) => {
      await tx.tumblrConnection.updateMany({
        where: { userId, isPrimary: true },
        data: { isPrimary: false },
      })
      return tx.tumblrConnection.update({
        where: { userId_tumblrUserName: { userId, tumblrUserName } },
        data: { isPrimary: true, status: 'CONNECTED' },
      })
    })
  }

  createPostRecord(input: {
    connectionId: string
    blogName: string
    title?: string
    caption?: string
    mediaUrls: string[]
    mediaType: 'TEXT' | 'IMAGE' | 'LINK' | 'QUOTE' | 'VIDEO'
    tags?: string[]
    status: 'DRAFT' | 'POSTED' | 'FAILED'
    tumblrPostId?: string
    tumblrUrl?: string
    postedAt?: Date
    errorMessage?: string
  }) {
    return prisma.tumblrPost.create({
      data: {
        connectionId: input.connectionId,
        blogName: input.blogName,
        title: input.title,
        caption: input.caption,
        mediaUrls: input.mediaUrls,
        mediaType: input.mediaType,
        tags: input.tags ?? [],
        status: input.status,
        tumblrPostId: input.tumblrPostId,
        tumblrUrl: input.tumblrUrl,
        postedAt: input.postedAt,
        errorMessage: input.errorMessage,
      },
    })
  }

  createInsightSnapshot(input: {
    connectionId: string
    mediaId?: string
    scope: string
    payload: unknown
  }) {
    return prisma.tumblrInsightSnapshot.create({
      data: {
        connectionId: input.connectionId,
        mediaId: input.mediaId,
        scope: input.scope,
        payload: input.payload as Prisma.InputJsonValue,
      },
    })
  }
}
