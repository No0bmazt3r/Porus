import { Control } from 'react-hook-form'
import { Link } from '@tanstack/react-router'
import { Checkbox } from '@/components/ui/checkbox'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form'
import { NotificationsFormValues } from './types'

interface MobileSettingsFormProps {
  control: Control<NotificationsFormValues>
}

export function MobileSettingsForm({ control }: MobileSettingsFormProps) {
  return (
    <FormField
      control={control}
      name='mobile'
      render={({ field }) => (
        <FormItem className='relative flex flex-row items-start'>
          <FormControl>
            <Checkbox
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          </FormControl>
          <div className='space-y-1 leading-none'>
            <FormLabel>
              Use different settings for my mobile devices
            </FormLabel>
            <FormDescription>
              You can manage your mobile notifications in the{' '}
              <Link
                to='/settings'
                className='underline decoration-dashed underline-offset-4 hover:decoration-solid'
              >
                mobile settings
              </Link>{' '}
              page.
            </FormDescription>
          </div>
        </FormItem>
      )}
    />
  )
}
