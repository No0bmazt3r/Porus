import { Logo } from '@/assets/logo'
import { SignIn as ClerkSignIn } from '@clerk/clerk-react'
import { cn } from '@/lib/utils'
import dashboardDark from './assets/dashboard-dark.png'
import dashboardLight from './assets/dashboard-light.png'

export function SignIn2({ path = '/sign-in' }: { path?: string }) {
  return (
    <div className='relative container grid h-svh flex-col items-center justify-center lg:max-w-none lg:grid-cols-2 lg:px-0 overflow-hidden'>
      <div className='lg:p-8 flex flex-col items-center justify-center h-full'>
        <div className='mx-auto flex w-full flex-col justify-center space-y-2 mb-4 sm:w-[480px]'>
          <div className='flex items-center justify-center'>
            <Logo className='size-50' />
          </div>
        </div>
        <div className='mx-auto flex w-full max-w-sm flex-col justify-center'>
          <ClerkSignIn routing='path' path={path} signUpUrl='/sign-up' fallbackRedirectUrl='/' />
        </div>
      </div>

      <div
        className={cn(
          'relative h-full overflow-hidden bg-muted max-lg:hidden',
          '[&>img]:absolute [&>img]:top-[15%] [&>img]:left-20 [&>img]:h-full [&>img]:w-full [&>img]:object-cover [&>img]:object-top-left [&>img]:select-none'
        )}
      >
        <img
          src={dashboardLight}
          className='dark:hidden'
          width={1024}
          height={1151}
          alt='Porus AI'
        />
        <img
          src={dashboardDark}
          className='hidden dark:block'
          width={1024}
          height={1138}
          alt='Porus AI'
        />
      </div>
    </div>
  )
}
