import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function IconTelegram({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 24 24'
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      className={cn(className)}
      {...props}
    >
      <rect width='24' height='24' rx='6' fill='#26A5E4' />
      <path
        d='M5.2 11.8L17.5 6.8C18.1 6.6 18.6 6.9 18.4 7.8L16.3 17.6C16.1 18.3 15.7 18.5 15.2 18.2L12.2 16L10.8 17.4C10.6 17.6 10.4 17.7 10 17.7L10.2 14.6L16 9.4C16.3 9.1 15.9 8.9 15.5 9.2L8.3 13.7L5.3 12.8C4.6 12.6 4.6 12.1 5.2 11.8Z'
        fill='#fff'
      />
    </svg>
  )
}
