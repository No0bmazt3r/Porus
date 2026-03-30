import { prisma } from '../../shared/prisma.js'

export class MastodonContentRepository {
  createPostRecord(input: {
    connectionId: string
    caption: string
    mediaUrls: string[]
    mediaType: 'TEXT' | 'IMAGE' | 'VIDEO'
    status: 'DRAFT' | 'POSTED' | 'FAILED'
    mastodonStatusId?: string
    mastodonUrl?: string
    postedAt?: Date
    errorMessage?: string
  }) {
    return prisma.mastodonPost.create({
      data: {
        connectionId: input.connectionId,
        caption: input.caption,
        mediaUrls: input.mediaUrls,
        mediaType: input.mediaType,
        status: input.status,
        mastodonStatusId: input.mastodonStatusId,
        mastodonUrl: input.mastodonUrl,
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
    return prisma.mastodonInsightSnapshot.create({
      data: {
        connectionId: input.connectionId,
        mediaId: input.mediaId,
        scope: input.scope,
        payload: input.payload as object,
      },
    })
  }
}
