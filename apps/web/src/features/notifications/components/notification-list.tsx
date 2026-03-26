import { Bell } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import type { Notification } from '../types'
import { NotificationItem } from './notification-item'

interface NotificationListProps {
  notifications: Notification[] | undefined
  isLoading: boolean
  onMarkRead: (id: string) => void
  onDelete: (id: string) => void
}

export function NotificationList({
  notifications,
  isLoading,
  onMarkRead,
  onDelete,
}: NotificationListProps) {
  if (isLoading) {
    return (
      <div className='space-y-2'>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className='flex items-start gap-3 rounded-xl p-3'>
            <Skeleton className='mt-0.5 size-8 rounded-full' />
            <div className='flex-1 space-y-1.5'>
              <Skeleton className='h-4 w-1/2' />
              <Skeleton className='h-3 w-3/4' />
            </div>
          </div>
        ))}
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
    <div className='space-y-1'>
      {notifications.map((n) => (
        <NotificationItem key={n.id} notification={n} onMarkRead={onMarkRead} onDelete={onDelete} />
      ))}
    </div>
  )
}
