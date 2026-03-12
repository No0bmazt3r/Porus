import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function IconInstagram({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 24 24'
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      fill='none'
      className={cn(className)}
      {...props}
    >
      <defs>
        <linearGradient id='ig-grad' x1='0%' y1='100%' x2='100%' y2='0%'>
          <stop offset='0%' stopColor='#f09433' />
          <stop offset='25%' stopColor='#e6683c' />
          <stop offset='50%' stopColor='#dc2743' />
          <stop offset='75%' stopColor='#cc2366' />
          <stop offset='100%' stopColor='#bc1888' />
        </linearGradient>
      </defs>
      <rect x='2' y='2' width='20' height='20' rx='6' ry='6' fill='url(#ig-grad)' />
      <circle cx='12' cy='12' r='4.5' fill='none' stroke='#fff' strokeWidth='1.8' />
      <circle cx='17.5' cy='6.5' r='1.2' fill='#fff' />
    </svg>
  )
}
