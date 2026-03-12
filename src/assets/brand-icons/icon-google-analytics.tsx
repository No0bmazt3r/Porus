import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function IconGoogleAnalytics({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 24 24'
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      className={cn(className)}
      {...props}
    >
      <rect width='24' height='24' rx='6' fill='#F9AB00' />
      <rect x='5' y='13' width='4' height='6' rx='2' fill='#fff' opacity='0.9' />
      <rect x='10' y='9' width='4' height='10' rx='2' fill='#fff' />
      <rect x='15' y='5' width='4' height='14' rx='2' fill='#fff' />
    </svg>
  )
}
