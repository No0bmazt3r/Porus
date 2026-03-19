import { z } from 'zod'
import { getApiBaseUrl } from './get-integrations-catalog'

const followerGrowthItemSchema = z.object({
  date: z.string(),
  newFollowers: z.number(),
})

const followerStatsSchema = z.object({
  currentCount: z.number(),
  followerGrowth: z.array(followerGrowthItemSchema),
  audienceByCity: z.array(z.object({ city: z.string(), value: z.number() })),
  audienceByCountry: z.array(z.object({ country: z.string(), value: z.number() })),
  audienceByAge: z.array(z.object({ range: z.string(), value: z.number() })),
  audienceByGender: z.object({
    M: z.number(),
    F: z.number(),
    U: z.number(),
  }),
})

export type InstagramFollowerStats = z.infer<typeof followerStatsSchema>

export async function getInstagramFollowerStats(userId: string, igUserId: string) {
  const apiBaseUrl = getApiBaseUrl()
  const url = new URL(`${apiBaseUrl}/v1/integrations/instagram/followers/${igUserId}`)
  url.searchParams.set('userId', userId)

  const response = await fetch(url.toString())

  if (!response.ok) {
    throw new Error('Failed to fetch Instagram follower stats')
  }

  const payload = await response.json()
  return followerStatsSchema.parse(payload)
}
