import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface MastodonConnectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConnect: (instanceUrl: string) => Promise<void>
  isConnecting: boolean
}

export function MastodonConnectDialog({
  open,
  onOpenChange,
  onConnect,
  isConnecting,
}: MastodonConnectDialogProps) {
  const [instanceUrl, setInstanceUrl] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleaned = instanceUrl.trim().replace(/^https?:\/\//, '').replace(/\/$/, '')
    if (!cleaned) return
    await onConnect(cleaned)
  }

  const handleOpenChange = (open: boolean) => {
    if (!isConnecting) {
      if (!open) setInstanceUrl('')
      onOpenChange(open)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Connect Mastodon</DialogTitle>
          <DialogDescription>
            Enter your Mastodon instance URL to continue. For example,{' '}
            <span className='font-medium'>mastodon.social</span> or{' '}
            <span className='font-medium'>fosstodon.org</span>.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className='space-y-4 py-2'>
            <div className='space-y-1.5'>
              <Label htmlFor='mastodon-instance'>Instance URL</Label>
              <Input
                id='mastodon-instance'
                placeholder='mastodon.social'
                value={instanceUrl}
                onChange={(e) => setInstanceUrl(e.target.value)}
                disabled={isConnecting}
                autoComplete='url'
              />
            </div>
          </div>
          <DialogFooter className='mt-4'>
            <Button
              type='button'
              variant='outline'
              onClick={() => handleOpenChange(false)}
              disabled={isConnecting}
            >
              Cancel
            </Button>
            <Button
              type='submit'
              disabled={isConnecting || !instanceUrl.trim()}
            >
              {isConnecting ? 'Redirecting...' : 'Continue'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
