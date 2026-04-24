import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { Route } from '@/routes/_authenticated/settings/integrations'

type Params = { onSuccess: () => void }

export function useYoutubeOauthCallback(params: Params) {
  const navigate = useNavigate()
  const { connected } = Route.useSearch()

  useEffect(() => {
    if (connected === 'youtube') {
      toast.success('YouTube channel connected successfully!')
      params.onSuccess()
      void navigate({ to: '/settings/integrations', search: {}, replace: true })
    }
  }, [connected, navigate, params])
}
