import { type Control } from 'react-hook-form'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { type ProfileFormValues } from './types'

interface PersonalInformationFormProps {
  control: Control<ProfileFormValues>
}

export function PersonalInformationForm({
  control,
}: PersonalInformationFormProps) {
  return (
    <div className='space-y-4'>
      <h4 className='text-sm font-medium'>Personal Information</h4>
      <div className='grid gap-4 sm:grid-cols-2'>
        <FormField
          control={control}
          name='name'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder='Your name' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name='username'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input placeholder='username' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <FormField
        control={control}
        name='email'
        render={({ field }) => (
          <FormItem>
            <FormLabel>Email</FormLabel>
            <FormControl>
              <Input type='email' placeholder='you@example.com' {...field} />
            </FormControl>
            <FormDescription>
              This email will be used for account notifications.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name='bio'
        render={({ field }) => (
          <FormItem>
            <FormLabel>Bio</FormLabel>
            <FormControl>
              <Textarea
                placeholder='Tell us a little bit about yourself'
                className='resize-none'
                rows={3}
                {...field}
              />
            </FormControl>
            <FormDescription>
              Brief description for your profile. Max 160 characters.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}
