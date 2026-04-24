import type { Prisma } from '@prisma/client'
import { prisma } from '../../shared/prisma.js'

type PinterestConnectionStatus = 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'

export class PinterestRepository {
  upsertConnection(input: {
    userId: string
    pinterestUserId: string
    pinterestUsername?: string
    encryptedToken: string
    encryptedRefreshToken: string
    tokenExpiresAt: Date
    followersCount?: number
  }) {
    return prisma.$transaction(async (tx) => {
      await tx.pinterestConnection.updateMany({
        where: { userId: input.userId, isPrimary: true },
        data: { isPrimary: false },
      })

      return tx.pinterestConnection.upsert({
        where: {
          userId_pinterestUserId: {
            userId: input.userId,
            pinterestUserId: input.pinterestUserId,
          },
        },
        update: {
          pinterestUsername: input.pinterestUsername,
          encryptedToken: input.encryptedToken,
          encryptedRefreshToken: input.encryptedRefreshToken,
          tokenExpiresAt: input.tokenExpiresAt,
          followersCount: input.followersCount,
          isPrimary: true,
          status: 'CONNECTED',
        },
        create: {
          userId: input.userId,
          pinterestUserId: input.pinterestUserId,
          pinterestUsername: input.pinterestUsername,
          encryptedToken: input.encryptedToken,
          encryptedRefreshToken: input.encryptedRefreshToken,
          tokenExpiresAt: input.tokenExpiresAt,
          followersCount: input.followersCount,
          isPrimary: true,
          status: 'CONNECTED',
        },
      })
    })
  }

  getConnection(userId: string, pinterestUserId: string) {
    return prisma.pinterestConnection.findUnique({
      where: { userId_pinterestUserId: { userId, pinterestUserId } },
    })
  }

  getPrimaryConnection(userId: string) {
    return prisma.pinterestConnection.findFirst({
      where: { userId, status: 'CONNECTED', isPrimary: true },
    })
  }

  listConnections(userId: string) {
    return prisma.pinterestConnection.findMany({
      where: { userId },
      orderBy: [{ isPrimary: 'desc' }, { connectedAt: 'desc' }],
    })
  }

  updateToken(input: {
    id: string
    encryptedToken: string
    tokenExpiresAt: Date
    status?: PinterestConnectionStatus
  }) {
    return prisma.pinterestConnection.update({
      where: { id: input.id },
      data: {
        encryptedToken: input.encryptedToken,
        tokenExpiresAt: input.tokenExpiresAt,
        status: input.status ?? 'CONNECTED',
      },
    })
  }

  updateStatus(id: string, status: PinterestConnectionStatus) {
    return prisma.pinterestConnection.update({ where: { id }, data: { status } })
  }

  findConnectionsExpiringSoon(thresholdDays: number) {
    const cutoff = new Date(Date.now() + thresholdDays * 24 * 60 * 60 * 1000)
    return prisma.pinterestConnection.findMany({
      where: { status: 'CONNECTED', tokenExpiresAt: { lte: cutoff } },
    })
  }

  disconnectConnection(userId: string, pinterestUserId: string) {
    return prisma.$transaction(async (tx) => {
      const disconnected = await tx.pinterestConnection.update({
        where: { userId_pinterestUserId: { userId, pinterestUserId } },
        data: { status: 'DISCONNECTED', isPrimary: false },
      })
      if (disconnected.isPrimary) {
        const fallback = await tx.pinterestConnection.findFirst({
          where: { userId, status: 'CONNECTED' },
          orderBy: { connectedAt: 'desc' },
        })
        if (fallback) {
          await tx.pinterestConnection.update({
            where: { id: fallback.id },
            data: { isPrimary: true },
          })
        }
      }
      return disconnected
    })
  }

  setPrimaryConnection(userId: string, pinterestUserId: string) {
    return prisma.$transaction(async (tx) => {
      await tx.pinterestConnection.updateMany({
        where: { userId, isPrimary: true },
        data: { isPrimary: false },
      })
      return tx.pinterestConnection.update({
        where: { userId_pinterestUserId: { userId, pinterestUserId } },
        data: { isPrimary: true, status: 'CONNECTED' },
      })
    })
  }

  createPostRecord(input: {
    connectionId: string
    boardId: string
    title?: string
    caption?: string
    mediaUrls: string[]
    mediaType: 'IMAGE' | 'VIDEO'
    link?: string
    status: 'DRAFT' | 'POSTED' | 'FAILED'
    pinId?: string
    pinUrl?: string
    postedAt?: Date
    errorMessage?: string
  }) {
    return prisma.pinterestPost.create({
      data: {
        connectionId: input.connectionId,
        boardId: input.boardId,
        title: input.title,
        caption: input.caption,
        mediaUrls: input.mediaUrls,
        mediaType: input.mediaType,
        link: input.link,
        status: input.status,
        pinId: input.pinId,
        pinUrl: input.pinUrl,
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
    return prisma.pinterestInsightSnapshot.create({
      data: {
        connectionId: input.connectionId,
        mediaId: input.mediaId,
        scope: input.scope,
        payload: input.payload as Prisma.InputJsonValue,
      },
    })
  }
}
