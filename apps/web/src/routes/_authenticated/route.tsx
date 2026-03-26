/**
 * ============================================================================
 * AUTHENTICATED LAYOUT ROUTE
 * ============================================================================
 *
 * Guard strategy:
 *   - beforeLoad: fast-path redirect only when we have a token that is
 *     definitively expired. If the store is empty (first OAuth login, Clerk
 *     still initialising), we skip and let AuthGuard handle it via hooks.
 *
 *   - AuthGuard component: uses Clerk's useAuth/useUser hooks, which are the
 *     authoritative source of truth. Once Clerk finishes loading it either
 *     renders the layout or navigates away — no reload required.
 *
 * ============================================================================
 */
import { useEffect } from 'react'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuth, useUser } from '@clerk/clerk-react'
import { useNavigate, useLocation } from '@tanstack/react-router'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'
import { isAuthSessionValid, useAuthStore } from '@/stores/auth-store'

function AuthGuard() {
  const { isLoaded, isSignedIn } = useAuth()
  const { user } = useUser()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!isLoaded) return

    if (!isSignedIn) {
      navigate({ to: '/sign-in', search: { redirect: location.href }, replace: true })
      return
    }

    // Read isOnboarded from Clerk publicMetadata — the authoritative source.
    // The store may still be empty on the first render after OAuth redirect.
    const isOnboarded = !!user?.publicMetadata?.isOnboarded
    if (!isOnboarded && location.pathname !== '/onboarding') {
      navigate({ to: '/onboarding', replace: true })
    }
  }, [isLoaded, isSignedIn, user, navigate, location.href, location.pathname])

  // Clerk is still initialising — render nothing to avoid a flash
  if (!isLoaded || !isSignedIn) return null

  return <AuthenticatedLayout />
}

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: ({ location }) => {
    const { auth } = useAuthStore.getState()

    // Fast-path: if we already have a stored token that is expired, redirect
    // immediately without waiting for React to mount.
    // If the store is empty (no token), skip — Clerk may still be loading.
    if (auth.accessToken && !isAuthSessionValid()) {
      throw redirect({
        to: '/sign-in',
        search: { redirect: location.href },
      })
    }
  },
  component: AuthGuard,
})
