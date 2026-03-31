import { prisma } from '../../shared/prisma.js'

export class RedditContentRepository {
  createPostRecord(input: {
    connectionId: string
    subreddit: string
    title: string
    caption?: string
    mediaUrls: string[]
    mediaType: 'TEXT' | 'LINK' | 'IMAGE' | 'VIDEO'
    status: 'DRAFT' | 'POSTED' | 'FAILED'
    redditPostId?: string
    redditUrl?: string
    postedAt?: Date
    errorMessage?: string
  }) {
    return prisma.redditPost.create({
      data: {
        connectionId: input.connectionId,
        subreddit: input.subreddit,
        title: input.title,
        caption: input.caption,
        mediaUrls: input.mediaUrls,
        mediaType: input.mediaType,
        status: input.status,
        redditPostId: input.redditPostId,
        redditUrl: input.redditUrl,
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
    return prisma.redditInsightSnapshot.create({
      data: {
        connectionId: input.connectionId,
        mediaId: input.mediaId,
        scope: input.scope,
        payload: input.payload as object,
      },
    })
  }
}
