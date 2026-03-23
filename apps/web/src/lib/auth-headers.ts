import { useAuthStore } from '@/stores/auth-store'

type JsonHeaderOptions = {
  includeJsonContentType?: boolean
}

export function getBearerAuthHeaders(options: JsonHeaderOptions = {}) {
  const { includeJsonContentType = true } = options
  const token = useAuthStore.getState().auth.accessToken

  if (!token || token.trim().length === 0) {
    throw new Error('Unauthorized: missing auth token')
  }

  return {
    ...(includeJsonContentType ? { 'Content-Type': 'application/json' } : {}),
    Authorization: `Bearer ${token}`,
  }
}