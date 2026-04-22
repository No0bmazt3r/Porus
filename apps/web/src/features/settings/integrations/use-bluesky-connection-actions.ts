import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { disconnectBlueskyConnection } from './api/disconnect-bluesky-connection'
import { setPrimaryBlueskyConnection } from './api/set-primary-bluesky-connection'

type RefetchConnections = () => Promise<unknown>

export function useBlueskyConnectionActions(refetch: RefetchConnections) {
  const [actingConnectionId, setActingConnectionId] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ['bluesky', 'connections', userId] })
    void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
  }

  const disconnectConnection = async (connectionId: string, bskyDid: string) => {
    try {
      setActingConnectionId(connectionId)
      await disconnectBlueskyConnection(bskyDid)
      await refetch()
      invalidateAll()
      toast.success('Bluesky account disconnected.')
    } catch {
      toast.error('Unable to disconnect Bluesky account.')
    } finally {
      setActingConnectionId(null)
    }
  }

  const makePrimaryConnection = async (connectionId: string, bskyDid: string) => {
    try {
      setActingConnectionId(connectionId)
      await setPrimaryBlueskyConnection(bskyDid)
      await refetch()
      invalidateAll()
      toast.success('Active Bluesky account updated.')
    } catch {
      toast.error('Unable to switch active Bluesky account.')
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
