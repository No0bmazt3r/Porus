export function parseMastodonError(error: unknown): string {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase()

    if (msg.includes('invalid_token') || msg.includes('the access token is invalid')) {
      return 'Mastodon session has expired. Please reconnect your account.'
    }

    if (msg.includes('rate limit') || msg.includes('too many requests')) {
      return 'Mastodon rate limit exceeded. Please try again later.'
    }

    if (msg.includes('file too large') || msg.includes('422')) {
      return 'Media file is too large for Mastodon. Please use a smaller file.'
    }

    if (msg.includes('unauthorized') || msg.includes('401')) {
      return 'Mastodon authorization failed. Please reconnect your account.'
    }

    return error.message
  }

  return 'An unexpected error occurred with the Mastodon API.'
}
