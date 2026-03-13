import { type SVGProps } from 'react'
import { cn } from '@/lib/utils'

export function IconZapier({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      className={cn('icon icon-tabler icons-tabler-outline icon-tabler-brand-zapier', className)}
      {...props}
    >
      <path stroke='none' d='M0 0h24v24H0z' fill='none' />
      <path d='M8 8l4 -4l4 4' />
      <path d='M12 4v16' />
      <path d='M8 16l4 4l4 -4' />
    </svg>
  )
}
