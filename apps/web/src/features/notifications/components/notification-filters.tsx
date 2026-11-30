import { Button } from '@/components/ui/button'
import type { NotificationFilter } from '../types'

interface NotificationFiltersProps {
  active: NotificationFilter
  onChange: (f: NotificationFilter) => void
  unreadCount: number
}

export function NotificationFilters({ active, onChange, unreadCount }: NotificationFiltersProps) {
  return (
    <div className='flex items-center gap-2'>
      <Button
        size='sm'
        variant={active === 'all' ? 'secondary' : 'ghost'}
        onClick={() => onChange('all')}
      >
        All
      </Button>
      <Button
        size='sm'
        variant={active === 'unread' ? 'secondary' : 'ghost'}
        onClick={() => onChange('unread')}
        className='gap-1.5'
      >
        Unread
        {unreadCount > 0 && (
          <span className='flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground tabular-nums'>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Button>
    </div>
  )
}
