export function parseTumblrError(error: unknown): string {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase()
    if (msg.includes('401') || msg.includes('invalid_token') || msg.includes('unauthorized')) {
      return 'Tumblr session expired. Please reconnect your account.'
    }
    if (msg.includes('429') || msg.includes('rate limit')) {
      return 'Tumblr rate limit exceeded. Please try again later.'
    }
    if (msg.includes('403') || msg.includes('forbidden')) {
      return 'Tumblr access denied. Check the scopes granted to the app.'
    }
    if (msg.includes('404') || msg.includes('not found')) {
      return 'Tumblr resource not found.'
    }
    return error.message
  }
  return 'An unexpected Tumblr API error occurred.'
}
