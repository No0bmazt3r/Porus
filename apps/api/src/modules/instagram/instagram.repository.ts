import { prisma } from '../../shared/prisma.js'

export class InstagramRepository {
  async upsertConnection(input: {
    userId: string
    igUserId: string
    pageId: string
    pageName?: string
    encryptedToken: string
    tokenType: 'USER' | 'PAGE'
    tokenExpiresAt: Date | null
    username?: string
    name?: string
    followersCount?: number
  }) {
    return prisma.instagramConnection.upsert({
      where: {
        userId_igUserId: {
          userId: input.userId,
          igUserId: input.igUserId,
        },
      },
      update: {
        pageId: input.pageId,
        pageName: input.pageName,
        encryptedToken: input.encryptedToken,
        tokenType: input.tokenType,
        tokenExpiresAt: input.tokenExpiresAt,
        username: input.username,
        name: input.name,
        followersCount: input.followersCount,
        status: 'CONNECTED',
      },
      create: {
        userId: input.userId,
        igUserId: input.igUserId,
        pageId: input.pageId,
        pageName: input.pageName,
        encryptedToken: input.encryptedToken,
        tokenType: input.tokenType,
        tokenExpiresAt: input.tokenExpiresAt,
        username: input.username,
        name: input.name,
        followersCount: input.followersCount,
        status: 'CONNECTED',
      },
    })
  }

  async getConnection(userId: string, igUserId: string) {
    return prisma.instagramConnection.findUnique({
      where: {
        userId_igUserId: { userId, igUserId },
      },
    })
  }

  async listConnections(userId: string) {
    return prisma.instagramConnection.findMany({
      where: { userId },
      orderBy: { connectedAt: 'desc' },
    })
  }

  async createPostRecord(input: {
    connectionId: string
    caption: string
    mediaUrls: string[]
    mediaType: 'IMAGE' | 'VIDEO' | 'REELS' | 'CAROUSEL_ALBUM'
    status: 'DRAFT' | 'SCHEDULED' | 'POSTED' | 'FAILED'
    instagramMediaId?: string
    instagramPermalink?: string
    scheduledAt?: Date
    postedAt?: Date
    errorMessage?: string
  }) {
    return prisma.instagramPost.create({
      data: {
        connectionId: input.connectionId,
        caption: input.caption,
        mediaUrls: input.mediaUrls,
        mediaType: input.mediaType,
        status: input.status,
        instagramMediaId: input.instagramMediaId,
        instagramPermalink: input.instagramPermalink,
        scheduledAt: input.scheduledAt,
        postedAt: input.postedAt,
        errorMessage: input.errorMessage,
      },
    })
  }

  async createInsightSnapshot(input: {
    connectionId: string
    mediaId?: string
    scope: string
    payload: unknown
  }) {
    return prisma.instagramInsightSnapshot.create({
      data: {
        connectionId: input.connectionId,
        mediaId: input.mediaId,
        scope: input.scope,
        payload: input.payload as object,
      },
    })
  }

  async updateConnectionToken(input: {
    userId: string
    igUserId: string
    encryptedToken: string
    tokenExpiresAt: Date | null
    status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED'
  }) {
    return prisma.instagramConnection.update({
      where: {
        userId_igUserId: {
          userId: input.userId,
          igUserId: input.igUserId,
        },
      },
      data: {
        encryptedToken: input.encryptedToken,
        tokenExpiresAt: input.tokenExpiresAt,
        status: input.status,
      },
    })
  }
}
