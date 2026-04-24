import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { disconnectPinterestConnection } from './api/disconnect-pinterest-connection'
import { setPrimaryPinterestConnection } from './api/set-primary-pinterest-connection'

type RefetchConnections = () => Promise<unknown>

export function usePinterestConnectionActions(refetch: RefetchConnections) {
  const [actingConnectionId, setActingConnectionId] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ['pinterest', 'connections', userId] })
    void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
  }

  const disconnectConnection = async (connectionId: string, pinterestUserId: string) => {
    try {
      setActingConnectionId(connectionId)
      await disconnectPinterestConnection(pinterestUserId)
      await refetch()
      invalidateAll()
      toast.success('Pinterest account disconnected.')
    } catch {
      toast.error('Unable to disconnect Pinterest account.')
    } finally {
      setActingConnectionId(null)
    }
  }

  const makePrimaryConnection = async (connectionId: string, pinterestUserId: string) => {
    try {
      setActingConnectionId(connectionId)
      await setPrimaryPinterestConnection(pinterestUserId)
      await refetch()
      invalidateAll()
      toast.success('Active Pinterest account updated.')
    } catch {
      toast.error('Unable to switch active Pinterest account.')
    } finally {
      setActingConnectionId(null)
    }
  }

  return { actingConnectionId, disconnectConnection, makePrimaryConnection }
}
