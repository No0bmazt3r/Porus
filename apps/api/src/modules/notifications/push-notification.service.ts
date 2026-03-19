import { env } from '../../shared/env.js'

type MusicReminderPayload = {
  scheduledPostId: string
  userId: string
  platform: string
  caption: string
  scheduledAtIso: string
}

export class PushNotificationService {
  async sendMusicPostReminder(payload: MusicReminderPayload): Promise<void> {
    if (!env.PUSH_NOTIFY_WEBHOOK_URL) {
      throw new Error('Push notifications are not configured (missing PUSH_NOTIFY_WEBHOOK_URL)')
    }

    const response = await fetch(env.PUSH_NOTIFY_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(env.PUSH_NOTIFY_WEBHOOK_TOKEN
          ? { Authorization: `Bearer ${env.PUSH_NOTIFY_WEBHOOK_TOKEN}` }
          : {}),
      },
      body: JSON.stringify({
        type: 'music_post_reminder',
        title: 'Time to post',
        body: 'Your scheduled post is ready. Open Instagram to add music and publish.',
        data: payload,
      }),
    })

    if (!response.ok) {
      const details = await response.text().catch(() => '')
      throw new Error(
        `Push notification webhook failed with status ${response.status}${details ? `: ${details}` : ''}`
      )
    }
  }
}
