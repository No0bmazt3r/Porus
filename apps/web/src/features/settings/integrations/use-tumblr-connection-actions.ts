import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { disconnectTumblrConnection } from './api/disconnect-tumblr-connection'
import { setPrimaryTumblrConnection } from './api/set-primary-tumblr-connection'

type RefetchConnections = () => Promise<unknown>

export function useTumblrConnectionActions(refetch: RefetchConnections) {
  const [actingConnectionId, setActingConnectionId] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ['tumblr', 'connections', userId] })
    void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
  }

  const disconnectConnection = async (connectionId: string, tumblrUserName: string) => {
    try {
      setActingConnectionId(connectionId)
      await disconnectTumblrConnection(tumblrUserName)
      await refetch()
      invalidateAll()
      toast.success('Tumblr account disconnected.')
    } catch {
      toast.error('Unable to disconnect Tumblr account.')
    } finally {
      setActingConnectionId(null)
    }
  }

  const makePrimaryConnection = async (connectionId: string, tumblrUserName: string) => {
    try {
      setActingConnectionId(connectionId)
      await setPrimaryTumblrConnection(tumblrUserName)
      await refetch()
      invalidateAll()
      toast.success('Active Tumblr account updated.')
    } catch {
      toast.error('Unable to switch active Tumblr account.')
    } finally {
      setActingConnectionId(null)
    }
  }

  return { actingConnectionId, disconnectConnection, makePrimaryConnection }
}
