import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { disconnectFacebookConnection } from './api/disconnect-facebook-connection'
import { setPrimaryFacebookConnection } from './api/set-primary-facebook-connection'

type RefetchConnections = () => Promise<unknown>

export function useFacebookConnectionActions(refetch: RefetchConnections) {
  const [actingConnectionId, setActingConnectionId] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ['facebook', 'connections', userId] })
    void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
  }

  const disconnectConnection = async (connectionId: string, pageId: string) => {
    try {
      setActingConnectionId(connectionId)
      await disconnectFacebookConnection(pageId)
      await refetch()
      invalidateAll()
      toast.success('Facebook page disconnected.')
    } catch {
      toast.error('Unable to disconnect Facebook page.')
    } finally {
      setActingConnectionId(null)
    }
  }

  const makePrimaryConnection = async (connectionId: string, pageId: string) => {
    try {
      setActingConnectionId(connectionId)
      await setPrimaryFacebookConnection(pageId)
      await refetch()
      invalidateAll()
      toast.success('Active Facebook page updated.')
    } catch {
      toast.error('Unable to switch active Facebook page.')
    } finally {
      setActingConnectionId(null)
    }
  }

  return { actingConnectionId, disconnectConnection, makePrimaryConnection }
}
