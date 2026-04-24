export function parsePinterestError(error: unknown): string {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase()
    if (msg.includes('401') || msg.includes('unauthorized')) return 'Pinterest session expired. Please reconnect your account.'
    if (msg.includes('429')) return 'Pinterest rate limit exceeded. Please try again later.'
    if (msg.includes('403')) return 'Pinterest access denied. Check your app scopes and trial access status.'
    if (msg.includes('404')) return 'Pinterest resource not found.'
    return error.message
  }
  return 'An unexpected Pinterest API error occurred.'
}
