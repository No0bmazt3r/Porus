import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function IconGoogleAnalytics({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      className={cn('icon icon-tabler icons-tabler-outline icon-tabler-brand-google-analytics', className)}
      {...props}
    >
      <path stroke='none' d='M0 0h24v24H0z' fill='none' />
      <path d='M10 9l0 10' />
      <path d='M14 5l0 14' />
      <path d='M6 13l0 6' />
      <path d='M18 13l0 6' />
    </svg>
  )
}
