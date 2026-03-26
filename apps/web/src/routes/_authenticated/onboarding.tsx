import { useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useUser } from '@clerk/clerk-react'
import { useNavigate } from '@tanstack/react-router'
import { OnboardingPage } from '@/features/onboarding'

/**
 * Guard reads isOnboarded from Clerk publicMetadata — the same source
 * AuthGuard uses — so the two can never conflict.
 */
function OnboardingGuard() {
  const { isLoaded, user } = useUser()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoaded) return
    if (user?.publicMetadata?.isOnboarded) {
      navigate({ to: '/', replace: true })
    }
  }, [isLoaded, user, navigate])

  if (!isLoaded) return null
  if (user?.publicMetadata?.isOnboarded) return null

  return <OnboardingPage />
}

export const Route = createFileRoute('/_authenticated/onboarding')({
  component: OnboardingGuard,
})
