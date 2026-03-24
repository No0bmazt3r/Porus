import { z } from 'zod'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { SignIn2 } from '@/features/auth/sign-in/sign-in-2'
import { isAuthSessionValid } from '@/stores/auth-store'

const searchSchema = z.object({
  redirect: z.string().optional(),
})

export const Route = createFileRoute('/(auth)/sign-in/$')({
  beforeLoad: ({ search }) => {
    if (isAuthSessionValid()) {
      throw redirect({ to: search.redirect || '/' })
    }
  },
  component: () => <SignIn2 path='/sign-in' />,
  validateSearch: searchSchema,
})
