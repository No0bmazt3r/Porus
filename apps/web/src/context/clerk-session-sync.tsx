import { useCallback, useEffect, useRef } from 'react'
import { useAuth, useUser } from '@clerk/clerk-react'
import { useAuthStore } from '@/stores/auth-store'

// Refresh 15 seconds before token expiry so there's always a valid token in flight
const REFRESH_BEFORE_EXPIRY_MS = 15_000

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
  const proactiveRefreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Stable ref so the setTimeout callback can call the latest syncSession
  // without creating a circular useCallback dependency
  const syncSessionRef = useRef<(() => Promise<void>) | null>(null)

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

      // Schedule a proactive refresh just before this token expires.
      // Use syncSessionRef to avoid a self-referencing useCallback dependency.
      if (proactiveRefreshTimerRef.current) {
        clearTimeout(proactiveRefreshTimerRef.current)
      }
      const expMs = decodeJwtExpMs(token)
      const msUntilRefresh = expMs - Date.now() - REFRESH_BEFORE_EXPIRY_MS
      if (msUntilRefresh > 0) {
        proactiveRefreshTimerRef.current = setTimeout(() => {
          lastTokenRef.current = null // force fresh fetch
          void syncSessionRef.current?.()
        }, msUntilRefresh)
      }
    } catch {
      // Error syncing Clerk session
    }
  }, [getToken, isAuthLoaded, isSignedIn, isUserLoaded, user])

  // Keep ref in sync with latest callback (in effect to satisfy lint rules)
  useEffect(() => {
    syncSessionRef.current = syncSession
  }, [syncSession])

  // Sync on mount or when dependencies change
  useEffect(() => {
    void syncSession()
  }, [syncSession])

  // Cleanup proactive refresh timer on unmount
  useEffect(() => {
    return () => {
      if (proactiveRefreshTimerRef.current) {
        clearTimeout(proactiveRefreshTimerRef.current)
      }
    }
  }, [])

  // Fallback periodic sync every 55 seconds in case proactive timer misfires
  useEffect(() => {
    if (!isSignedIn) return

    const interval = setInterval(() => {
      void syncSession()
    }, 55 * 1000)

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
