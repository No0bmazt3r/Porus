import { formatDistanceToNow } from 'date-fns'
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  AlertTriangle,
  Bell,
  Trash2,
  Check,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Notification } from '../types'

const TYPE_META: Record<
  Notification['type'],
  { icon: React.ElementType; color: string }
> = {
  POST_PUBLISHED: { icon: CheckCircle2, color: 'text-green-500' },
  POST_FAILED: { icon: XCircle, color: 'text-red-500' },
  GENERATION_DONE: { icon: Sparkles, color: 'text-violet-500' },
  CREDITS_LOW: { icon: AlertTriangle, color: 'text-amber-500' },
  SYSTEM: { icon: Bell, color: 'text-blue-500' },
}

interface NotificationItemProps {
  notification: Notification
  onMarkRead: (id: string) => void
  onDelete: (id: string) => void
}

export function NotificationItem({ notification, onMarkRead, onDelete }: NotificationItemProps) {
  const { icon: Icon, color } = TYPE_META[notification.type] ?? TYPE_META.SYSTEM

  return (
    <div
      className={[
        'group flex items-start gap-3 rounded-xl p-3 transition-colors',
        notification.isRead ? 'bg-transparent' : 'bg-muted/50',
      ].join(' ')}
    >
      <div
        className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-background ring-1 ring-border ${color}`}
      >
        <Icon className='size-4' />
      </div>

      <div className='flex-1 min-w-0'>
        <div className='flex items-center justify-between gap-2'>
          <p className={`text-sm font-medium truncate ${notification.isRead ? 'text-muted-foreground' : ''}`}>
            {notification.title}
          </p>
          {!notification.isRead && (
            <span className='size-2 shrink-0 rounded-full bg-violet-500' />
          )}
        </div>
        <p className='mt-0.5 text-xs text-muted-foreground line-clamp-2'>{notification.body}</p>
        <p className='mt-1 text-[10px] text-muted-foreground/60'>
          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
        </p>
      </div>

      {/* Actions — visible on hover */}
      <div className='flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100'>
        {!notification.isRead && (
          <Button
            size='icon'
            variant='ghost'
            className='size-7'
            onClick={() => onMarkRead(notification.id)}
            title='Mark as read'
          >
            <Check className='size-3.5' />
          </Button>
        )}
        <Button
          size='icon'
          variant='ghost'
          className='size-7 text-destructive/60 hover:text-destructive'
          onClick={() => onDelete(notification.id)}
          title='Delete'
        >
          <Trash2 className='size-3.5' />
        </Button>
      </div>
    </div>
  )
}
