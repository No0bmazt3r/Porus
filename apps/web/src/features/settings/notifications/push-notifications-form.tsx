import { useState } from 'react'
import { toast } from 'sonner'
import { Bell, Check, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import {
  getPushPermissionState,
  registerPushSubscription,
  sendLocalTestNotification,
} from '@/lib/push'
import { Button } from '@/components/ui/button'
import {
  FormDescription,
  FormItem,
  FormLabel,
} from '@/components/ui/form'

export function PushNotificationsForm() {
  const { auth } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)
  const [isTesting, setIsTesting] = useState(false)
  const [status, setStatus] = useState<'idle' | 'granted' | 'denied' | 'unsupported'>(() => {
    const permission = getPushPermissionState()
    return permission === 'default' ? 'idle' : permission
  })

  const handleEnablePushNotifications = async () => {
    if (!auth.user) {
      toast.error('Please sign in first')
      return
    }

    if (getPushPermissionState() === 'denied') {
      setStatus('denied')
      toast.error('Notifications are blocked in browser settings for this site.')
      return
    }

    setIsLoading(true)
    try {
      const subscription = await registerPushSubscription(auth.user.accountNo, 'free')
      if (subscription) {
        setStatus('granted')
        toast.success('Push notifications enabled! You will receive reminders for music posts.')
      } else {
        setStatus('denied')
        toast.error('Push notification permission denied')
      }
    } catch (error) {
      console.error('Error enabling push notifications:', error)
      toast.error('Failed to enable push notifications')
    } finally {
      setIsLoading(false)
    }
  }

  if (status === 'unsupported') {
    return (
      <FormItem className='space-y-3'>
        <FormLabel>Browser Push Notifications</FormLabel>
        <FormDescription className='flex items-center gap-2 text-amber-600'>
          <AlertCircle className='h-4 w-4' />
          <span>Push notifications are not supported in this browser</span>
        </FormDescription>
      </FormItem>
    )
  }

  if (status === 'granted') {
    const handleSendTest = async () => {
      setIsTesting(true)

      try {
        const delivered = await sendLocalTestNotification()
        if (delivered) {
          toast.success('Test notification sent. Check your desktop notifications.')
        } else {
          toast.error('Unable to send test notification. Re-enable permission and try again.')
        }
      } catch {
        toast.error('Failed to send test notification.')
      } finally {
        setIsTesting(false)
      }
    }

    return (
      <FormItem className='space-y-3'>
        <FormLabel>Browser Push Notifications</FormLabel>
        <div className='flex items-center gap-2 rounded-md bg-green-50 p-3'>
          <Check className='h-5 w-5 text-green-600' />
          <span className='text-sm text-green-700'>
            Push notifications enabled. You'll receive reminders for music posts.
          </span>
        </div>
        <Button
          type='button'
          variant='outline'
          disabled={isTesting}
          onClick={handleSendTest}
          className='gap-2'
        >
          <Bell className='h-4 w-4' />
          {isTesting ? 'Sending test...' : 'Test Push Now'}
        </Button>
      </FormItem>
    )
  }

  if (status === 'denied') {
    return (
      <FormItem className='space-y-3'>
        <FormLabel>Browser Push Notifications</FormLabel>
        <FormDescription className='flex items-start gap-2 text-amber-600'>
          <AlertCircle className='mt-0.5 h-4 w-4' />
          <span>
            Notifications are blocked for this site. Open your browser site settings,
            allow notifications for localhost:5173, then refresh this page.
          </span>
        </FormDescription>
      </FormItem>
    )
  }

  return (
    <FormItem className='space-y-3'>
      <FormLabel>Browser Push Notifications</FormLabel>
      <FormDescription>
        Get instant reminders when it's time to add music to your scheduled Instagram posts.
      </FormDescription>
      <Button
        type='button'
        variant='outline'
        disabled={isLoading}
        onClick={handleEnablePushNotifications}
        className='gap-2'
      >
        <Bell className='h-4 w-4' />
        {isLoading ? 'Enabling...' : 'Enable Push Notifications'}
      </Button>
    </FormItem>
  )
}
