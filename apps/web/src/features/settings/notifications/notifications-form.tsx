import { showSubmittedData } from '@/lib/show-submitted-data'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { EmailNotificationsForm } from './email-notifications-form'
import { useNotificationsForm } from './hooks/use-notifications-form'
import { MobileSettingsForm } from './mobile-settings-form'
import { NotificationTypeForm } from './notification-type-form'
import { PushNotificationsForm } from './push-notifications-form'

export function NotificationsForm() {
  const { form } = useNotificationsForm()

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((data) => showSubmittedData(data))}
        className='space-y-8'
      >
        <NotificationTypeForm control={form.control} />
        <EmailNotificationsForm control={form.control} />
        <PushNotificationsForm />
        <MobileSettingsForm control={form.control} />
        <Button type='submit'>Update notifications</Button>
      </form>
    </Form>
  )
}
