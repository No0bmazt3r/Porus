import { useEffect } from 'react'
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

  useEffect(() => {
    if (!isAuthLoaded || !isUserLoaded) {
      return
    }

    const { auth } = useAuthStore.getState()

    if (!isSignedIn || !user) {
      auth.reset()
      return
    }

    void (async () => {
      const token = await getToken()
      if (!token) {
        auth.reset()
        return
      }

      const roleFromMetadata = user.publicMetadata?.role
      const roles = Array.isArray(roleFromMetadata)
        ? roleFromMetadata.map(String)
        : typeof roleFromMetadata === 'string'
          ? [roleFromMetadata]
          : ['user']

      const mappedUser = {
        userId: user.id,
        email: user.primaryEmailAddress?.emailAddress ?? '',
        role: roles,
        exp: decodeJwtExpMs(token),
      }

      auth.setSession({
        user: mappedUser,
        accessToken: token,
      })
    })()
  }, [getToken, isAuthLoaded, isSignedIn, isUserLoaded, user])

  return null
}
