import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function IconFacebook({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 24 24'
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      className={cn(className)}
      {...props}
    >
      <rect width='24' height='24' rx='6' fill='#1877F2' />
      <path
        d='M15.5 8H13.5C13.2 8 13 8.2 13 8.5V10.5H15.5L15.1 13H13V20H10.5V13H9V10.5H10.5V8.5C10.5 6.6 11.9 5 13.8 5H15.5V8Z'
        fill='#fff'
      />
    </svg>
  )
}
