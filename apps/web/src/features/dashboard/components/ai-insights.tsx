import { useQuery } from '@tanstack/react-query'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader } from 'lucide-react'

interface AIInsightsSummary {
  topRecommendation: string
  bestPostingTime: string
  engagementTrend: string
  confidence: number
}

export function AIInsightsWidget() {
  const { data, isLoading, error } = useQuery<{
    data: AIInsightsSummary
    confidence: number
  }>({
    queryKey: ['analytics', 'insights-summary', '7days'],
    queryFn: async () => {
      const response = await fetch(
        `/v1/analytics/insights/7days/summary?plan=free`,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )
      if (!response.ok) throw new Error('Failed to fetch insights')
      return response.json()
    },
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  if (error) {
    return (
      <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
        <CardHeader>
          <CardTitle className="text-base">AI Insights</CardTitle>
          <CardDescription>Unable to generate insights at this time</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base">🤖 AI Suggestion of the Week</CardTitle>
            <CardDescription>Personalized recommendations for your content</CardDescription>
          </div>
          {data && (
            <Badge variant="secondary" className="ml-2">
              {data.confidence}% confident
            </Badge>
          )}
        </div>
      </CardHeader>

      <div className="space-y-4 px-6 pb-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : data ? (
          <>
            {/* Top Recommendation */}
            <div className="rounded-lg border border-l-4 border-l-primary bg-primary/5 p-3">
              <p className="text-sm font-semibold text-primary">Primary Recommendation</p>
              <p className="mt-1 text-sm text-foreground">{data.data.topRecommendation}</p>
            </div>

            {/* Quick Tips Section */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-foreground">Quick Tips</h4>

              <div className="rounded-lg border bg-muted/50 p-3">
                <p className="text-xs font-medium text-muted-foreground">Best Posting Time</p>
                <p className="mt-1 text-sm text-foreground">{data.data.bestPostingTime}</p>
              </div>

              <div className="rounded-lg border bg-muted/50 p-3">
                <p className="text-xs font-medium text-muted-foreground">This Week's Trend</p>
                <p className="mt-1 text-sm text-foreground">{data.data.engagementTrend}</p>
              </div>
            </div>

            {/* View Full Report Link */}
            <button className="w-full rounded-lg border border-dashed py-2 text-center text-xs font-medium text-primary hover:bg-primary/5">
              View Full AI Report →
            </button>
          </>
        ) : null}
      </div>
    </Card>
  )
}
