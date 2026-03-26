import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useUser } from '@clerk/clerk-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { apiClient } from '@/lib/api-client'
import {
  profileFormSchema,
  type ProfileFormValues,
  defaultValues,
} from '../types'

interface BackendProfile {
  companyName?: string | null
  companyBrief?: string | null
}

export function useProfileForm() {
  const { user, isLoaded } = useUser()
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const hasInitializedRef = useRef(false)

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema as never),
    defaultValues,
    mode: 'onChange',
  })

  // Sync Clerk profile + backend company data once loaded
  useEffect(() => {
    if (!isLoaded || !user || hasInitializedRef.current) return

    const init = async () => {
      let companyName = ''
      let companyBrief = ''

      try {
        const res = await apiClient.get<{ data: BackendProfile }>('/v1/onboarding/profile')
        companyName = res.data.data.companyName ?? ''
        companyBrief = res.data.data.companyBrief ?? ''
      } catch {
        // non-fatal — company fields just show empty
      }

      form.reset({
        ...defaultValues,
        name: user.fullName || user.firstName || defaultValues.name || '',
        username: user.username || user.firstName?.toLowerCase() || defaultValues.username || '',
        email: user.primaryEmailAddress?.emailAddress || defaultValues.email || '',
        avatar: user.imageUrl || '',
        companyName,
        companyBrief,
      })

      if (user.imageUrl) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setAvatarPreview(user.imageUrl)
      }

      hasInitializedRef.current = true
    }

    void init()
  }, [user, isLoaded, form])

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setAvatarFile(file)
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
    setAvatarFile(null)
    form.setValue('avatar', '')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return {
    form,
    avatarPreview,
    avatarFile,
    fileInputRef,
    handleAvatarChange,
    handleAvatarClick,
    handleRemoveAvatar,
  }
}
