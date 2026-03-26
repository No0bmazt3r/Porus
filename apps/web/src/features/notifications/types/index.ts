export type NotificationType =
  | 'POST_PUBLISHED'
  | 'POST_FAILED'
  | 'GENERATION_DONE'
  | 'CREDITS_LOW'
  | 'SYSTEM'

export interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  body: string
  isRead: boolean
  meta?: Record<string, unknown> | null
  createdAt: string
}

export type NotificationFilter = 'all' | 'unread'
