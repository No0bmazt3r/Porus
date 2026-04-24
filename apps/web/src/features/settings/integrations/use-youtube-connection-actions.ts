import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { disconnectYoutubeConnection } from './api/disconnect-youtube-connection'
import { setPrimaryYoutubeConnection } from './api/set-primary-youtube-connection'

type RefetchConnections = () => Promise<unknown>

export function useYoutubeConnectionActions(refetch: RefetchConnections) {
  const [actingConnectionId, setActingConnectionId] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ['youtube', 'connections', userId] })
    void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
  }

  const disconnectConnection = async (connectionId: string, youtubeChannelId: string) => {
    try {
      setActingConnectionId(connectionId)
      await disconnectYoutubeConnection(youtubeChannelId)
      await refetch()
      invalidateAll()
      toast.success('YouTube channel disconnected.')
    } catch {
      toast.error('Unable to disconnect YouTube channel.')
    } finally {
      setActingConnectionId(null)
    }
  }

  const makePrimaryConnection = async (connectionId: string, youtubeChannelId: string) => {
    try {
      setActingConnectionId(connectionId)
      await setPrimaryYoutubeConnection(youtubeChannelId)
      await refetch()
      invalidateAll()
      toast.success('Active YouTube channel updated.')
    } catch {
      toast.error('Unable to switch active YouTube channel.')
    } finally {
      setActingConnectionId(null)
    }
  }

  return { actingConnectionId, disconnectConnection, makePrimaryConnection }
}
