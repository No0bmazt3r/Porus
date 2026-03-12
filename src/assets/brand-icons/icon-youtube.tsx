import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function IconYoutube({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 24 24'
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      className={cn(className)}
      {...props}
    >
      <rect width='24' height='24' rx='5' fill='#FF0000' />
      <path d='M9.5 8.5V15.5L16 12L9.5 8.5Z' fill='#fff' />
    </svg>
  )
}
