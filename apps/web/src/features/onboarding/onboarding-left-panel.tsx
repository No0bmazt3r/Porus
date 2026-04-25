import { BarChart2, CalendarDays, Plug } from 'lucide-react'
import { Logo } from '@/assets/logo'
import dashboardDark from '../auth/sign-in/assets/dashboard-dark.png'
import dashboardLight from '../auth/sign-in/assets/dashboard-light.png'

const FEATURES = [
  { icon: Plug, label: 'Connect Instagram, YouTube, Reddit and more' },
  { icon: CalendarDays, label: 'Smart scheduling for every platform' },
  { icon: BarChart2, label: 'Analytics and content insights' },
]

export function OnboardingLeftPanel() {
  return (
    <div className='relative hidden overflow-hidden bg-zinc-950 lg:block'>
      {/* Dashboard screenshot */}
      <img
        src={dashboardLight}
        alt=''
        aria-hidden
        className='absolute left-16 top-[12%] h-full w-full select-none object-cover object-top-left opacity-50 dark:hidden'
      />
      <img
        src={dashboardDark}
        alt=''
        aria-hidden
        className='absolute left-16 top-[12%] hidden h-full w-full select-none object-cover object-top-left opacity-70 dark:block'
      />

      {/* Gradient — fades left edge so text is readable */}
      <div className='absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/70 to-zinc-950/10' />

      {/* Content overlay */}
      <div className='absolute inset-0 flex flex-col justify-between p-12'>
        <div className='flex items-center gap-3'>
          <Logo className='size-9 brightness-0 invert' />
          <span className='text-xl font-semibold text-white'>Porus Pulse</span>
        </div>

        <div>
          <p className='text-sm font-semibold uppercase tracking-widest text-zinc-500'>
            Welcome aboard
          </p>
          <h2 className='mt-4 text-5xl font-bold leading-tight text-white'>
            Plan once.<br />Post everywhere.
          </h2>
          <p className='mt-5 max-w-sm text-base leading-relaxed text-zinc-400'>
            Connect your accounts, schedule your content, and watch the analytics roll in — all from one workspace.
          </p>
          <div className='mt-10 space-y-4'>
            {FEATURES.map(({ icon: Icon, label }) => (
              <div key={label} className='flex items-center gap-3.5 text-base text-zinc-300'>
                <div className='flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10'>
                  <Icon className='size-4' />
                </div>
                {label}
              </div>
            ))}
          </div>
        </div>

        <p className='text-sm text-zinc-600'>
          © {new Date().getFullYear()} Porus Pulse. All rights reserved.
        </p>
      </div>
    </div>
  )
}
