export type LastOauthDebugSnapshot = {
  userId: string
  pages: Array<{ id: string; name: string }>
  pageLookups: Array<{
    pageId: string
    pageName: string
    rawPageDetails: {
      id: string
      name?: string
      instagram_business_account?: { id: string }
    }
  }>
  savedConnections: Array<{ igUserId: string; pageId: string; pageName: string }>
  capturedAt: string
}

const lastOauthDebugByUser = new Map<string, LastOauthDebugSnapshot>()

export function setLastOauthDebug(userId: string, snapshot: LastOauthDebugSnapshot) {
  lastOauthDebugByUser.set(userId, snapshot)
}

export function getLastOauthDebug(userId: string) {
  return lastOauthDebugByUser.get(userId) ?? null
}