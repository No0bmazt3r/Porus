import { InstagramClient } from './instagram.client.js'

export type AccountInsightsResponse = Awaited<ReturnType<InstagramClient['getAccountInsights']>>

export function getMetricsByMediaType(mediaType: string) {
  if (mediaType === 'REELS') {
    return 'plays,reach,likes,comments,shares,saved,total_interactions'
  }

  if (mediaType === 'VIDEO') {
    return 'impressions,reach,saved,shares,video_views'
  }

  return 'impressions,reach,engagement,saved,shares'
}

export function readMetricValues(response: AccountInsightsResponse, name: string) {
  return response.data.find((item) => item.name === name)?.values ?? []
}

export function readBreakdownMap(
  response: AccountInsightsResponse,
  name: string,
  expectedDimension: string
) {
  const item = response.data.find((entry) => entry.name === name)
  const fallbackValue = item?.values?.[0]?.value

  if (fallbackValue && typeof fallbackValue === 'object' && !Array.isArray(fallbackValue)) {
    return fallbackValue as Record<string, number>
  }

  const breakdown = item?.total_value?.breakdowns?.find((entry) =>
    entry.dimension_keys?.includes(expectedDimension)
  )

  if (!breakdown?.results) {
    return {}
  }

  return Object.fromEntries(
    breakdown.results
      .map((entry) => {
        const key = entry.dimension_values?.[0]
        const value = entry.value

        if (!key || typeof value !== 'number') {
          return null
        }

        return [key, value] as const
      })
      .filter((entry): entry is readonly [string, number] => entry !== null)
  )
}