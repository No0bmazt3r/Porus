import { Check, X } from 'lucide-react'
import { Logo } from '@/assets/logo'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { type Tier } from '../data/tiers'

type PricingCardProps = {
  tier: Tier
  billing: 'monthly' | 'yearly'
}

export function PricingCard({ tier, billing }: PricingCardProps) {
  const price =
    tier.id === 'enterprise'
      ? 'Custom'
      : billing === 'monthly'
        ? tier.price.monthly
        : tier.price.yearly
  const period = tier.id === 'enterprise' ? '' : '/ monthly'

  return (
    <div
      className={cn(
        'relative flex flex-col rounded-xl border bg-card p-6',
        tier.highlighted && 'border-primary ring-2 ring-primary/20'
      )}
    >
      {/* Recommended Badge */}
      {tier.badge && (
        <Badge className='absolute -top-3 left-1/2 -translate-x-1/2 bg-primary px-3 py-1'>
          {tier.badge}
        </Badge>
      )}

      {/* Plan Name & Description */}
      <div className='mb-4 text-center'>
        <h3 className='text-lg font-semibold'>{tier.name}</h3>
        <p className='mt-1 text-sm text-muted-foreground'>{tier.description}</p>
      </div>

      {/* Logo Illustration */}
      <div className='mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-muted'>
        <Logo className='size-12' />
      </div>

      {/* Price */}
      <div className='mb-6 text-center'>
        <span className='text-4xl font-bold'>{price}</span>
        {period && (
          <span className='ml-1 text-sm text-muted-foreground'>{period}</span>
        )}
      </div>

      {/* CTA Button */}
      <Button
        variant={tier.highlighted ? 'default' : 'outline'}
        className='mb-6 w-full'
        disabled={tier.isCurrent}
      >
        {tier.isCurrent
          ? 'Current Plan'
          : tier.id === 'enterprise'
            ? 'Contact Sales'
            : 'Get started'}
      </Button>

      <Separator className='mb-4' />

      {/* Overview */}
      <div className='mb-4'>
        <p className='mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
          Overview
        </p>
        <p className='text-sm'>{tier.overview}</p>
      </div>

      <Separator className='mb-4' />

      {/* Highlights */}
      <div>
        <p className='mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
          Highlights
        </p>
        <ul className='space-y-2'>
          {tier.features.map((feature, i) => (
            <li key={i} className='flex items-center gap-2 text-sm'>
              <Check className='size-4 shrink-0 text-primary' />
              <span>{feature}</span>
            </li>
          ))}
          {tier.locked.map((feature, i) => (
            <li
              key={`locked-${i}`}
              className='flex items-center gap-2 text-sm text-muted-foreground'
            >
              <X className='size-4 shrink-0' />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
