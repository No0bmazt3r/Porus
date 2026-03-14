import { useState } from 'react'
import { Package } from 'lucide-react'
import { type App } from './types'

interface IntegrationIconProps {
  app: App
  className?: string
}

export function IntegrationIcon({ app, className }: IntegrationIconProps) {
  const [hasImageError, setHasImageError] = useState(false)

  if (app.iconUrl && !hasImageError) {
    return (
      <img
        src={app.iconUrl}
        alt={app.name}
        className={className ?? 'size-full object-contain'}
        loading='lazy'
        onError={() => setHasImageError(true)}
      />
    )
  }

  return <Package size={18} />
}
