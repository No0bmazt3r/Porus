import { env } from '../../shared/env.js'
import type {
  INotificationService,
  NotificationDeliveryResult,
  NotificationPayload,
} from '../../interfaces/notification.interfaces.js'

/**
 * Cloudflare Worker adapter for sending push notifications.
 * Uses exponential backoff and webhook delivery to a Cloudflare Worker endpoint.
 * Failures are handled by the application-level retry service.
 */
export class CloudflareWorkerNotificationAdapter implements INotificationService {
  constructor(
    private readonly workerUrl: string,
    private readonly authToken?: string
  ) {
    if (!workerUrl) {
      throw new Error('Cloudflare Worker URL is required for notifications')
    }
  }

  async sendMusicPostReminder(payload: NotificationPayload): Promise<NotificationDeliveryResult> {
    const attempt = 0
    const maxAttempts = env.NOTIFICATION_ADAPTER_MAX_ATTEMPTS
    const baseDelayMs = env.NOTIFICATION_ADAPTER_BASE_DELAY_MS

    await this.sendWithBackoff(payload, attempt, maxAttempts, baseDelayMs)
    return { status: 'DELIVERED' }
  }

  private async sendWithBackoff(
    payload: NotificationPayload,
    attempt: number,
    maxAttempts: number,
    baseDelayMs: number
  ): Promise<void> {
    try {
      await this.post(payload)
      return
    } catch (error) {
      if (attempt >= maxAttempts - 1) {
        throw error
      }

      // Exponential backoff: 1s, 2s, 4s
      const delayMs = baseDelayMs * Math.pow(2, attempt)
      await new Promise(resolve => setTimeout(resolve, delayMs))

      return this.sendWithBackoff(payload, attempt + 1, maxAttempts, baseDelayMs)
    }
  }

  private async post(payload: NotificationPayload): Promise<void> {
    const response = await fetch(this.workerUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.authToken ? { Authorization: `Bearer ${this.authToken}` } : {}),
      },
      body: JSON.stringify({
        type: 'music_post_reminder',
        title: 'Time to post',
        body: 'Your scheduled post is ready. Open Instagram to add music and publish.',
        data: {
          ...payload,
          subscription: payload.subscription,
        },
      }),
    })

    if (!response.ok) {
      const details = await this.readErrorDetails(response)
      throw new Error(
        `Notification delivery failed: ${response.status}${details ? ` - ${details}` : ''}`
      )
    }

    await this.validateSuccessPayload(response)
  }

  private async validateSuccessPayload(response: Response): Promise<void> {
    const contentType = response.headers.get('content-type') ?? ''
    if (!contentType.toLowerCase().includes('application/json')) {
      return
    }

    const raw = await response.text().catch(() => '')
    if (!raw) {
      return
    }

    try {
      const parsed = JSON.parse(raw) as { success?: unknown; error?: unknown }
      if (parsed.success === false) {
        const workerError = typeof parsed.error === 'string' ? parsed.error : 'Unknown worker error'
        throw new Error(`Notification delivery failed: worker reported failure - ${workerError}`)
      }
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('Notification delivery failed:')) {
        throw error
      }
      // Ignore malformed JSON from successful responses.
    }
  }

  private async readErrorDetails(response: Response): Promise<string> {
    const raw = await response.text().catch(() => '')
    if (!raw) {
      return ''
    }

    const contentType = response.headers.get('content-type') ?? ''
    const looksLikeHtml =
      contentType.toLowerCase().includes('text/html') || raw.trim().startsWith('<!DOCTYPE html')

    if (!looksLikeHtml) {
      return raw.trim().slice(0, 300)
    }

    const titleMatch = raw.match(/<title>(.*?)<\/title>/i)
    const rayMatch = raw.match(/Ray ID:\s*([a-zA-Z0-9]+)/i)
    const codeMatch = raw.match(/cf-error-code">\s*(\d+)\s*</i)

    const title = titleMatch?.[1]?.trim()
    const rayId = rayMatch?.[1]
    const cfCode = codeMatch?.[1]

    const parts = [
      cfCode ? `Cloudflare ${cfCode}` : null,
      title ?? null,
      rayId ? `Ray ID ${rayId}` : null,
    ].filter(Boolean)

    if (parts.length > 0) {
      return parts.join(' | ')
    }

    return 'Cloudflare worker returned an HTML error page'
  }
}

/**
 * No-op adapter for when notifications are not configured.
 * All notifications are silently dropped.
 */
class NoOpNotificationAdapter implements INotificationService {
  async sendMusicPostReminder(payload: NotificationPayload): Promise<NotificationDeliveryResult> {
    const message =
      `Notification not sent (unconfigured) for post ${payload.scheduledPostId}. ` +
      'Set PUSH_NOTIFY_WORKER_URL to enable.'
    console.warn(message)
    return {
      status: 'SKIPPED',
      message,
    }
  }
}

/**
 * Factory for creating a notification adapter with env config.
 * Returns Cloudflare Worker adapter if URL is configured, otherwise returns no-op.
 */
export function createCloudflareNotificationAdapter(): INotificationService {
  if (!env.PUSH_NOTIFY_WORKER_URL) {
    return new NoOpNotificationAdapter()
  }

  return new CloudflareWorkerNotificationAdapter(
    env.PUSH_NOTIFY_WORKER_URL,
    env.PUSH_NOTIFY_AUTH_TOKEN
  )
}
