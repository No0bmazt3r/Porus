import { prisma } from '../../shared/prisma.js'

export class InstagramContentRepository {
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
}