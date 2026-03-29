import { prisma } from '../../shared/prisma.js'

export class BlueskyContentRepository {
  createPostRecord(input: {
    connectionId: string
    caption: string
    mediaUrls: string[]
    mediaType: 'TEXT' | 'IMAGE'
    status: 'DRAFT' | 'POSTED' | 'FAILED'
    bskyUri?: string
    bskyCid?: string
    postedAt?: Date
    errorMessage?: string
  }) {
    return prisma.blueskyPost.create({
      data: {
        connectionId: input.connectionId,
        caption: input.caption,
        mediaUrls: input.mediaUrls,
        mediaType: input.mediaType,
        status: input.status,
        bskyUri: input.bskyUri,
        bskyCid: input.bskyCid,
        postedAt: input.postedAt,
        errorMessage: input.errorMessage,
      },
    })
  }

  createInsightSnapshot(input: {
    connectionId: string
    scope: string
    payload: unknown
  }) {
    return prisma.blueskyInsightSnapshot.create({
      data: {
        connectionId: input.connectionId,
        scope: input.scope,
        payload: input.payload as object,
      },
    })
  }
}
