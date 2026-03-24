import { Logo } from '@/assets/logo'

type AuthLayoutProps = {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className='container grid h-svh max-w-none items-center justify-center overflow-auto py-6'>
      <div className='mx-auto flex w-full flex-col justify-center space-y-2 sm:w-[480px] sm:p-4'>
        <div className='mb-2 flex flex-col items-center justify-center gap-4'>
          <Logo className='size-50' />
        </div>
        {children}
      </div>
    </div>
  )
}
