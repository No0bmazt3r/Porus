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

interface BlueskyConnectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConnect: (identifier: string, appPassword: string) => Promise<void>
  isConnecting: boolean
}

export function BlueskyConnectDialog({
  open,
  onOpenChange,
  onConnect,
  isConnecting,
}: BlueskyConnectDialogProps) {
  const [identifier, setIdentifier] = useState('')
  const [appPassword, setAppPassword] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!identifier.trim() || !appPassword.trim()) return
    await onConnect(identifier.trim(), appPassword.trim())
  }

  const handleOpenChange = (open: boolean) => {
    if (!isConnecting) {
      if (!open) {
        setIdentifier('')
        setAppPassword('')
      }
      onOpenChange(open)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>Connect Bluesky</DialogTitle>
          <DialogDescription>
            Enter your Bluesky handle and an App Password. Create one at{' '}
            <span className='font-medium'>Settings &rarr; Privacy and Security &rarr; App Passwords</span>{' '}
            on bsky.app.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className='space-y-4 py-2'>
            <div className='space-y-1.5'>
              <Label htmlFor='bsky-identifier'>Handle or email</Label>
              <Input
                id='bsky-identifier'
                placeholder='you.bsky.social'
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                disabled={isConnecting}
                autoComplete='username'
              />
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='bsky-app-password'>App Password</Label>
              <Input
                id='bsky-app-password'
                type='password'
                placeholder='xxxx-xxxx-xxxx-xxxx'
                value={appPassword}
                onChange={(e) => setAppPassword(e.target.value)}
                disabled={isConnecting}
                autoComplete='current-password'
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
              disabled={isConnecting || !identifier.trim() || !appPassword.trim()}
            >
              {isConnecting ? 'Connecting...' : 'Connect'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
