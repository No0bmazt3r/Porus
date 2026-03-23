import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Lightbulb, LineChart, Loader } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { analyticsDataMode } from '@/config/analytics-data-mode'
import { isPaidPlan, resolveUserPlan } from '@/lib/user-plan'
import { useAuthStore } from '@/stores/auth-store'
import { getInsightsSummary, type AIInsightsSummary } from '../api/analytics.api'

export function AISuggestion() {
  const user = useAuthStore((state) => state.auth.user)
  const plan = resolveUserPlan(user)

  const { data, isLoading, error } = useQuery<{
    data: AIInsightsSummary
    confidence: number
  }>({
    queryKey: ['analytics', 'insights-summary', '7days', user?.accountNo, plan],
    queryFn: async () => {
      if (!user?.accountNo) throw new Error('User ID required')
      if (!analyticsDataMode.aiSuggestionLive) {
        return {
          data: {
            topRecommendation: 'Post one behind-the-scenes reel this week and pair it with a short CTA caption.',
            bestPostingTime: '8:00 PM',
            engagementTrend: 'Your engagement momentum is strongest on Fridays; reuse the same content style.',
          },
          confidence: 88,
        }
      }

      return getInsightsSummary(user.accountNo, plan, '7days')
    },
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!user?.accountNo,
  })

  if (error) {
    return (
      <Card className="border-none bg-muted/30 shadow-none">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 text-muted-foreground">
            <LineChart className="size-5" />
            <h3 className="font-bold">AI Insights</h3>
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
            Unable to load insights at this time. Try again later.
          </p>
        </CardContent>
      </Card>
    )
  }

  if (isLoading) {
    return (
      <Card className="border-none bg-muted/30 shadow-none">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader className="size-5 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return null
  }

  return (
    <Card className="border-none bg-muted/30 shadow-none">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400">
            <LineChart className="size-5" />
            <h3 className="font-bold">AI Suggestion of the Week</h3>
          </div>
          <span className="text-xs font-medium text-muted-foreground">{data.confidence}% confident</span>
        </div>
        <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
          {data.data.topRecommendation}
        </p>

        <div className="mt-6 rounded-xl border border-violet-500/10 bg-background/50 p-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="size-4 text-amber-500" />
            <span className="text-xs font-bold">Quick Tip</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {data.data.engagementTrend}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Best time to post: <span className="font-semibold text-foreground">{data.data.bestPostingTime}</span>
          </p>
        </div>

        {isPaidPlan(plan) ? (
          <Button asChild className="mt-8 w-full bg-violet-600 font-bold hover:bg-violet-700">
            <Link to='/reports'>View Full AI Report</Link>
          </Button>
        ) : (
          <p className="mt-6 text-xs text-muted-foreground">
            Full AI report is available on Pro and Enterprise plans.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
