export function formatFollowerLastUpdated(isoTimestamp: string) {
  const date = new Date(isoTimestamp)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}
