export function parseInstagramError(error: unknown) {
  if (!(error instanceof Error)) {
    return 'Unknown error'
  }

  const axiosError = error as Error & {
    response?: {
      data?: {
        error?: {
          code?: number
          message?: string
          error_subcode?: number
        }
      }
    }
  }

  const apiError = axiosError.response?.data?.error
  if (!apiError) {
    return error.message
  }

  const { code, message, error_subcode: errorSubcode } = apiError

  if (code === 190) return 'Access token expired. Please reconnect Instagram.'
  if (code === 4 || code === 32)
    return 'Instagram rate limit reached. Please retry with backoff.'
  if (code === 200)
    return 'Missing required Instagram permission. Re-authentication required.'
  if (errorSubcode === 2207053)
    return 'Instagram media container is not ready yet. Retry shortly.'

  return `Instagram API error ${code ?? 'unknown'}: ${message ?? 'unknown message'}`
}
