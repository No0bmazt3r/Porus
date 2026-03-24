import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader, RefreshCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AIInsightsSummary {
  topRecommendation: string
  bestPostingTime: string
  engagementTrend: string
  confidence: number
  cached?: boolean
}

export function AIInsightsWidget() {
  const [isManualRefresh, setIsManualRefresh] = useState(false)

  const { data, isLoading, isFetching, error, refetch } = useQuery<{
    data: AIInsightsSummary
    confidence: number
    cached?: boolean
  }>({
    queryKey: ['analytics', 'insights-summary', '7days', { isManualRefresh }],
    queryFn: async () => {
      const url = `/v1/analytics/insights/7days/summary?plan=free${isManualRefresh ? '&refresh=1' : ''}`
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      })
      if (!response.ok) throw new Error('Failed to fetch insights')
      return response.json()
    },
    retry: 1,
    staleTime: 24 * 60 * 60 * 1000, // 24 hours (we want manual refresh mostly)
  })

  const handleRefresh = async () => {
    setIsManualRefresh(true)
    try {
      await refetch()
    } finally {
      setIsManualRefresh(false)
    }
  }

  const isAnyLoading = isLoading || isFetching

  if (error) {
    return (
      <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">AI Insights</CardTitle>
              <CardDescription>Unable to generate insights at this time</CardDescription>
            </div>
            <button
              onClick={handleRefresh}
              disabled={isAnyLoading}
              className="rounded-full p-2 hover:bg-amber-100 dark:hover:bg-amber-900"
              title="Try Again"
            >
              <RefreshCcw className={cn("h-4 w-4 text-amber-600", isAnyLoading && "animate-spin")} />
            </button>
          </div>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">🤖 AI Suggestion of the Week</CardTitle>
              {data?.cached && (
                <Badge variant="outline" className="text-[10px] h-4 px-1.5 opacity-50">
                  Cached
                </Badge>
              )}
            </div>
            <CardDescription>Personalized recommendations for your content</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {data && (
              <Badge variant="secondary" className="hidden sm:inline-flex">
                {data.confidence}% confident
              </Badge>
            )}
            <button
              onClick={handleRefresh}
              disabled={isAnyLoading}
              className="rounded-full p-2 hover:bg-muted transition-colors"
              title="Refresh AI Insights"
            >
              <RefreshCcw className={cn("h-4 w-4 text-muted-foreground", isAnyLoading && "animate-spin")} />
            </button>
          </div>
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
              <p className="mt-1 text-sm text-foreground leading-relaxed">{data.data.topRecommendation}</p>
            </div>

            {/* Quick Tips Section */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-foreground">Quick Tips</h4>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border bg-muted/50 p-3">
                  <p className="text-xs font-medium text-muted-foreground">Best Posting Time</p>
                  <p className="mt-1 text-sm text-foreground">{data.data.bestPostingTime}</p>
                </div>

                <div className="rounded-lg border bg-muted/50 p-3">
                  <p className="text-xs font-medium text-muted-foreground">This Week's Trend</p>
                  <p className="mt-1 text-sm text-foreground">{data.data.engagementTrend}</p>
                </div>
              </div>
            </div>

            {/* View Full Report Link */}
            <button className="w-full rounded-lg border border-dashed py-2 text-center text-xs font-medium text-primary hover:bg-primary/5 transition-colors">
              View Full AI Report →
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <p className="text-sm text-muted-foreground">No insights available</p>
            <button 
              onClick={handleRefresh}
              className="mt-2 text-xs text-primary hover:underline"
            >
              Generate Now
            </button>
          </div>
        )}
      </div>
    </Card>
  )
}
