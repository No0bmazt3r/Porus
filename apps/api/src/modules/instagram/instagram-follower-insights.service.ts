import { parseInstagramError } from './instagram.error.js'
import { InstagramClient } from './instagram.client.js'
import { readBreakdownMap, readMetricValues } from './instagram-insights-helpers.js'
import { InstagramRepository } from './instagram.repository.js'
import { resolveAccessContext } from './instagram-access.js'
import { logger } from '../../shared/logger.js'

export class InstagramFollowerInsightsService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient
  ) {}

  async getFollowerStats(userId: string, igUserId?: string) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        userId,
        igUserId
      )

      const profile = await this.client.getIgProfile(connection.igUserId, accessToken)
      const growth = await this.client.getAccountInsights(
        connection.igUserId,
        accessToken,
        'follower_count',
        'day',
        Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000)
      )

      let cityData: Record<string, number> = {}
      let countryData: Record<string, number> = {}
      let ageRanges: Record<string, number> = {}
      let maleTotal = 0
      let femaleTotal = 0
      let unknownTotal = 0

      try {
        // Demographic data must be requested with a specific breakdown parameter and metric_type=total_value.
        // We fetch city, country, age, and gender separately as required by the API.
        const [cityRes, countryRes, ageRes, genderRes] = await Promise.all([
          this.client.getAccountInsights(
            connection.igUserId,
            accessToken,
            'follower_demographics',
            'lifetime',
            undefined,
            undefined,
            'total_value',
            'city'
          ),
          this.client.getAccountInsights(
            connection.igUserId,
            accessToken,
            'follower_demographics',
            'lifetime',
            undefined,
            undefined,
            'total_value',
            'country'
          ),
          this.client.getAccountInsights(
            connection.igUserId,
            accessToken,
            'follower_demographics',
            'lifetime',
            undefined,
            undefined,
            'total_value',
            'age'
          ),
          this.client.getAccountInsights(
            connection.igUserId,
            accessToken,
            'follower_demographics',
            'lifetime',
            undefined,
            undefined,
            'total_value',
            'gender'
          ),
        ])

        cityData = readBreakdownMap(cityRes, 'follower_demographics', 'city')
        countryData = readBreakdownMap(countryRes, 'follower_demographics', 'country')
        ageRanges = readBreakdownMap(ageRes, 'follower_demographics', 'age')
        
        const genderData = readBreakdownMap(genderRes, 'follower_demographics', 'gender')
        maleTotal = genderData['M'] || 0
        femaleTotal = genderData['F'] || 0
        unknownTotal = genderData['U'] || 0
      } catch (error) {
        const log = logger.child({ module: 'instagram-follower-insights' })
        log.warn(
          { userId, igUserId: connection.igUserId, reason: parseInstagramError(error) },
          'follower demographics unavailable'
        )
      }

      const followerValues = readMetricValues(growth, 'follower_count')

      const payload = {
        currentCount: profile.followers_count ?? 0,
        followerGrowth: followerValues.map((item) => ({
          date: item.end_time ?? '',
          newFollowers: item.value,
        })),
        audienceByCity: Object.entries(cityData).map(([city, value]) => ({ city, value })),
        audienceByCountry: Object.entries(countryData).map(([country, value]) => ({ country, value })),
        audienceByAge: Object.entries(ageRanges).map(([range, value]) => ({ range, value })),
        audienceByGender: { M: maleTotal, F: femaleTotal, U: unknownTotal },
      }

      await this.repository.createInsightSnapshot({
        connectionId: connection.id,
        scope: 'followers',
        payload,
      })

      return payload
    } catch (error) {
      throw new Error(parseInstagramError(error))
    }
  }
}
