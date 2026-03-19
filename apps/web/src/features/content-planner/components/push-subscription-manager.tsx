import { Bell, BellOff, Loader2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { registerPushSubscription } from '@/lib/push'
import { useAuthStore } from '@/stores/auth-store'

export function PushSubscriptionManager() {
  const [isSubscribing, setIsSubscribing] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)
  const user = useAuthStore((state) => state.auth.user)

  useEffect(() => {
    const checkSubscription = async () => {
      if (!('serviceWorker' in navigator)) return

      const registration = await navigator.serviceWorker.getRegistration()
      if (!registration) return

      const subscription = await registration.pushManager.getSubscription()
      setIsSubscribed(!!subscription)
    }

    void checkSubscription()
  }, [])

  const handleSubscribe = async () => {
    if (!user) return

    if (!import.meta.env.VITE_VAPID_PUBLIC_KEY) {
      toast.error('Push notification configuration is missing on the server.')
      return
    }

    if (Notification.permission === 'denied') {
      toast.error('Notifications are blocked by your browser. Please click the lock icon in the address bar and reset permissions to enable music reminders.')
      return
    }

    setIsSubscribing(true)
    try {
      const subscription = await registerPushSubscription(user.accountNo, 'free')
      if (subscription) {
        setIsSubscribed(true)
        toast.success('Notifications enabled! You will now receive reminders for music posts.')
      } else {
        toast.error('Failed to enable notifications. Please check your browser permissions.')
      }
    } catch {
      toast.error('An error occurred while enabling notifications.')
    } finally {
      setIsSubscribing(false)
    }
  }

  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    return null
  }

  return (
    <Button
      variant='outline'
      size='icon'
      onClick={handleSubscribe}
      disabled={isSubscribing || isSubscribed}
      title={isSubscribed ? 'Notifications enabled' : 'Enable notifications for music posts'}
      className={isSubscribed ? 'text-green-500 hover:text-green-600' : ''}
    >
      {isSubscribing ? (
        <Loader2 className='size-4 animate-spin' />
      ) : isSubscribed ? (
        <Bell className='size-4' />
      ) : (
        <BellOff className='size-4' />
      )}
    </Button>
  )
}
