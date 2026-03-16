import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  notificationsFormSchema,
  type NotificationsFormValues,
  defaultValues,
} from '../types'

export function useNotificationsForm() {
  const form = useForm<NotificationsFormValues>({
    resolver: zodResolver(notificationsFormSchema as never),
    defaultValues,
  })

  return { form }
}
