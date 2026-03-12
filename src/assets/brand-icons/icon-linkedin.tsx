import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function IconLinkedin({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 24 24'
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      className={cn(className)}
      {...props}
    >
      <rect width='24' height='24' rx='5' fill='#0A66C2' />
      <path
        d='M7 9.5H5V18H7V9.5ZM6 8.5C5.4 8.5 5 8 5 7.5C5 7 5.4 6.5 6 6.5C6.6 6.5 7 7 7 7.5C7 8 6.6 8.5 6 8.5ZM19 18H17V13.5C17 12.3 16.3 12 15.8 12C15.3 12 14 12.4 14 13.5V18H12V9.5H14V10.4C14.5 9.7 15.3 9.3 16.2 9.3C17.8 9.3 19 10.4 19 13V18Z'
        fill='#fff'
      />
    </svg>
  )
}
