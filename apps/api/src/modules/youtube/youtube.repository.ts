import type { Prisma } from '@prisma/client'
import { prisma } from '../../shared/prisma.js'

type YoutubeConnectionStatus = 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'

export class YoutubeRepository {
  upsertConnection(input: {
    userId: string
    youtubeChannelId: string
    channelTitle?: string
    channelHandle?: string
    encryptedToken: string
    encryptedRefreshToken: string
    tokenExpiresAt: Date
    subscriberCount?: number
    viewCount?: bigint
    videoCount?: number
  }) {
    return prisma.$transaction(async (tx) => {
      await tx.youtubeConnection.updateMany({
        where: { userId: input.userId, isPrimary: true },
        data: { isPrimary: false },
      })

      return tx.youtubeConnection.upsert({
        where: {
          userId_youtubeChannelId: {
            userId: input.userId,
            youtubeChannelId: input.youtubeChannelId,
          },
        },
        update: {
          channelTitle: input.channelTitle,
          channelHandle: input.channelHandle,
          encryptedToken: input.encryptedToken,
          encryptedRefreshToken: input.encryptedRefreshToken,
          tokenExpiresAt: input.tokenExpiresAt,
          subscriberCount: input.subscriberCount,
          viewCount: input.viewCount,
          videoCount: input.videoCount,
          isPrimary: true,
          status: 'CONNECTED',
        },
        create: {
          userId: input.userId,
          youtubeChannelId: input.youtubeChannelId,
          channelTitle: input.channelTitle,
          channelHandle: input.channelHandle,
          encryptedToken: input.encryptedToken,
          encryptedRefreshToken: input.encryptedRefreshToken,
          tokenExpiresAt: input.tokenExpiresAt,
          subscriberCount: input.subscriberCount,
          viewCount: input.viewCount,
          videoCount: input.videoCount,
          isPrimary: true,
          status: 'CONNECTED',
        },
      })
    })
  }

  getConnection(userId: string, youtubeChannelId: string) {
    return prisma.youtubeConnection.findUnique({
      where: { userId_youtubeChannelId: { userId, youtubeChannelId } },
    })
  }

  getPrimaryConnection(userId: string) {
    return prisma.youtubeConnection.findFirst({
      where: { userId, status: 'CONNECTED', isPrimary: true },
    })
  }

  listConnections(userId: string) {
    return prisma.youtubeConnection.findMany({
      where: { userId },
      orderBy: [{ isPrimary: 'desc' }, { connectedAt: 'desc' }],
    })
  }

  updateToken(input: {
    id: string
    encryptedToken: string
    tokenExpiresAt: Date
    status?: YoutubeConnectionStatus
  }) {
    return prisma.youtubeConnection.update({
      where: { id: input.id },
      data: {
        encryptedToken: input.encryptedToken,
        tokenExpiresAt: input.tokenExpiresAt,
        status: input.status ?? 'CONNECTED',
      },
    })
  }

  updateStatus(id: string, status: YoutubeConnectionStatus) {
    return prisma.youtubeConnection.update({ where: { id }, data: { status } })
  }

  findConnectionsExpiringSoon(thresholdDays: number) {
    const cutoff = new Date(Date.now() + thresholdDays * 24 * 60 * 60 * 1000)
    return prisma.youtubeConnection.findMany({
      where: { status: 'CONNECTED', tokenExpiresAt: { lte: cutoff } },
    })
  }

  disconnectConnection(userId: string, youtubeChannelId: string) {
    return prisma.$transaction(async (tx) => {
      const disconnected = await tx.youtubeConnection.update({
        where: { userId_youtubeChannelId: { userId, youtubeChannelId } },
        data: { status: 'DISCONNECTED', isPrimary: false },
      })
      if (disconnected.isPrimary) {
        const fallback = await tx.youtubeConnection.findFirst({
          where: { userId, status: 'CONNECTED' },
          orderBy: { connectedAt: 'desc' },
        })
        if (fallback) {
          await tx.youtubeConnection.update({
            where: { id: fallback.id },
            data: { isPrimary: true },
          })
        }
      }
      return disconnected
    })
  }

  setPrimaryConnection(userId: string, youtubeChannelId: string) {
    return prisma.$transaction(async (tx) => {
      await tx.youtubeConnection.updateMany({
        where: { userId, isPrimary: true },
        data: { isPrimary: false },
      })
      return tx.youtubeConnection.update({
        where: { userId_youtubeChannelId: { userId, youtubeChannelId } },
        data: { isPrimary: true, status: 'CONNECTED' },
      })
    })
  }

  createPostRecord(input: {
    connectionId: string
    title: string
    caption?: string
    mediaUrls: string[]
    tags?: string[]
    privacyStatus?: string
    status: 'DRAFT' | 'UPLOADING' | 'POSTED' | 'FAILED'
    videoId?: string
    videoUrl?: string
    postedAt?: Date
    errorMessage?: string
  }) {
    return prisma.youtubePost.create({
      data: {
        connectionId: input.connectionId,
        title: input.title,
        caption: input.caption,
        mediaUrls: input.mediaUrls,
        tags: input.tags ?? [],
        privacyStatus: input.privacyStatus,
        status: input.status,
        videoId: input.videoId,
        videoUrl: input.videoUrl,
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
    return prisma.youtubeInsightSnapshot.create({
      data: {
        connectionId: input.connectionId,
        mediaId: input.mediaId,
        scope: input.scope,
        payload: input.payload as Prisma.InputJsonValue,
      },
    })
  }

  // Quota ledger
  private quotaDateKey() {
    return new Date().toISOString().slice(0, 10)
  }

  async getQuotaUsedToday(): Promise<number> {
    const row = await prisma.youtubeQuotaLedger.findUnique({
      where: { dateKey: this.quotaDateKey() },
    })
    return row?.unitsUsed ?? 0
  }

  async recordQuotaUsage(units: number): Promise<number> {
    const dateKey = this.quotaDateKey()
    const row = await prisma.youtubeQuotaLedger.upsert({
      where: { dateKey },
      update: { unitsUsed: { increment: units } },
      create: { dateKey, unitsUsed: units },
    })
    return row.unitsUsed
  }
}
