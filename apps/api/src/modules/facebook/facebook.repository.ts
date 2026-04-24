import type { Prisma } from '@prisma/client'
import { prisma } from '../../shared/prisma.js'

type FacebookConnectionStatus = 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'

export class FacebookRepository {
  upsertConnection(input: {
    userId: string
    pageId: string
    pageName?: string
    encryptedToken: string
    encryptedUserToken?: string
    tokenExpiresAt?: Date
    userTokenExpiresAt?: Date
    followersCount?: number
  }) {
    return prisma.$transaction(async (tx) => {
      await tx.facebookConnection.updateMany({
        where: { userId: input.userId, isPrimary: true },
        data: { isPrimary: false },
      })

      return tx.facebookConnection.upsert({
        where: { userId_pageId: { userId: input.userId, pageId: input.pageId } },
        update: {
          pageName: input.pageName,
          encryptedToken: input.encryptedToken,
          encryptedUserToken: input.encryptedUserToken,
          tokenExpiresAt: input.tokenExpiresAt,
          userTokenExpiresAt: input.userTokenExpiresAt,
          followersCount: input.followersCount,
          isPrimary: true,
          status: 'CONNECTED',
        },
        create: {
          userId: input.userId,
          pageId: input.pageId,
          pageName: input.pageName,
          encryptedToken: input.encryptedToken,
          encryptedUserToken: input.encryptedUserToken,
          tokenExpiresAt: input.tokenExpiresAt,
          userTokenExpiresAt: input.userTokenExpiresAt,
          followersCount: input.followersCount,
          isPrimary: true,
          status: 'CONNECTED',
        },
      })
    })
  }

  getConnection(userId: string, pageId: string) {
    return prisma.facebookConnection.findUnique({
      where: { userId_pageId: { userId, pageId } },
    })
  }

  getPrimaryConnection(userId: string) {
    return prisma.facebookConnection.findFirst({
      where: { userId, status: 'CONNECTED', isPrimary: true },
    })
  }

  listConnections(userId: string) {
    return prisma.facebookConnection.findMany({
      where: { userId },
      orderBy: [{ isPrimary: 'desc' }, { connectedAt: 'desc' }],
    })
  }

  updateToken(input: {
    id: string
    encryptedToken: string
    tokenExpiresAt?: Date
    status?: FacebookConnectionStatus
  }) {
    return prisma.facebookConnection.update({
      where: { id: input.id },
      data: {
        encryptedToken: input.encryptedToken,
        tokenExpiresAt: input.tokenExpiresAt,
        status: input.status ?? 'CONNECTED',
      },
    })
  }

  updateStatus(id: string, status: FacebookConnectionStatus) {
    return prisma.facebookConnection.update({ where: { id }, data: { status } })
  }

  findConnectionsExpiringSoon(thresholdDays: number) {
    const cutoff = new Date(Date.now() + thresholdDays * 24 * 60 * 60 * 1000)
    return prisma.facebookConnection.findMany({
      where: {
        status: 'CONNECTED',
        OR: [
          { tokenExpiresAt: { lte: cutoff } },
          { userTokenExpiresAt: { lte: cutoff } },
        ],
      },
    })
  }

  disconnectConnection(userId: string, pageId: string) {
    return prisma.$transaction(async (tx) => {
      const disconnected = await tx.facebookConnection.update({
        where: { userId_pageId: { userId, pageId } },
        data: { status: 'DISCONNECTED', isPrimary: false },
      })
      if (disconnected.isPrimary) {
        const fallback = await tx.facebookConnection.findFirst({
          where: { userId, status: 'CONNECTED' },
          orderBy: { connectedAt: 'desc' },
        })
        if (fallback) {
          await tx.facebookConnection.update({
            where: { id: fallback.id },
            data: { isPrimary: true },
          })
        }
      }
      return disconnected
    })
  }

  setPrimaryConnection(userId: string, pageId: string) {
    return prisma.$transaction(async (tx) => {
      await tx.facebookConnection.updateMany({
        where: { userId, isPrimary: true },
        data: { isPrimary: false },
      })
      return tx.facebookConnection.update({
        where: { userId_pageId: { userId, pageId } },
        data: { isPrimary: true, status: 'CONNECTED' },
      })
    })
  }

  createPostRecord(input: {
    connectionId: string
    caption: string
    mediaUrls: string[]
    mediaType: 'TEXT' | 'IMAGE' | 'VIDEO' | 'LINK' | 'CAROUSEL'
    link?: string
    status: 'DRAFT' | 'POSTED' | 'FAILED'
    facebookPostId?: string
    facebookUrl?: string
    postedAt?: Date
    errorMessage?: string
  }) {
    return prisma.facebookPost.create({
      data: {
        connectionId: input.connectionId,
        caption: input.caption,
        mediaUrls: input.mediaUrls,
        mediaType: input.mediaType,
        link: input.link,
        status: input.status,
        facebookPostId: input.facebookPostId,
        facebookUrl: input.facebookUrl,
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
    return prisma.facebookInsightSnapshot.create({
      data: {
        connectionId: input.connectionId,
        mediaId: input.mediaId,
        scope: input.scope,
        payload: input.payload as Prisma.InputJsonValue,
      },
    })
  }
}
