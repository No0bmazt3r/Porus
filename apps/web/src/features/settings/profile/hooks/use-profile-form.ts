import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useUser } from '@clerk/clerk-react'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  profileFormSchema,
  type ProfileFormValues,
  defaultValues,
} from '../types'

export function useProfileForm() {
  const { user, isLoaded } = useUser()
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema as never),
    defaultValues,
    mode: 'onChange',
  })

  // Safely sync Clerk data once it's loaded
  useEffect(() => {
    if (isLoaded && user) {
      form.reset({
        ...defaultValues,
        name: user.fullName || user.firstName || defaultValues.name || '',
        username: user.username || user.firstName?.toLowerCase() || defaultValues.username || '',
        email: user.primaryEmailAddress?.emailAddress || defaultValues.email || '',
      })
      if (user.imageUrl) {
        setAvatarPreview(user.imageUrl)
        form.setValue('avatar', user.imageUrl)
      }
    }
  }, [user, isLoaded, form])

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        setAvatarPreview(result)
        form.setValue('avatar', result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleRemoveAvatar = () => {
    setAvatarPreview(null)
    form.setValue('avatar', '')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return {
    form,
    avatarPreview,
    fileInputRef,
    handleAvatarChange,
    handleAvatarClick,
    handleRemoveAvatar,
  }
}
