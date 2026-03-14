import { parseInstagramError } from './instagram.error.js'
import { InstagramClient } from './instagram.client.js'
import { getMetricsByMediaType } from './instagram-insights-helpers.js'
import { InstagramRepository } from './instagram.repository.js'
import { resolveAccessContext } from './instagram-access.js'

export class InstagramPostInsightsService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient
  ) {}

  async getPostInsights(userId: string, igUserId: string | undefined, mediaId: string, mediaType = 'IMAGE') {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        userId,
        igUserId
      )
      const insights = await this.client.getPostInsights(
        mediaId,
        accessToken,
        getMetricsByMediaType(mediaType)
      )
      const media = await this.client.getMediaDetails(mediaId, accessToken)

      const getMetric = (metricName: string) =>
        insights.data.find((item) => item.name === metricName)?.values?.[0]?.value ?? 0

      const payload = {
        mediaId,
        impressions: getMetric('impressions'),
        reach: getMetric('reach'),
        engagement: getMetric('engagement'),
        saved: getMetric('saved'),
        shares: getMetric('shares'),
        likeCount: media.like_count ?? 0,
        commentCount: media.comments_count ?? 0,
        videoViews: mediaType === 'REELS' ? getMetric('plays') : getMetric('video_views'),
      }

      await this.repository.createInsightSnapshot({
        connectionId: connection.id,
        mediaId,
        scope: 'post',
        payload,
      })

      return payload
    } catch (error) {
      throw new Error(parseInstagramError(error))
    }
  }
}