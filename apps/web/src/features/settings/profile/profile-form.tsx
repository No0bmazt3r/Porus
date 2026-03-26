import { useUser } from '@clerk/clerk-react'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { Separator } from '@/components/ui/separator'
import { AccountPreferencesForm } from './account-preferences-form'
import { AvatarManager } from './avatar-manager'
import { useProfileForm } from './hooks/use-profile-form'
import { PersonalInformationForm } from './personal-information-form'
import { SocialLinksForm } from './social-links-form'
import { type ProfileFormValues } from './types'

export function ProfileForm() {
  const { user } = useUser()
  const {
    form,
    avatarPreview,
    avatarFile,
    fileInputRef,
    handleAvatarChange,
    handleAvatarClick,
    handleRemoveAvatar,
  } = useProfileForm()

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      // 1. Upload new avatar to Clerk if the user selected a file
      if (user && avatarFile) {
        await user.setProfileImage({ file: avatarFile })
      }

      // 2. Update Clerk profile fields (name, username)
      if (user) {
        await user.update({
          firstName: data.name.split(' ')[0],
          lastName: data.name.split(' ').slice(1).join(' '),
          username: data.username,
        })
      }

      // 3. Persist company data to backend
      await apiClient.post('/v1/onboarding', {
        companyName: data.companyName,
        companyBrief: data.companyBrief,
      })

      toast.success('Profile updated successfully')
    } catch (_err) {
      toast.error('Failed to update profile')
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className='space-y-6'
      >
        <AvatarManager
          avatarPreview={avatarPreview}
          handleAvatarClick={handleAvatarClick}
          handleRemoveAvatar={handleRemoveAvatar}
          fileInputRef={fileInputRef}
          handleAvatarChange={handleAvatarChange}
        />
        <PersonalInformationForm control={form.control} />
        <Separator />
        <AccountPreferencesForm
          control={form.control}
          setValue={form.setValue}
        />
        <Separator />
        <SocialLinksForm control={form.control} />
        <div className='flex gap-4'>
          <Button type='submit'>Save changes</Button>
          <Button type='button' variant='outline' onClick={() => form.reset()}>
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  )
}
