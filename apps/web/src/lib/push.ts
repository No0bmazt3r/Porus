import { getApiBaseUrl } from './api-base-url'

type UserPlan = 'free' | 'pro' | 'enterprise'

export type PushPermissionState = 'granted' | 'denied' | 'default' | 'unsupported'
export type RemotePushResult = {
  ok: boolean
  status: number
  message?: string
  requestId?: string
}

function getServiceWorkerSupport() {
  return 'serviceWorker' in navigator && 'PushManager' in window
}

export function getPushPermissionState(): PushPermissionState {
  if (!getServiceWorkerSupport()) {
    return 'unsupported'
  }

  return Notification.permission
}

export async function ensurePushServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!getServiceWorkerSupport()) {
    return null
  }

  return navigator.serviceWorker.register('/sw.js')
}

function base64UrlToUint8Array(base64UrlString: string): Uint8Array {
  const padding = '='.repeat((4 - (base64UrlString.length % 4)) % 4)
  const base64 = (base64UrlString + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)

  for (let index = 0; index < rawData.length; index += 1) {
    outputArray[index] = rawData.charCodeAt(index)
  }

  return outputArray
}

export async function registerPushSubscription(
  userId: string,
  plan: UserPlan
): Promise<PushSubscription | null> {
  if (!getServiceWorkerSupport()) {
    return null
  }

  const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY
  if (!vapidPublicKey) {
    return null
  }

  const permission =
    Notification.permission === 'granted'
      ? 'granted'
      : await Notification.requestPermission()

  if (permission !== 'granted') {
    return null
  }

  try {
    const registration = await ensurePushServiceWorker()
    if (!registration) {
      return null
    }

    let subscription = await registration.pushManager.getSubscription()

    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64UrlToUint8Array(vapidPublicKey) as BufferSource,
      })
    }

    const response = await fetch(`${getApiBaseUrl()}/v1/user/push-subscription`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId,
        'x-user-plan': plan,
      },
      body: JSON.stringify({
        subscription: subscription.toJSON(),
      }),
    })

    if (!response.ok) {
      throw new Error(`Failed to save push subscription: ${response.status}`)
    }

    return subscription
  } catch {
    return null
  }
}

export async function sendLocalTestNotification(): Promise<boolean> {
  const registration = await ensurePushServiceWorker()
  if (!registration || Notification.permission !== 'granted') {
    return false
  }

  await registration.showNotification('Notifications are enabled', {
    body: 'You will receive reminders when your music-required post is due.',
    icon: '/images/favicon_light.svg',
    data: {
      source: 'settings-sample',
      sample: true,
    },
  })

  return true
}

export async function sendRemoteTestPush(
  userId: string,
  plan: UserPlan
): Promise<RemotePushResult> {
  const response = await fetch(`${getApiBaseUrl()}/v1/user/push-subscription/test-remote`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': userId,
      'x-user-plan': plan,
    },
    body: JSON.stringify({
      title: 'Music reminder test',
      body: 'Remote test push request sent through Cloudflare worker.',
    }),
  })

  let message: string | undefined
  let requestId: string | undefined

  const raw = await response.text().catch(() => '')
  if (raw) {
    try {
      const payload = JSON.parse(raw) as {
        message?: string
        error?: string
        requestId?: string
      }

      message = payload.message ?? payload.error
      requestId = payload.requestId
    } catch {
      message = raw
    }
  }

  return {
    ok: response.ok,
    status: response.status,
    message,
    requestId,
  }
}