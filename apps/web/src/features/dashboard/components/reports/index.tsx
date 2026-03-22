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
    queryKey: ['analytics', 'reports-ai-summary', user?.accountNo, plan],
    enabled: !!user?.accountNo,
    queryFn: async () => {
      if (!user?.accountNo || !analyticsDataMode.reportsLive) {
        return {
          data: {
            topRecommendation: 'This month, your engagement increased by 12% compared to last month.',
            bestPostingTime: '8:00 PM',
            engagementTrend: 'Your best post type was product showcase content, with an average engagement rate of 8.3%.',
          },
          confidence: 84,
        }
      }

      return getInsightsSummary(user.accountNo, plan, '7days')
    },
    staleTime: 5 * 60 * 1000,
  })

  return (
    <div className='space-y-6'>
      {/* Top Report Cards */}
      <div className='grid gap-4 md:grid-cols-2'>
        <Card className='shadow-none transition-all hover:shadow-md'>
          <CardContent className='p-6'>
            <div className='flex items-start gap-4'>
              <div className='flex size-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400'>
                <Calendar className='size-6' />
              </div>
              <div className='flex-1 space-y-1'>
                <h3 className='font-bold'>Weekly Report Ready</h3>
                <p className='text-sm text-muted-foreground'>
                  Performance summary for Feb 11-18, 2026
                </p>
                <p className='text-[11px] font-medium text-muted-foreground/60 uppercase'>
                  Generated today
                </p>
              </div>
            </div>
            <div className='mt-6 flex gap-2'>
              <Button variant='outline' className='flex-1 gap-2 font-bold'>
                <FileText className='size-4' />
                View Report
              </Button>
              <Button variant='outline' size='icon' className='size-10'>
                <Download className='size-4' />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className='shadow-none transition-all hover:shadow-md'>
          <CardContent className='p-6'>
            <div className='flex items-start gap-4'>
              <div className='flex size-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'>
                <TrendingUp className='size-6' />
              </div>
              <div className='flex-1 space-y-1'>
                <h3 className='font-bold'>Monthly Growth Summary</h3>
                <p className='text-sm text-muted-foreground'>
                  January 2026 comprehensive report
                </p>
                <p className='text-[11px] font-medium text-muted-foreground/60 uppercase'>
                  Generated Feb 1
                </p>
              </div>
            </div>
            <div className='mt-6 flex gap-2'>
              <Button variant='outline' className='flex-1 gap-2 font-bold'>
                <FileText className='size-4' />
                View Report
              </Button>
              <Button variant='outline' size='icon' className='size-10'>
                <Download className='size-4' />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Generate New Report Section */}
      <Card className='border-slate-200 shadow-none'>
        <CardHeader className='pb-4'>
          <CardTitle className='text-[15px] font-bold text-slate-900'>
            Generate New Report
          </CardTitle>
        </CardHeader>
        <CardContent className='pt-0'>
          <div className='grid grid-cols-1 gap-x-12 gap-y-4 md:grid-cols-2'>
            <div className='space-y-2'>
              <label className='text-[10px] font-bold tracking-widest text-slate-400 uppercase'>
                Report Type
              </label>
              <Select defaultValue='performance'>
                <SelectTrigger className='h-10 rounded-xl border-slate-200 bg-white font-medium text-slate-900'>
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
              <label className='text-[10px] font-bold tracking-widest text-slate-400 uppercase'>
                Time Period
              </label>
              <Select defaultValue='7days'>
                <SelectTrigger className='h-10 rounded-xl border-slate-200 bg-white font-medium text-slate-900'>
                  <SelectValue placeholder='Select period' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='7days'>Last 7 days</SelectItem>
                  <SelectItem value='30days'>Last 30 days</SelectItem>
                  <SelectItem value='90days'>Last 90 days</SelectItem>
                  <SelectItem value='custom'>Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className='h-11 rounded-xl bg-[#8b5cf6] font-bold text-white shadow-sm transition-colors hover:bg-[#7c3aed]'>
              <Download className='mr-2 size-4' />
              Download PDF
            </Button>
            <Button
              variant='outline'
              className='h-11 rounded-xl border-slate-200 font-bold text-slate-900 transition-colors hover:bg-slate-50'
            >
              <FileText className='mr-2 size-4' />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* AI-Generated Summary Section */}
      <Card className='border-none bg-muted/30 shadow-none'>
        <CardHeader className='pb-2'>
          <div className='flex items-center gap-2 text-violet-600 dark:text-violet-400'>
            <Sparkles className='size-5 fill-current opacity-20' />
            <CardTitle className='text-base font-bold'>
              AI-Generated Summary
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className='space-y-6'>
          <div className='rounded-xl border border-violet-500/10 bg-background/50 p-6'>
            {isSummaryLoading ? (
              <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                <Loader className='size-4 animate-spin' />
                Generating AI summary...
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
            <div className='space-y-1 rounded-xl border bg-background/50 p-4'>
              <p className='text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                Top Platform
              </p>
              <p className='font-bold'>Instagram</p>
              <p className='text-xs font-bold text-green-600'>+18% growth</p>
            </div>
            <div className='space-y-1 rounded-xl border bg-background/50 p-4'>
              <p className='text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                Best Day
              </p>
              <p className='font-bold'>Friday</p>
              <p className='text-xs font-bold text-green-600'>
                23% higher engagement
              </p>
            </div>
            <div className='space-y-1 rounded-xl border bg-background/50 p-4'>
              <p className='text-[10px] font-bold tracking-wider text-muted-foreground uppercase'>
                Peak Time
              </p>
              <p className='font-bold'>8:00 PM</p>
              <p className='text-xs font-bold text-violet-600 dark:text-violet-400'>
                Optimal posting time
              </p>
            </div>
          </div>

          <Button className='h-11 w-full bg-violet-600 font-bold hover:bg-violet-700'>
            Generate Detailed AI Analysis
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
