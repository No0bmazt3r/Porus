import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function IconPinterest({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 24 24'
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      className={cn(className)}
      {...props}
    >
      <rect width='24' height='24' rx='6' fill='#E60023' />
      <path
        d='M12 3C7 3 4 6.5 4 10C4 12.5 5.3 14.5 7.3 15.3C7.3 15 7.3 14.5 7.4 14.1C7.6 13.3 8.5 9.8 8.5 9.8C8.5 9.8 8.2 9.2 8.2 8.3C8.2 7 8.9 6 9.8 6C10.6 6 11 6.6 11 7.3C11 8.1 10.5 9.3 10.2 10.4C10 11.3 10.6 12.1 11.5 12.1C13.1 12.1 14 10.2 14 7.9C14 6 12.7 4.8 11 4.8C8.9 4.8 7.5 6.3 7.5 8.2C7.5 8.9 7.8 9.7 8.1 10.1C8.2 10.2 8.2 10.3 8.1 10.4L7.8 11.5C7.8 11.7 7.6 11.7 7.5 11.6C6.2 11 5.5 9.4 5.5 8.1C5.5 5.5 7.5 3.1 11.3 3.1C14.4 3.1 16.8 5.3 16.8 8.2C16.8 11.3 14.9 13.7 12.3 13.7C11.3 13.7 10.4 13.2 10.1 12.6L9.5 14.8C9.3 15.6 8.7 16.6 8.3 17.2C9.2 17.5 10.1 17.6 11 17.6C15.4 17.6 19 14 19 9.6C19 6.4 17 3 12 3Z'
        fill='#fff'
      />
    </svg>
  )
}
