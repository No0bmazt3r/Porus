import { useQuery } from '@tanstack/react-query'
import {
  Calendar,
  Download,
  FileText,
  Loader,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { analyticsDataMode } from '@/config/analytics-data-mode'
import { resolveUserPlan } from '@/lib/user-plan'
import { useAuthStore } from '@/stores/auth-store'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getInsightsSummary, type AIInsightsSummary } from '../../api/analytics.api'

export function Reports() {
  const user = useAuthStore((state) => state.auth.user)
  const plan = resolveUserPlan(user)

  const { data: summaryData, isLoading: isSummaryLoading } = useQuery<{
    data: AIInsightsSummary
    confidence: number
  }>({
    queryKey: ['analytics', 'reports-ai-summary', user?.userId, plan],
    enabled: !!user?.userId,
    queryFn: async () => {
      if (!user?.userId || !analyticsDataMode.reportsLive) {
        return {
          data: {
            topRecommendation: 'This month, your engagement increased by 12% compared to last month.',
            bestPostingTime: '8:00 PM',
            engagementTrend: 'Your best post type was product showcase content, with an average engagement rate of 8.3%.',
          },
          confidence: 84,
        }
      }

      return getInsightsSummary(plan, '7days')
    },
    staleTime: 5 * 60 * 1000,
  })

  return (
    <div className='space-y-6'>
      {/* Top Report Cards */}
      <div className='grid gap-4 md:grid-cols-2'>
        <Card className='shadow-none transition-colors hover:border-foreground/20'>
          <CardContent className='p-6'>
            <div className='flex items-start gap-4'>
              <div className='flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground'>
                <Calendar className='size-4' />
              </div>
              <div className='flex-1 space-y-1'>
                <h3 className='font-semibold'>Weekly report</h3>
                <p className='text-sm text-muted-foreground'>
                  Performance summary for Feb 11-18, 2026
                </p>
                <p className='text-xs text-muted-foreground'>
                  Generated today
                </p>
              </div>
            </div>
            <div className='mt-6 flex gap-2'>
              <Button variant='outline' className='flex-1 gap-2'>
                <FileText className='size-4' />
                View report
              </Button>
              <Button variant='outline' size='icon' className='size-10' aria-label='Download report'>
                <Download className='size-4' />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className='shadow-none transition-colors hover:border-foreground/20'>
          <CardContent className='p-6'>
            <div className='flex items-start gap-4'>
              <div className='flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground'>
                <TrendingUp className='size-4' />
              </div>
              <div className='flex-1 space-y-1'>
                <h3 className='font-semibold'>Monthly growth summary</h3>
                <p className='text-sm text-muted-foreground'>
                  January 2026
                </p>
                <p className='text-xs text-muted-foreground'>
                  Generated Feb 1
                </p>
              </div>
            </div>
            <div className='mt-6 flex gap-2'>
              <Button variant='outline' className='flex-1 gap-2'>
                <FileText className='size-4' />
                View report
              </Button>
              <Button variant='outline' size='icon' className='size-10' aria-label='Download report'>
                <Download className='size-4' />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Generate New Report Section */}
      <Card className='shadow-none'>
        <CardHeader className='pb-4'>
          <CardTitle className='text-base font-semibold'>
            Generate a report
          </CardTitle>
        </CardHeader>
        <CardContent className='pt-0'>
          <div className='grid grid-cols-1 gap-x-12 gap-y-4 md:grid-cols-2'>
            <div className='space-y-2'>
              <label className='text-sm text-muted-foreground'>
                Report type
              </label>
              <Select defaultValue='performance'>
                <SelectTrigger className='h-10 w-full'>
                  <SelectValue placeholder='Select type' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='performance'>
                    Performance Summary
                  </SelectItem>
                  <SelectItem value='engagement'>
                    Engagement Analysis
                  </SelectItem>
                  <SelectItem value='growth'>Growth Tracking</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-2'>
              <label className='text-sm text-muted-foreground'>
                Time period
              </label>
              <Select defaultValue='7days'>
                <SelectTrigger className='h-10 w-full'>
                  <SelectValue placeholder='Select period' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='7days'>Last 7 days</SelectItem>
                  <SelectItem value='30days'>Last 30 days</SelectItem>
                  <SelectItem value='90days'>Last 90 days</SelectItem>
                  <SelectItem value='custom'>Custom range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className='h-10'>
              <Download className='mr-2 size-4' />
              Download PDF
            </Button>
            <Button
              variant='outline'
              className='h-10'
            >
              <FileText className='mr-2 size-4' />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Section */}
      <Card className='border-none bg-muted/30 shadow-none'>
        <CardHeader className='pb-2'>
          <div className='flex items-center gap-2'>
            <Sparkles className='size-4 text-muted-foreground' />
            <CardTitle className='text-base font-semibold'>
              Summary
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className='space-y-6'>
          <div className='rounded-xl border bg-background p-5'>
            {isSummaryLoading ? (
              <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                <Loader className='size-4 animate-spin' />
                Generating summary…
              </div>
            ) : (
              <>
                <p className='text-sm leading-relaxed text-muted-foreground'>
                  {summaryData?.data.topRecommendation ?? 'AI summary is not available yet.'}
                </p>
                <p className='mt-2 text-sm leading-relaxed text-muted-foreground'>
                  {summaryData?.data.engagementTrend ?? 'Connect more account data to improve this summary.'}
                </p>
              </>
            )}
          </div>

          <div className='grid gap-4 sm:grid-cols-3'>
            <div className='space-y-1 rounded-xl border bg-background p-4'>
              <p className='text-sm text-muted-foreground'>
                Top platform
              </p>
              <p className='font-semibold'>Instagram</p>
              <p className='text-xs text-emerald-700 dark:text-emerald-400'>+18% vs last period</p>
            </div>
            <div className='space-y-1 rounded-xl border bg-background p-4'>
              <p className='text-sm text-muted-foreground'>
                Best day
              </p>
              <p className='font-semibold'>Friday</p>
              <p className='text-xs text-emerald-700 dark:text-emerald-400'>
                +23% engagement vs average
              </p>
            </div>
            <div className='space-y-1 rounded-xl border bg-background p-4'>
              <p className='text-sm text-muted-foreground'>
                Peak time
              </p>
              <p className='font-semibold'>8:00 PM</p>
              <p className='text-xs text-muted-foreground'>
                Most active audience hour
              </p>
            </div>
          </div>

          <Button className='h-10 w-full'>
            Generate detailed analysis
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
