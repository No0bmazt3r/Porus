import { createFileRoute, redirect } from '@tanstack/react-router'
import { OnboardingPage } from '@/features/onboarding'
import { useAuthStore } from '@/stores/auth-store'

export const Route = createFileRoute('/_authenticated/onboarding')({
  beforeLoad: () => {
    const { auth } = useAuthStore.getState()
    const user = auth.user
    
    // If already onboarded, send them to dashboard
    if (user?.isOnboarded) {
      throw redirect({
        to: '/',
      })
    }
  },
  component: OnboardingPage,
})
