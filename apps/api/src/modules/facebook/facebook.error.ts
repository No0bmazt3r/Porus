export function parseFacebookError(error: unknown): string {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase()
    if (msg.includes('401') || msg.includes('invalid_token') || msg.includes('expired')) {
      return 'Facebook session expired. Please reconnect your page.'
    }
    if (msg.includes('429') || msg.includes('rate limit')) return 'Facebook rate limit exceeded.'
    if (msg.includes('403')) {
      return 'Facebook access denied. Ensure pages_manage_posts permission is granted and the app has Advanced Access.'
    }
    if (msg.includes('404')) return 'Facebook resource not found.'
    return error.message
  }
  return 'An unexpected Facebook API error occurred.'
}
