import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function IconBluesky({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 24 24'
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      className={cn(className)}
      {...props}
    >
      <rect width='24' height='24' rx='6' fill='#0085FF' />
      <path
        d='M12 6C10.5 7.5 8.5 10 8.5 12C8.5 13 9 13.8 9.5 14.3C9 15 8 16.5 7.5 17.5H9C9.5 16.5 10.5 15.3 12 14.5C13.5 15.3 14.5 16.5 15 17.5H16.5C16 16.5 15 15 14.5 14.3C15 13.8 15.5 13 15.5 12C15.5 10 13.5 7.5 12 6Z'
        fill='#fff'
      />
    </svg>
  )
}
