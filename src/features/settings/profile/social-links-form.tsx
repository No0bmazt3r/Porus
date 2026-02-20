import { type Control, useFieldArray } from 'react-hook-form'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { type ProfileFormValues } from './types'

interface SocialLinksFormProps {
  control: Control<ProfileFormValues>
}

export function SocialLinksForm({ control }: SocialLinksFormProps) {
  const { fields, append, remove } = useFieldArray({
    name: 'urls',
    control,
  })

  return (
    <div className='space-y-4'>
      <h4 className='text-sm font-medium'>Social Links</h4>
      <FormDescription>
        Add links to your website, blog, or social media profiles.
      </FormDescription>
      <div className='space-y-2'>
        {fields.map((field, index) => (
          <FormField
            control={control}
            key={field.id}
            name={`urls.${index}.value`}
            render={({ field }) => (
              <FormItem>
                <div className='flex gap-2'>
                  <FormControl>
                    <Input placeholder='https://example.com' {...field} />
                  </FormControl>
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    onClick={() => remove(index)}
                  >
                    <X className='h-4 w-4' />
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
      </div>
      <Button
        type='button'
        variant='outline'
        size='sm'
        onClick={() => append({ value: '' })}
      >
        Add URL
      </Button>
    </div>
  )
}
