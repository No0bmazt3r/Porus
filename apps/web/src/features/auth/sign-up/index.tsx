import { SignUp as ClerkSignUp } from '@clerk/clerk-react'
import { AuthLayout } from '../auth-layout'

export function SignUp() {
  return (
    <AuthLayout>
      <div className='flex justify-center'>
        <ClerkSignUp
          routing='path'
          path='/sign-up'
          signInUrl='/sign-in'
          fallbackRedirectUrl='/'
        />
      </div>
    </AuthLayout>
  )
}
