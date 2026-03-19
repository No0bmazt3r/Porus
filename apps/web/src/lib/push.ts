import { getApiBaseUrl } from './api-base-url'

type UserPlan = 'free' | 'pro' | 'enterprise'

export type PushPermissionState = 'granted' | 'denied' | 'default' | 'unsupported'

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

  await registration.showNotification('Push test successful', {
    body: 'Your browser can display reminders. Music post notifications should work.',
    icon: '/images/favicon_light.svg',
    data: {
      source: 'settings-test',
      test: true,
    },
  })

  return true
}