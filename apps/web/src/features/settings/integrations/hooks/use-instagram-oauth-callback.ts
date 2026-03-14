import { useEffect, useMemo } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { Route } from '@/routes/_authenticated/settings/integrations'

type Params = {
  onSuccess: () => void
}

export function useInstagramOauthCallback(params: Params) {
  const navigate = useNavigate()
  const { connected, error } = Route.useSearch()

  const statusMessage = useMemo(() => {
    if (connected === 'instagram') {
      return 'Instagram account connected successfully.'
    }

    if (error) {
      return `Connection failed: ${decodeURIComponent(error)}`
    }

    return null
  }, [connected, error])

  useEffect(() => {
    if (connected === 'instagram') {
      toast.success('Instagram account connected successfully!')
      params.onSuccess()
      void navigate({ to: '/settings/integrations', search: {}, replace: true })
      return
    }

    if (error) {
      toast.error(`Connection failed: ${decodeURIComponent(error)}`)
      void navigate({ to: '/settings/integrations', search: {}, replace: true })
    }
  }, [connected, error, navigate, params])

  return {
    statusMessage,
  }
}
