import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { tiers } from '../data/tiers'
import { PricingCard } from './pricing-card'

type PricingTiersProps = {
  billing: 'monthly' | 'yearly'
  onBillingChange: (value: 'monthly' | 'yearly') => void
}

export function PricingTiers({ billing, onBillingChange }: PricingTiersProps) {
  return (
    <div className='space-y-8'>
      {/* Header with Billing Toggle */}
      <div className='text-center'>
        <h2 className='text-2xl font-semibold md:text-3xl'>Pricing Plans</h2>
        <p className='mt-2 text-muted-foreground'>
          Choose the perfect plan for your needs.
        </p>
        <div className='mt-6 flex items-center justify-center gap-3'>
          <Label htmlFor='billing-switch' className='text-sm'>
            Annual billing
          </Label>
          <Switch
            id='billing-switch'
            checked={billing === 'yearly'}
            onCheckedChange={(checked) =>
              onBillingChange(checked ? 'yearly' : 'monthly')
            }
          />
        </div>
      </div>

      {/* Pricing Cards */}
      <div className='mx-auto grid max-w-5xl gap-6 md:grid-cols-3'>
        {tiers.map((tier) => (
          <PricingCard key={tier.id} tier={tier} billing={billing} />
        ))}
      </div>
    </div>
  )
}
