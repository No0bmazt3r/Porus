import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function IconZapier({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 24 24'
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      className={cn(className)}
      {...props}
    >
      <rect width='24' height='24' rx='6' fill='#FF4A00' />
      <path d='M12 4L14.5 9H20L15.5 12.5L17.5 18L12 14.5L6.5 18L8.5 12.5L4 9H9.5L12 4Z' fill='#ffffff' />
    </svg>
  )
}
