import { useState } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import { Button } from '@/components/ui/button'
import {
  useNotifications,
  useMarkReadMutation,
  useMarkAllReadMutation,
  useDeleteNotificationMutation,
} from './hooks/use-notifications'
import { NotificationFilters } from './components/notification-filters'
import { NotificationList } from './components/notification-list'
import type { NotificationFilter } from './types'

export function NotificationsPage() {
  const [filter, setFilter] = useState<NotificationFilter>('all')
  const { data: notifications, isLoading } = useNotifications(filter)
  const markRead = useMarkReadMutation()
  const markAllRead = useMarkAllReadMutation()
  const deleteNotification = useDeleteNotificationMutation()

  const unreadCount = (notifications ?? []).filter((n) => !n.isRead).length

  return (
    <>
      <Header>
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>
      <Main>
        <div className='mb-6 flex items-start justify-between gap-4'>
          <div>
            <h1 className='text-2xl font-semibold'>Notifications</h1>
            <p className='text-sm text-muted-foreground'>Stay on top of what's happening.</p>
          </div>
          {unreadCount > 0 && (
            <Button
              size='sm'
              variant='outline'
              onClick={() => markAllRead.mutate()}
              disabled={markAllRead.isPending}
            >
              Mark all as read
            </Button>
          )}
        </div>

        <div className='mb-4'>
          <NotificationFilters
            active={filter}
            onChange={setFilter}
            unreadCount={unreadCount}
          />
        </div>

        <NotificationList
          notifications={notifications}
          isLoading={isLoading}
          onMarkRead={(id) => markRead.mutate(id)}
          onDelete={(id) => deleteNotification.mutate(id)}
        />
      </Main>
    </>
  )
}
