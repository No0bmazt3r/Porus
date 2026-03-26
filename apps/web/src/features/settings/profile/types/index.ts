import { z } from 'zod'

export const languages = [
  { label: 'English', value: 'en' },
  { label: 'French', value: 'fr' },
  { label: 'German', value: 'de' },
  { label: 'Spanish', value: 'es' },
  { label: 'Portuguese', value: 'pt' },
  { label: 'Russian', value: 'ru' },
  { label: 'Japanese', value: 'ja' },
  { label: 'Korean', value: 'ko' },
  { label: 'Chinese', value: 'zh' },
] as const

export const profileFormSchema = z.object({
  avatar: z.string().optional(),
  name: z
    .string()
    .min(1, 'Please enter your name.')
    .min(2, 'Name must be at least 2 characters.')
    .max(30, 'Name must not be longer than 30 characters.'),
  username: z
    .string()
    .min(2, 'Username must be at least 2 characters.')
    .max(30, 'Username must not be longer than 30 characters.'),
  email: z.string().email('Please enter a valid email address.'),
  bio: z.string().max(160, 'Bio must be 160 characters or less.').optional(),
  companyName: z.string().min(1, 'Company name is required.').optional(),
  companyBrief: z.string().optional(),
  dob: z.date().optional(),
  language: z.string().optional(),
  urls: z
    .array(
      z.object({
        value: z.string().url('Please enter a valid URL.'),
      })
    )
    .optional(),
})

export type ProfileFormValues = z.infer<typeof profileFormSchema>

export const defaultValues: Partial<ProfileFormValues> = {
  name: 'Sharvin Kanesan',
  username: 'sharvin',
  email: 'sharvinkanesan6@gmail.com',
  bio: '',
  language: 'en',
  urls: [],
}
