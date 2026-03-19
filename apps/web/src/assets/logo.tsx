import { cn } from '@/lib/utils'
import { useTheme } from '@/context/theme-provider'

interface LogoProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  className?: string
}

export function Logo({ className, ...props }: LogoProps) {
  const { resolvedTheme } = useTheme()

  // favicon_light.png is the light-colored logo for Dark Theme
  // favicon.png is the dark-colored logo for Light Theme
  const logoSrc =
    resolvedTheme === 'dark'
      ? '/images/favicon_light.png'
      : '/images/favicon.png'

  return (
    <img
      src={logoSrc}
      alt='Porus AI'
      className={cn('object-contain', className || 'size-8')}
      {...props}
    />
  )
}
