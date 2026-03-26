import { create } from 'zustand'
import { getCookie, setCookie, removeCookie } from '@/lib/cookies'

const ACCESS_TOKEN_COOKIE = 'porus-access-token'
const USER_DATA_COOKIE = 'porus-user-data'

interface AuthUser {
  userId: string
  email: string
  role: string[]
  isOnboarded: boolean
  exp: number
}

interface AuthState {
  auth: {
    user: AuthUser | null
    accessToken: string
    setSession: (session: { user: AuthUser; accessToken: string }) => void
    reset: () => void
  }
}

function parseCookieValue<T>(value: string | null | undefined, fallback: T): T {
  if (!value) {
    return fallback
  }

  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export function isAuthSessionValid() {
  const { auth } = useAuthStore.getState()
  const user = auth.user

  if (!user || !auth.accessToken) {
    return false
  }

  if (typeof user.exp !== 'number') {
    return false
  }

  // If exp is in seconds (10 digits), convert to milliseconds
  const expMs = user.exp < 10000000000 ? user.exp * 1000 : user.exp

  // 10 second buffer to avoid sending tokens that expire mid-flight
  if (expMs <= Date.now() + 10000) {
    auth.reset()
    return false
  }

  return true
}

export const useAuthStore = create<AuthState>()((set) => {
  const initToken = parseCookieValue<string>(getCookie(ACCESS_TOKEN_COOKIE), '')
  const initUser = parseCookieValue<AuthUser | null>(getCookie(USER_DATA_COOKIE), null)

  return {
    auth: {
      user: initUser,
      accessToken: initToken,
      setSession: ({ user, accessToken }) =>
        set((state) => {
          setCookie(USER_DATA_COOKIE, JSON.stringify(user))
          setCookie(ACCESS_TOKEN_COOKIE, JSON.stringify(accessToken))
          return { ...state, auth: { ...state.auth, user, accessToken } }
        }),
      reset: () =>
        set((state) => {
          removeCookie(ACCESS_TOKEN_COOKIE)
          removeCookie(USER_DATA_COOKIE)
          return {
            ...state,
            auth: { ...state.auth, user: null, accessToken: '' },
          }
        }),
    },
  }
})
