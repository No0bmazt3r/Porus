import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { Route } from '@/routes/_authenticated/settings/integrations'

type Params = {
  onSuccess: () => void
}

export function useRedditOauthCallback(params: Params) {
  const navigate = useNavigate()
  const { connected, error } = Route.useSearch()

  useEffect(() => {
    if (connected === 'reddit') {
      toast.success('Reddit account connected successfully!')
      params.onSuccess()
      void navigate({ to: '/settings/integrations', search: {}, replace: true })
    }
  }, [connected, error, navigate, params])
}
