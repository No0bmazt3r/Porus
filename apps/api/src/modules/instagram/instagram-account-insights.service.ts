import { parseInstagramError } from './instagram.error.js'
import { InstagramClient } from './instagram.client.js'
import { readMetricValues } from './instagram-insights-helpers.js'
import { InstagramRepository } from './instagram.repository.js'
import { resolveAccessContext } from './instagram-access.js'

export class InstagramAccountInsightsService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient
  ) {}

  async getAccountInsights(
    userId: string,
    igUserId: string | undefined,
    period: 'day' | 'week' | 'days_28' | 'month' | 'lifetime',
    since?: string,
    until?: string
  ) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        userId,
        igUserId
      )

      const response = await this.client.getAccountInsights(
        connection.igUserId,
        accessToken,
        'impressions,reach,profile_views',
        period,
        since ? Math.floor(new Date(since).getTime() / 1000) : undefined,
        until ? Math.floor(new Date(until).getTime() / 1000) : undefined
      )

      const impressions = readMetricValues(response, 'impressions')
      const payload = {
        period,
        dates: impressions.map((item) => item.end_time ?? ''),
        impressions: impressions.map((item) => Number(item.value ?? 0)),
        reach: readMetricValues(response, 'reach').map((item) => Number(item.value ?? 0)),
        profileViews: readMetricValues(response, 'profile_views').map((item) => Number(item.value ?? 0)),
      }

      await this.repository.createInsightSnapshot({
        connectionId: connection.id,
        scope: 'account',
        payload,
      })

      return payload
    } catch (error) {
      throw new Error(parseInstagramError(error))
    }
  }
}