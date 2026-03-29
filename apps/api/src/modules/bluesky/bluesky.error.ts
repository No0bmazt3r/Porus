export function parseBlueskyError(error: unknown): string {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase()

    if (msg.includes('invalid identifier or password') || msg.includes('authenticationrequired')) {
      return 'Invalid Bluesky handle or app password. Please check your credentials.'
    }

    if (msg.includes('expiredtoken') || msg.includes('invalid token')) {
      return 'Bluesky session has expired. Please reconnect your account.'
    }

    if (msg.includes('ratelimitexceeded')) {
      return 'Bluesky rate limit exceeded. Please try again later.'
    }

    if (msg.includes('blob too large')) {
      return 'Image is too large for Bluesky. Please use an image under 1MB.'
    }

    return error.message
  }

  return 'An unexpected error occurred with the Bluesky API.'
}
