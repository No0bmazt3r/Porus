import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { disconnectRedditConnection } from './api/disconnect-reddit-connection'
import { setPrimaryRedditConnection } from './api/set-primary-reddit-connection'

type RefetchConnections = () => Promise<unknown>

export function useRedditConnectionActions(refetch: RefetchConnections) {
  const [actingConnectionId, setActingConnectionId] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ['reddit', 'connections', userId] })
    void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
  }

  const disconnectConnection = async (connectionId: string, redditUsername: string) => {
    try {
      setActingConnectionId(connectionId)
      await disconnectRedditConnection(redditUsername)
      await refetch()
      invalidateAll()
      toast.success('Reddit account disconnected.')
    } catch {
      toast.error('Unable to disconnect Reddit account.')
    } finally {
      setActingConnectionId(null)
    }
  }

  const makePrimaryConnection = async (connectionId: string, redditUsername: string) => {
    try {
      setActingConnectionId(connectionId)
      await setPrimaryRedditConnection(redditUsername)
      await refetch()
      invalidateAll()
      toast.success('Active Reddit account updated.')
    } catch {
      toast.error('Unable to switch active Reddit account.')
    } finally {
      setActingConnectionId(null)
    }
  }

  return {
    actingConnectionId,
    disconnectConnection,
    makePrimaryConnection,
  }
}
