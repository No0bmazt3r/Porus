import type { PrismaClient } from '@prisma/client'
import { InstagramAnalyticsService } from '../instagram/instagram-analytics.service.js'
import { getRangeWindow, toMediaUrlList } from './analytics.utils.js'
import type {
  AnalyticsPlatform,
  AnalyticsRange,
  AnalyticsTopPostDto,
  UpcomingPostDto,
} from './analytics.types.js'

export class AnalyticsContentService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly instagramAnalyticsService: InstagramAnalyticsService
  ) {}

  async getUpcomingPosts(userId: string): Promise<UpcomingPostDto[]> {
    const now = new Date()
    const futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    const posts = await this.prisma.scheduledPost.findMany({
      where: {
        userId,
        status: 'PENDING',
        scheduledAt: { gte: now, lte: futureDate },
      },
      orderBy: { scheduledAt: 'asc' },
      take: 6,
      include: {
        libraryItem: { select: { title: true } },
      },
    })

    return posts.map((post) => ({
      id: post.id,
      title: post.libraryItem?.title || 'Untitled',
      date: post.scheduledAt.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      platform: post.platform.charAt(0).toUpperCase() + post.platform.slice(1),
    }))
  }

  async getTopPosts(
    userId: string,
    range: AnalyticsRange,
    platform: AnalyticsPlatform = 'all'
  ): Promise<AnalyticsTopPostDto[]> {
    const { start: since } = getRangeWindow(range)
    const normalizedPlatform = platform.toLowerCase()

    // 1. Check local snapshots
    const posts = await this.prisma.instagramPost.findMany({
      where: {
        connection: { userId, status: 'CONNECTED' },
        status: 'POSTED',
        postedAt: { gte: since },
      },
      select: {
        id: true,
        caption: true,
        mediaUrls: true,
        mediaType: true,
        instagramMediaId: true,
        instagramPermalink: true,
        postedAt: true,
      },
      orderBy: { postedAt: 'desc' },
      take: 30,
    })

    const mediaIds = posts
      .map((post) => post.instagramMediaId)
      .filter((value): value is string => Boolean(value))

    const snapshots = mediaIds.length
      ? await this.prisma.instagramInsightSnapshot.findMany({
          where: {
            connection: { userId },
            scope: 'post',
            mediaId: { in: mediaIds },
          },
          select: { mediaId: true, payload: true, fetchedAt: true },
          orderBy: { fetchedAt: 'desc' },
        })
      : []

    const latestSnapshotByMediaId = new Map<string, { payload: unknown; fetchedAt: Date }>()
    for (const snapshot of snapshots) {
      if (!snapshot.mediaId || latestSnapshotByMediaId.has(snapshot.mediaId)) continue
      latestSnapshotByMediaId.set(snapshot.mediaId, {
        payload: snapshot.payload,
        fetchedAt: snapshot.fetchedAt,
      })
    }

    const topPostsFromDb = posts
      .map<AnalyticsTopPostDto | null>((post) => {
        const mediaId = post.instagramMediaId ?? ''
        const snapshot = latestSnapshotByMediaId.get(mediaId)
        const payload = snapshot?.payload as Record<string, unknown> | undefined

        const likeCount = Number(payload?.likeCount ?? 0)
        const commentCount = Number(payload?.commentCount ?? 0)
        const snapshotViews = Number(payload?.videoViews ?? 0)
        const impressions = Number(payload?.impressions ?? 0)
        const interactionsFromSnapshot = Number(payload?.engagement ?? 0)
        const interactionCount =
          Number.isFinite(interactionsFromSnapshot) && interactionsFromSnapshot > 0
            ? interactionsFromSnapshot
            : likeCount + commentCount + snapshotViews

        const engagementRate = impressions > 0 ? (interactionCount / impressions) * 100 : 0
        const title = post.caption?.trim().slice(0, 80) || 'Untitled Post'
        const mediaUrls = toMediaUrlList(post.mediaUrls)

        if (normalizedPlatform !== 'all' && normalizedPlatform !== 'instagram') return null

        return {
          id: post.id,
          title,
          platform: 'instagram',
          platformLabel: 'Instagram',
          thumbnailUrl: mediaUrls[0],
          mediaCount: mediaUrls.length,
          mediaType: post.mediaType,
          likeCount: Number.isFinite(likeCount) ? likeCount : 0,
          commentCount: Number.isFinite(commentCount) ? commentCount : 0,
          viewCount: Number.isFinite(snapshotViews) ? snapshotViews : 0,
          interactionCount: Number.isFinite(interactionCount) ? interactionCount : 0,
          engagementRate: Number.isFinite(engagementRate) ? engagementRate : 0,
          permalink: post.instagramPermalink ?? undefined,
          postedAt: (post.postedAt ?? snapshot?.fetchedAt ?? new Date()).toISOString(),
        }
      })
      .filter((item): item is AnalyticsTopPostDto => item !== null)
      .sort((a, b) => b.interactionCount - a.interactionCount)
      .slice(0, 8)

    const hasRealMetrics = topPostsFromDb.some(
      (p) => p.likeCount > 0 || p.commentCount > 0 || p.viewCount > 0
    )
    if (topPostsFromDb.length > 0 && hasRealMetrics) return topPostsFromDb

    // 2. Fallback to live media if DB is empty
    if (normalizedPlatform !== 'all' && normalizedPlatform !== 'instagram') return []

    const connections = await this.instagramAnalyticsService.listRawConnections(userId)
    const connected = connections.filter((connection) => connection.status === 'CONNECTED')
    const liveRows: AnalyticsTopPostDto[] = []

    for (const connection of connected) {
      try {
        const media = await this.instagramAnalyticsService.listRecentMedia(
          userId,
          connection.igUserId,
          100
        )
        for (const item of media) {
          if (!item.timestamp) continue
          const publishedAt = new Date(item.timestamp)
          if (Number.isNaN(publishedAt.getTime()) || publishedAt < since) continue

          const likeCount = Number(item.like_count ?? 0)
          const commentCount = Number(item.comments_count ?? 0)
          const interactionCount = likeCount + commentCount

          liveRows.push({
            id: `${connection.id}:${item.id}`,
            title: `Instagram ${item.media_type.toLowerCase().replace('_', ' ')}`,
            platform: 'instagram',
            platformLabel: 'Instagram',
            thumbnailUrl: item.thumbnail_url ?? item.media_url,
            mediaCount: 1,
            likeCount,
            commentCount,
            viewCount: 0,
            interactionCount,
            engagementRate: 0,
            permalink: item.permalink,
            postedAt: publishedAt.toISOString(),
          })
        }
      } catch {
        continue
      }
    }

    return liveRows.sort((a, b) => b.interactionCount - a.interactionCount).slice(0, 8)
  }
}
