import { useCallback } from 'react'
import { useClerk, useAuth } from '@clerk/clerk-react'
import { useNavigate, useLocation } from '@tanstack/react-router'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { useIdle } from '@/hooks/use-idle'

/**
 * IdleTimer Component
 * 
 * Orchestrates the idle detection logic and the warning UI.
 * Separates concerns by using the useIdle hook for timer logic.
 */
export function IdleTimer() {
  const { isSignedIn } = useAuth()
  const { signOut } = useClerk()
  const navigate = useNavigate()
  const location = useLocation()

  const handleSignOut = useCallback(async () => {
    await signOut()
    const currentPath = location.href
    navigate({
      to: '/sign-in',
      search: { redirect: currentPath },
      replace: true,
    })
  }, [signOut, location.href, navigate])

  const { isIdle, countdown, stayActive } = useIdle({
    enabled: isSignedIn ?? false,
    onTimeout: handleSignOut,
    // 15 minutes idle threshold
    idleTimeoutMs: 15 * 60 * 1000,
    // 1 minute countdown duration
    warningDurationMs: 60 * 1000,
  })

  // Don't render if user is not signed in
  if (!isSignedIn) return null

  return (
    <ConfirmDialog
      open={isIdle}
      onOpenChange={(open) => {
        // If the user manually closes the dialog (e.g., clicking backdrop), 
        // we treat it as "Stay Logged In"
        if (!open) stayActive()
      }}
      title='Session Timeout'
      desc={`You have been inactive for a while. You will be logged out in ${countdown} seconds for security reasons.`}
      confirmText='Stay Logged In'
      cancelBtnText='Log Out'
      handleConfirm={stayActive}
      handleCancel={handleSignOut}
      className='sm:max-w-sm'
    />
  )
}
