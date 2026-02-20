import {
  Bell,
  CheckCircle2,
  AlertCircle,
  TrendingDown,
  Clock,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

const notifications = [
  {
    id: 1,
    title: 'Instagram account needs reconnecting',
    description:
      'Your Instagram token has expired. Reconnect to continue posting.',
    time: '2 hours ago',
    type: 'alert',
    action: 'Reconnect Now',
    icon: AlertCircle,
    color: 'border-orange-500',
    iconColor: 'text-orange-600 bg-orange-50',
  },
  {
    id: 2,
    title: 'Post successfully scheduled',
    description:
      'Your "Product Launch" post is scheduled for Feb 20 at 8:00 PM.',
    time: '5 hours ago',
    type: 'success',
    action: 'View Post',
    icon: CheckCircle2,
    color: 'border-green-500',
    iconColor: 'text-green-600 bg-green-50',
  },
  {
    id: 3,
    title: 'Engagement dropped 5% this week',
    description:
      'Your engagement rate is lower than usual. Check Analytics for insights.',
    time: '1 day ago',
    type: 'warning',
    action: 'View Analytics',
    icon: TrendingDown,
    color: 'border-red-500',
    iconColor: 'text-red-600 bg-red-50',
  },
  {
    id: 4,
    title: 'Scheduled post going live soon',
    description: 'Your TikTok video will be published in 30 minutes.',
    time: '1 day ago',
    type: 'info',
    action: 'Preview',
    icon: Clock,
    color: 'border-blue-500',
    iconColor: 'text-blue-600 bg-blue-50',
  },
  {
    id: 5,
    title: 'Weekly report generated',
    description: 'Your performance report for this week is ready to download.',
    time: '2 days ago',
    type: 'success',
    action: 'Download',
    icon: CheckCircle2,
    color: 'border-green-500',
    iconColor: 'text-green-600 bg-green-50',
  },
  {
    id: 6,
    title: 'Low AI credits',
    description:
      'You have 50 AI credits remaining. Consider upgrading your plan.',
    time: '3 days ago',
    type: 'alert',
    action: 'Upgrade Plan',
    icon: AlertCircle,
    color: 'border-orange-500',
    iconColor: 'text-orange-600 bg-orange-50',
  },
  {
    id: 7,
    title: 'LinkedIn post published successfully',
    description: 'Your tutorial video has been posted to LinkedIn.',
    time: '4 days ago',
    type: 'success',
    icon: CheckCircle2,
    color: 'border-green-500',
    iconColor: 'text-green-600 bg-green-50',
  },
  {
    id: 8,
    title: 'New AI suggestion available',
    description: 'We have new insights about your content performance.',
    time: '5 days ago',
    type: 'info',
    action: 'View Insights',
    icon: Bell,
    color: 'border-blue-500',
    iconColor: 'text-blue-600 bg-blue-50',
  },
]

export function DashboardNotifications() {
  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h2 className='text-base font-bold text-slate-900'>
            All Notifications
          </h2>
          <p className='text-xs font-medium text-slate-500'>8 notifications</p>
        </div>
        <Button
          variant='ghost'
          size='sm'
          className='text-xs font-bold text-slate-500 hover:bg-transparent hover:text-slate-900'
        >
          Mark all as read
        </Button>
      </div>

      <div className='space-y-3'>
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={cn(
              'relative flex items-center justify-between gap-4 rounded-xl border bg-white p-5 pl-6 transition-all hover:shadow-sm',
              'before:absolute before:top-3 before:bottom-3 before:left-0 before:w-1 before:rounded-r-full before:bg-current',
              notif.type === 'alert' && 'before:text-orange-500',
              notif.type === 'success' && 'before:text-green-500',
              notif.type === 'warning' && 'before:text-red-500',
              notif.type === 'info' && 'before:text-blue-500'
            )}
          >
            <div className='flex items-center gap-4'>
              <div
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-full',
                  notif.iconColor
                )}
              >
                <notif.icon className='size-5' />
              </div>
              <div className='min-w-0 space-y-1'>
                <h4 className='text-[14px] leading-none font-bold text-slate-900'>
                  {notif.title}
                </h4>
                <p className='text-[13px] leading-relaxed text-slate-500'>
                  {notif.description}
                </p>
                <p className='text-[11px] font-medium text-slate-400'>
                  {notif.time}
                </p>
              </div>
            </div>

            {notif.action && (
              <button className='shrink-0 text-[13px] font-bold text-slate-500 transition-colors hover:text-slate-900'>
                {notif.action}
              </button>
            )}
          </div>
        ))}
      </div>

      <div className='flex justify-center pt-4'>
        <Button
          variant='outline'
          className='h-10 rounded-xl border-slate-200 px-6 font-bold text-slate-600'
        >
          Load More Notifications
        </Button>
      </div>
    </div>
  )
}
