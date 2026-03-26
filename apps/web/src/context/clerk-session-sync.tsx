import { useCallback, useEffect, useRef } from 'react'
import { useAuth, useUser } from '@clerk/clerk-react'
import { useAuthStore } from '@/stores/auth-store'

function decodeJwtExpMs(token: string): number {
  try {
    const payloadBase64 = token.split('.')[1]
    if (!payloadBase64) return Date.now() + 60 * 60 * 1000

    const payloadJson = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'))
    const payload = JSON.parse(payloadJson) as { exp?: number }

    if (typeof payload.exp === 'number') {
      return payload.exp * 1000
    }
  } catch {
    // Use fallback when token parsing fails.
  }

  return Date.now() + 60 * 60 * 1000
}

export function ClerkSessionSync() {
  const { isLoaded: isAuthLoaded, isSignedIn, getToken } = useAuth()
  const { isLoaded: isUserLoaded, user } = useUser()
  const lastTokenRef = useRef<string | null>(null)
  const lastUserIdRef = useRef<string | null>(null)

  const syncSession = useCallback(async () => {
    if (!isAuthLoaded || !isUserLoaded) return

    const { auth } = useAuthStore.getState()

    if (!isSignedIn || !user) {
      if (auth.accessToken || auth.user) {
        auth.reset()
        lastTokenRef.current = null
        lastUserIdRef.current = null
      }
      return
    }

    try {
      const token = await getToken()
      
      // If no token, reset session
      if (!token) {
        if (auth.accessToken || auth.user) {
          auth.reset()
          lastTokenRef.current = null
          lastUserIdRef.current = null
        }
        return
      }

      // Only update if token or user changed to prevent infinite re-renders
      if (token === lastTokenRef.current && user.id === lastUserIdRef.current) {
        return
      }

      const roleFromMetadata = user.publicMetadata?.role
      const roles = Array.isArray(roleFromMetadata)
        ? roleFromMetadata.map(String)
        : typeof roleFromMetadata === 'string'
          ? [roleFromMetadata]
          : ['user']

      const isOnboarded = !!user.publicMetadata?.isOnboarded

      const mappedUser = {
        userId: user.id,
        email: user.primaryEmailAddress?.emailAddress ?? '',
        role: roles,
        isOnboarded,
        exp: decodeJwtExpMs(token),
      }

      auth.setSession({
        user: mappedUser,
        accessToken: token,
      })

      lastTokenRef.current = token
      lastUserIdRef.current = user.id
    } catch {
      // Error syncing Clerk session
    }
  }, [getToken, isAuthLoaded, isSignedIn, isUserLoaded, user])

  // Sync on mount or when dependencies change
  useEffect(() => {
    void syncSession()
  }, [syncSession])

  // Periodic sync to refresh token (every 5 minutes)
  useEffect(() => {
    if (!isSignedIn) return

    const interval = setInterval(() => {
      void syncSession()
    }, 5 * 60 * 1000)

    return () => clearInterval(interval)
  }, [isSignedIn, syncSession])

  // Refresh on window focus to catch expiration after sleeping/tab inactive
  useEffect(() => {
    if (!isSignedIn) return

    const handleFocus = () => {
      void syncSession()
    }

    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [isSignedIn, syncSession])

  return null
}
