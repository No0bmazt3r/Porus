export function parseRedditError(error: unknown): string {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase()

    if (msg.includes('invalid_token') || msg.includes('401')) {
      return 'Reddit session has expired. Please reconnect your account.'
    }

    if (msg.includes('rate limit') || msg.includes('too many requests') || msg.includes('429')) {
      return 'Reddit rate limit exceeded. Please try again later.'
    }

    if (msg.includes('forbidden') || msg.includes('403')) {
      return 'Reddit access denied. You may not have permission for this subreddit.'
    }

    if (msg.includes('not found') || msg.includes('404')) {
      return 'Reddit resource not found.'
    }

    return error.message
  }

  return 'An unexpected error occurred with the Reddit API.'
}
