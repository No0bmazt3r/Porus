import { cn } from '@/lib/utils'
import { useTheme } from '@/context/theme-provider'

interface LogoProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  className?: string
}

export function Logo({ className, ...props }: LogoProps) {
  const { resolvedTheme } = useTheme()
  const logoSrc =
    resolvedTheme === 'dark'
      ? '/images/favicon_light.png'
      : '/images/favicon.png'

  return (
    <img
      src={logoSrc}
      alt='Porus AI'
      className={cn('size-6', className)}
      {...props}
    />
  )
}
