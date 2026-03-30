import { useEffect, useMemo } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { Route } from '@/routes/_authenticated/settings/integrations'

type Params = {
  onSuccess: () => void
}

export function useMastodonOauthCallback(params: Params) {
  const navigate = useNavigate()
  const { connected, error } = Route.useSearch()

  const statusMessage = useMemo(() => {
    if (connected === 'mastodon') {
      return 'Mastodon account connected successfully.'
    }

    return null
  }, [connected])

  useEffect(() => {
    if (connected === 'mastodon') {
      toast.success('Mastodon account connected successfully!')
      params.onSuccess()
      void navigate({ to: '/settings/integrations', search: {}, replace: true })
    }
  }, [connected, error, navigate, params])

  return { statusMessage }
}
