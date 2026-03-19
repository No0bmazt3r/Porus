import { useState } from 'react'
import { toast } from 'sonner'
import { Bell, Check, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import {
  getPushPermissionState,
  registerPushSubscription,
  sendLocalTestNotification,
  sendRemoteTestPush,
} from '@/lib/push'
import { Button } from '@/components/ui/button'
import {
  FormDescription,
  FormItem,
  FormLabel,
} from '@/components/ui/form'
import { Badge } from '@/components/ui/badge'

function PermissionBadge({
  status,
}: {
  status: 'idle' | 'granted' | 'denied' | 'unsupported'
}) {
  const ui = {
    granted: {
      label: 'Permission: granted',
      className: 'border-green-300 bg-green-50 text-green-700',
    },
    denied: {
      label: 'Permission: denied',
      className: 'border-amber-300 bg-amber-50 text-amber-700',
    },
    idle: {
      label: 'Permission: not requested',
      className: 'border-slate-300 bg-slate-50 text-slate-700',
    },
    unsupported: {
      label: 'Permission: unsupported',
      className: 'border-zinc-300 bg-zinc-100 text-zinc-700',
    },
  }[status]

  return (
    <Badge variant='outline' className={ui.className}>
      {ui.label}
    </Badge>
  )
}

export function PushNotificationsForm() {
  const { auth } = useAuthStore()
  const showPushTestTools =
    import.meta.env.DEV || import.meta.env.VITE_ENABLE_PUSH_TEST_TOOLS === 'true'
  const [isLoading, setIsLoading] = useState(false)
  const [isTesting, setIsTesting] = useState(false)
  const [isRemoteTesting, setIsRemoteTesting] = useState(false)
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
        const permission = getPushPermissionState()
        setStatus(permission === 'default' ? 'idle' : permission)

        if (permission === 'denied') {
          toast.error('Push notification permission denied')
        } else {
          toast.error('Push permission was not granted')
        }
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
        <div className='flex items-center justify-between gap-2'>
          <FormLabel>Browser Push Notifications</FormLabel>
          <PermissionBadge status={status} />
        </div>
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
          toast.success('Sample notification sent. Check your desktop notifications.')
        } else {
          toast.error('Unable to send sample notification. Re-enable permission and try again.')
        }
      } catch {
        toast.error('Failed to send sample notification.')
      } finally {
        setIsTesting(false)
      }
    }

    const handleSendRemoteTest = async () => {
      if (!auth.user) {
        toast.error('Please sign in first')
        return
      }

      setIsRemoteTesting(true)

      try {
        const result = await sendRemoteTestPush(auth.user.accountNo, 'free')
        if (result.ok) {
          toast.success(result.message ?? 'Remote push sent via Cloudflare worker.')
        } else {
          const diagnostic = [
            result.message,
            `HTTP ${result.status}`,
            result.requestId ? `Request ID ${result.requestId}` : null,
          ].filter(Boolean).join(' | ')

          toast.error(diagnostic || 'Remote push test failed. Check API logs for details.')
        }
      } catch {
        toast.error('Failed to send remote push test.')
      } finally {
        setIsRemoteTesting(false)
      }
    }

    return (
      <FormItem className='space-y-3'>
        <div className='flex items-center justify-between gap-2'>
          <FormLabel>Browser Push Notifications</FormLabel>
          <PermissionBadge status={status} />
        </div>
        <div className='flex items-center gap-2 rounded-md bg-green-50 p-3'>
          <Check className='h-5 w-5 text-green-600' />
          <span className='text-sm text-green-700'>
            Push notifications enabled. You'll receive reminders for music posts.
          </span>
        </div>
        {showPushTestTools ? (
          <>
            <Button
              type='button'
              variant='outline'
              disabled={isTesting}
              onClick={handleSendTest}
              className='gap-2'
            >
              <Bell className='h-4 w-4' />
              {isTesting ? 'Sending sample notification...' : 'Send Sample Notification'}
            </Button>
            <Button
              type='button'
              variant='outline'
              disabled={isRemoteTesting}
              onClick={handleSendRemoteTest}
              className='gap-2'
            >
              <Bell className='h-4 w-4' />
              {isRemoteTesting ? 'Running delivery check...' : 'Run Delivery Check (Cloudflare Worker)'}
            </Button>
          </>
        ) : null}
      </FormItem>
    )
  }

  if (status === 'denied') {
    return (
      <FormItem className='space-y-3'>
        <div className='flex items-center justify-between gap-2'>
          <FormLabel>Browser Push Notifications</FormLabel>
          <PermissionBadge status={status} />
        </div>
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
      <div className='flex items-center justify-between gap-2'>
        <FormLabel>Browser Push Notifications</FormLabel>
        <PermissionBadge status={status} />
      </div>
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
