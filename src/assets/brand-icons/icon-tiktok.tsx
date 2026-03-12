import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function IconTiktok({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 24 24'
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      className={cn(className)}
      {...props}
    >
      <rect width='24' height='24' rx='6' fill='#010101' />
      <path
        d='M16.5 5.5C16.5 5.5 16.8 7.8 19 8V10.3C19 10.3 17.1 10.2 16 9.3V14.8C16 17.6 13.9 20 11 20C8.1 20 6 17.6 6 14.8C6 12 8.1 9.6 11 9.6V12C9.6 12 8.7 13.2 8.7 14.8C8.7 16.4 9.7 17.5 11 17.5C12.3 17.5 13.3 16.4 13.3 14.8V4H16V4.1C16.1 4.6 16.3 5.1 16.5 5.5Z'
        fill='#fff'
      />
      <path
        d='M15.5 4.5C15.5 4.5 15.8 6.8 18 7V9.3C18 9.3 16.1 9.2 15 8.3V13.8C15 16.6 12.9 19 10 19C7.1 19 5 16.6 5 13.8C5 11 7.1 8.6 10 8.6V10.9C8.6 11 7.7 12.2 7.7 13.8C7.7 15.4 8.7 16.5 10 16.5C11.3 16.5 12.3 15.4 12.3 13.8V3H15.3L15.5 4.5Z'
        fill='#69C9D0'
      />
    </svg>
  )
}
