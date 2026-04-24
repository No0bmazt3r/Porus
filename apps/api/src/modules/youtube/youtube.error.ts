export function parseYoutubeError(error: unknown): string {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase()
    if (msg.includes('quotaexceeded') || msg.includes('quota')) {
      return 'YouTube daily quota exceeded. Please try again tomorrow.'
    }
    if (msg.includes('401') || msg.includes('invalid_grant')) {
      return 'YouTube session expired. Please reconnect your channel.'
    }
    if (msg.includes('403')) {
      return 'YouTube access denied. Ensure the channel is verified for uploads and the app has been approved by Google.'
    }
    if (msg.includes('404')) return 'YouTube resource not found.'
    return error.message
  }
  return 'An unexpected YouTube API error occurred.'
}
