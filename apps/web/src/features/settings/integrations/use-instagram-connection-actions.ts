import { useState } from 'react'
import { toast } from 'sonner'
import { disconnectInstagramConnection } from './api/disconnect-instagram-connection'
import { getInstagramAuthUrl } from './api/get-instagram-auth-url'
import { setPrimaryInstagramConnection } from './api/set-primary-instagram-connection'

type RefetchConnections = () => Promise<unknown>

export function useInstagramConnectionActions(userId: string | undefined, refetch: RefetchConnections) {
  const [actingConnectionId, setActingConnectionId] = useState<string | null>(null)
  const [isConnectingAnother, setIsConnectingAnother] = useState(false)

  const startAuthRedirect = async (connectionId?: string) => {
    if (!userId) {
      toast.error('Please sign in first.')
      return
    }

    try {
      if (connectionId) {
        setActingConnectionId(connectionId)
      } else {
        setIsConnectingAnother(true)
      }

      const redirectTo = `${window.location.pathname}${window.location.search}`
      const authUrl = await getInstagramAuthUrl(userId, redirectTo)
      window.location.href = authUrl
    } catch {
      if (connectionId) {
        toast.error('Unable to start reconnect flow.')
        setActingConnectionId(null)
        return
      }

      toast.error('Unable to start Instagram connection flow.')
      setIsConnectingAnother(false)
    }
  }

  const disconnectConnection = async (connectionId: string, igUserId: string) => {
    if (!userId) {
      toast.error('Please sign in first.')
      return
    }

    try {
      setActingConnectionId(connectionId)
      await disconnectInstagramConnection(userId, igUserId)
      await refetch()
      toast.success('Instagram account disconnected.')
    } catch {
      toast.error('Unable to disconnect Instagram account.')
    } finally {
      setActingConnectionId(null)
    }
  }

  const makePrimaryConnection = async (connectionId: string, igUserId: string) => {
    if (!userId) {
      toast.error('Please sign in first.')
      return
    }

    try {
      setActingConnectionId(connectionId)
      await setPrimaryInstagramConnection(userId, igUserId)
      await refetch()
      toast.success('Active Instagram account updated.')
    } catch {
      toast.error('Unable to switch active Instagram account.')
    } finally {
      setActingConnectionId(null)
    }
  }

  return {
    actingConnectionId,
    isConnectingAnother,
    connectAnother: () => startAuthRedirect(),
    reconnectConnection: (connectionId: string) => startAuthRedirect(connectionId),
    disconnectConnection,
    makePrimaryConnection,
  }
}