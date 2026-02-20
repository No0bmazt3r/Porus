import { showSubmittedData } from '@/lib/show-submitted-data'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { Separator } from '@/components/ui/separator'
import { useProfileForm } from './hooks/use-profile-form'
import { AvatarManager } from './avatar-manager'
import { PersonalInformationForm } from './personal-information-form'
import { AccountPreferencesForm } from './account-preferences-form'
import { SocialLinksForm } from './social-links-form'

export function ProfileForm() {
  const {
    form,
    avatarPreview,
    fileInputRef,
    handleAvatarChange,
    handleAvatarClick,
    handleRemoveAvatar,
  } = useProfileForm()

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((data) => showSubmittedData(data))}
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
