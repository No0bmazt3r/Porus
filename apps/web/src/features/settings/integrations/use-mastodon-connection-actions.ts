import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { disconnectMastodonConnection } from './api/disconnect-mastodon-connection'
import { setPrimaryMastodonConnection } from './api/set-primary-mastodon-connection'

type RefetchConnections = () => Promise<unknown>

export function useMastodonConnectionActions(refetch: RefetchConnections) {
  const [actingConnectionId, setActingConnectionId] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ['mastodon', 'connections', userId] })
    void queryClient.invalidateQueries({ queryKey: ['integrations', 'catalog', userId] })
  }

  const disconnectConnection = async (connectionId: string, mastodonAccountId: string, instanceUrl: string) => {
    try {
      setActingConnectionId(connectionId)
      await disconnectMastodonConnection(mastodonAccountId, instanceUrl)
      await refetch()
      invalidateAll()
      toast.success('Mastodon account disconnected.')
    } catch {
      toast.error('Unable to disconnect Mastodon account.')
    } finally {
      setActingConnectionId(null)
    }
  }

  const makePrimaryConnection = async (connectionId: string, mastodonAccountId: string, instanceUrl: string) => {
    try {
      setActingConnectionId(connectionId)
      await setPrimaryMastodonConnection(mastodonAccountId, instanceUrl)
      await refetch()
      invalidateAll()
      toast.success('Active Mastodon account updated.')
    } catch {
      toast.error('Unable to switch active Mastodon account.')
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
