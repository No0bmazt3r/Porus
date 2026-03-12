import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function IconTwitter({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 24 24'
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      className={cn(className)}
      {...props}
    >
      <rect width='24' height='24' rx='6' fill='#000000' />
      <path
        d='M18 5H15.5L12 9.5L8.8 5H5L9.8 11.5L5 19H7.5L11.5 14L15 19H19L13.8 12L18 5ZM15.5 17.5L7 6.5H8.5L17 17.5H15.5Z'
        fill='#ffffff'
      />
    </svg>
  )
}
