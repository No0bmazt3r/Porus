import { useSearch } from '@tanstack/react-router'
import { SignIn as ClerkSignIn } from '@clerk/clerk-react'
import { AuthLayout } from '../auth-layout'

export function SignIn() {
  const { redirect } = useSearch({ from: '/(auth)/sign-in' })

  return (
    <AuthLayout>
      <div className='flex justify-center'>
        <ClerkSignIn
          routing='path'
          path='/sign-in'
          signUpUrl='/sign-up'
          fallbackRedirectUrl={redirect || '/'}
        />
      </div>
    </AuthLayout>
  )
}
