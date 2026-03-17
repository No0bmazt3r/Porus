import { parseInstagramError } from './instagram.error.js'
import { InstagramClient } from './instagram.client.js'
import { readBreakdownMap, readMetricValues } from './instagram-insights-helpers.js'
import { InstagramRepository } from './instagram.repository.js'
import { resolveAccessContext } from './instagram-access.js'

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
      let genderAgeData: Record<string, number> = {}

      try {
        const demographics = await this.client.getAccountInsights(
          connection.igUserId,
          accessToken,
          'follower_demographics',
          'lifetime'
        )

        cityData = readBreakdownMap(demographics, 'follower_demographics', 'city')
        countryData = readBreakdownMap(demographics, 'follower_demographics', 'country')
        genderAgeData = readBreakdownMap(demographics, 'follower_demographics', 'gender_age')
      } catch (error) {
        console.warn('[instagram] follower demographics unavailable', {
          userId,
          igUserId: connection.igUserId,
          reason: parseInstagramError(error),
        })
      }

      const ageRanges: Record<string, number> = {}
      let maleTotal = 0
      let femaleTotal = 0
      let unknownTotal = 0

      for (const [key, value] of Object.entries(genderAgeData)) {
        const [gender, ageRange] = key.split('.')
        if (!ageRange) continue

        ageRanges[ageRange] = (ageRanges[ageRange] ?? 0) + value
        if (gender === 'M') maleTotal += value
        else if (gender === 'F') femaleTotal += value
        else unknownTotal += value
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