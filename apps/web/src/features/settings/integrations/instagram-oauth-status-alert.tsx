import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

type Props = {
  statusMessage: string | null
}

export function InstagramOauthStatusAlert({ statusMessage }: Props) {
  if (!statusMessage) {
    return null
  }

  return (
    <Alert>
      <AlertTitle>Instagram OAuth Status</AlertTitle>
      <AlertDescription>{statusMessage}</AlertDescription>
    </Alert>
  )
}
