import {
  Bell,
  CheckCircle2,
  XCircle,
  Sparkles,
  AlertTriangle,
  Trash2,
  Check,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  useNotifications,
  useMarkReadMutation,
  useMarkAllReadMutation,
  useDeleteNotificationMutation,
} from '@/features/notifications/hooks/use-notifications'
import type { Notification } from '@/features/notifications/types'
import { formatDistanceToNow } from 'date-fns'

const TYPE_CONFIG: Record<
  Notification['type'],
  { icon: React.ElementType; iconColor: string; borderColor: string }
> = {
  POST_PUBLISHED: {
    icon: CheckCircle2,
    iconColor: 'text-green-600 bg-green-50 dark:bg-green-950 dark:text-green-400',
    borderColor: 'before:text-green-500',
  },
  POST_FAILED: {
    icon: XCircle,
    iconColor: 'text-red-600 bg-red-50 dark:bg-red-950 dark:text-red-400',
    borderColor: 'before:text-red-500',
  },
  GENERATION_DONE: {
    icon: Sparkles,
    iconColor: 'text-violet-600 bg-violet-50 dark:bg-violet-950 dark:text-violet-400',
    borderColor: 'before:text-violet-500',
  },
  CREDITS_LOW: {
    icon: AlertTriangle,
    iconColor: 'text-orange-600 bg-orange-50 dark:bg-orange-950 dark:text-orange-400',
    borderColor: 'before:text-orange-500',
  },
  SYSTEM: {
    icon: Bell,
    iconColor: 'text-blue-600 bg-blue-50 dark:bg-blue-950 dark:text-blue-400',
    borderColor: 'before:text-blue-500',
  },
}

function NotificationSkeleton() {
  return (
    <div className='flex items-center gap-4 rounded-xl border p-5'>
      <Skeleton className='size-10 rounded-full' />
      <div className='flex-1 space-y-2'>
        <Skeleton className='h-4 w-1/3' />
        <Skeleton className='h-3 w-2/3' />
      </div>
    </div>
  )
}

export function DashboardNotifications() {
  const { data: notifications, isLoading } = useNotifications('all')
  const markRead = useMarkReadMutation()
  const markAllRead = useMarkAllReadMutation()
  const deleteNotification = useDeleteNotificationMutation()

  const unreadCount = (notifications ?? []).filter((n) => !n.isRead).length

  if (isLoading) {
    return (
      <div className='space-y-6'>
        <div className='flex items-center justify-between'>
          <Skeleton className='h-5 w-40' />
          <Skeleton className='h-8 w-28' />
        </div>
        <div className='space-y-3'>
          {Array.from({ length: 4 }).map((_, i) => (
            <NotificationSkeleton key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (!notifications || notifications.length === 0) {
    return (
      <div className='flex h-64 flex-col items-center justify-center rounded-xl border-2 border-dashed text-center'>
        <Bell className='mb-3 size-10 text-muted-foreground/40' />
        <p className='text-sm font-medium text-muted-foreground'>No notifications yet</p>
        <p className='mt-1 text-xs text-muted-foreground/60'>
          Activity from your posts and account will show up here.
        </p>
      </div>
    )
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h2 className='text-base font-bold'>All Notifications</h2>
          <p className='text-xs font-medium text-muted-foreground'>
            {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
            {unreadCount > 0 && ` · ${unreadCount} unread`}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant='ghost'
            size='sm'
            className='text-xs font-bold text-muted-foreground hover:bg-transparent hover:text-foreground'
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
          >
            Mark all as read
          </Button>
        )}
      </div>

      <div className='space-y-3'>
        {notifications.map((notif) => {
          const { icon: Icon, iconColor, borderColor } =
            TYPE_CONFIG[notif.type] ?? TYPE_CONFIG.SYSTEM

          return (
            <div
              key={notif.id}
              className={cn(
                'group relative flex items-center justify-between gap-4 rounded-xl border p-5 pl-6 transition-all hover:shadow-sm',
                'before:absolute before:top-3 before:bottom-3 before:left-0 before:w-1 before:rounded-r-full before:bg-current',
                borderColor,
                notif.isRead && 'opacity-70'
              )}
            >
              <div className='flex items-center gap-4'>
                <div
                  className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-full',
                    iconColor
                  )}
                >
                  <Icon className='size-5' />
                </div>
                <div className='min-w-0 space-y-1'>
                  <div className='flex items-center gap-2'>
                    <h4 className='text-[14px] leading-none font-bold'>
                      {notif.title}
                    </h4>
                    {!notif.isRead && (
                      <span className='size-2 rounded-full bg-violet-500 shrink-0' />
                    )}
                  </div>
                  <p className='text-[13px] leading-relaxed text-muted-foreground'>
                    {notif.body}
                  </p>
                  <p className='text-[11px] font-medium text-muted-foreground/60'>
                    {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className='flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100'>
                {!notif.isRead && (
                  <Button
                    size='icon'
                    variant='ghost'
                    className='size-8'
                    title='Mark as read'
                    onClick={() => markRead.mutate(notif.id)}
                  >
                    <Check className='size-3.5' />
                  </Button>
                )}
                <Button
                  size='icon'
                  variant='ghost'
                  className='size-8 text-destructive/60 hover:text-destructive'
                  title='Delete'
                  onClick={() => deleteNotification.mutate(notif.id)}
                >
                  <Trash2 className='size-3.5' />
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
