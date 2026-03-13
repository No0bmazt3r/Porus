import { type Control } from 'react-hook-form'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { type NotificationsFormValues } from './types'

interface NotificationTypeFormProps {
  control: Control<NotificationsFormValues>
}

export function NotificationTypeForm({ control }: NotificationTypeFormProps) {
  return (
    <FormField
      control={control}
      name='type'
      render={({ field }) => (
        <FormItem className='relative space-y-3'>
          <FormLabel>Notify me about...</FormLabel>
          <FormControl>
            <RadioGroup
              onValueChange={field.onChange}
              defaultValue={field.value}
              className='flex flex-col gap-2'
            >
              <FormItem className='flex items-center'>
                <FormControl>
                  <RadioGroupItem value='all' />
                </FormControl>
                <FormLabel className='font-normal'>All new messages</FormLabel>
              </FormItem>
              <FormItem className='flex items-center'>
                <FormControl>
                  <RadioGroupItem value='mentions' />
                </FormControl>
                <FormLabel className='font-normal'>
                  Direct messages and mentions
                </FormLabel>
              </FormItem>
              <FormItem className='flex items-center'>
                <FormControl>
                  <RadioGroupItem value='none' />
                </FormControl>
                <FormLabel className='font-normal'>Nothing</FormLabel>
              </FormItem>
            </RadioGroup>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
