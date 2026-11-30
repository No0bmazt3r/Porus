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
  { icon: React.ElementType; iconColor: string }
> = {
  POST_PUBLISHED: {
    icon: CheckCircle2,
    iconColor: 'text-muted-foreground',
  },
  POST_FAILED: {
    icon: XCircle,
    iconColor: 'text-destructive',
  },
  GENERATION_DONE: {
    icon: Sparkles,
    iconColor: 'text-muted-foreground',
  },
  CREDITS_LOW: {
    icon: AlertTriangle,
    iconColor: 'text-amber-700 dark:text-amber-400',
  },
  SYSTEM: {
    icon: Bell,
    iconColor: 'text-muted-foreground',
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
          <h2 className='text-base font-semibold'>All Notifications</h2>
          <p className='text-xs font-medium text-muted-foreground'>
            {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
            {unreadCount > 0 && ` · ${unreadCount} unread`}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant='ghost'
            size='sm'
            className='text-xs font-semibold text-muted-foreground hover:bg-transparent hover:text-foreground'
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
          >
            Mark all as read
          </Button>
        )}
      </div>

      <div className='space-y-3'>
        {notifications.map((notif) => {
          const { icon: Icon, iconColor } =
            TYPE_CONFIG[notif.type] ?? TYPE_CONFIG.SYSTEM

          return (
            <div
              key={notif.id}
              className={cn(
                'group relative flex items-center justify-between gap-4 rounded-xl border p-4 transition-colors hover:border-foreground/20',
                notif.isRead && 'opacity-70'
              )}
            >
              <div className='flex items-center gap-4'>
                <div
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted',
                    iconColor
                  )}
                >
                  <Icon className='size-4' />
                </div>
                <div className='min-w-0 space-y-1'>
                  <div className='flex items-center gap-2'>
                    <h4 className='text-sm leading-none font-semibold'>
                      {notif.title}
                    </h4>
                    {!notif.isRead && (
                      <span className='size-2 rounded-full bg-primary shrink-0' />
                    )}
                  </div>
                  <p className='text-sm leading-relaxed text-muted-foreground'>
                    {notif.body}
                  </p>
                  <p className='text-xs text-muted-foreground tabular-nums'>
                    {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className='flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100'>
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
