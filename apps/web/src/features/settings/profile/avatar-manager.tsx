import { Camera } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

interface AvatarManagerProps {
  avatarPreview: string | null
  handleAvatarClick: () => void
  handleRemoveAvatar: () => void
  fileInputRef: React.RefObject<HTMLInputElement | null>
  handleAvatarChange: (event: React.ChangeEvent<HTMLInputElement>) => void
}

export function AvatarManager({
  avatarPreview,
  handleAvatarClick,
  handleRemoveAvatar,
  fileInputRef,
  handleAvatarChange,
}: AvatarManagerProps) {
  return (
    <div className='flex items-center gap-6'>
      <div className='group relative'>
        <Avatar
          className='h-20 w-20 cursor-pointer'
          onClick={handleAvatarClick}
        >
          <AvatarImage
            src={avatarPreview || '/avatars/shadcn.jpg'}
            alt='Profile'
          />
          <AvatarFallback className='text-xl'>SK</AvatarFallback>
        </Avatar>
        <div
          className='absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/50 opacity-0 transition-opacity group-hover:opacity-100'
          onClick={handleAvatarClick}
        >
          <Camera className='h-5 w-5 text-white' />
        </div>
        <input
          ref={fileInputRef}
          type='file'
          accept='image/*'
          className='hidden'
          onChange={handleAvatarChange}
        />
      </div>
      <div className='flex flex-col gap-1'>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={handleAvatarClick}
        >
          Change photo
        </Button>
        {avatarPreview && (
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={handleRemoveAvatar}
          >
            Remove
          </Button>
        )}
        <p className='text-xs text-muted-foreground'>
          JPG, PNG or GIF. Max 2MB.
        </p>
      </div>
    </div>
  )
}
