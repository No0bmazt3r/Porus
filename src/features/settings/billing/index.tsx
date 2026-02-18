import { useState } from 'react'
import { Separator } from '@/components/ui/separator'
import { CurrentPlanBanner } from './components/current-plan-banner'
import { PricingTiers } from './components/pricing-tiers'
import { FeatureComparison } from './components/feature-comparison'
import { PaymentMethod } from './components/payment-method'
import { BillingHistory } from './components/billing-history'
import { EnterpriseCta } from './components/enterprise-cta'

export function SettingsBilling() {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly')

  return (
    <div className='flex flex-1 flex-col w-full'>
      <div className='flex-none'>
        <h3 className='text-lg font-medium'>Billing / Upgrade</h3>
        <p className='text-sm text-muted-foreground'>
          Manage your plan, payment method, and billing history.
        </p>
      </div>
      <Separator className='my-4 flex-none' />
      <div className='space-y-8 overflow-auto pb-8'>
        {/* Current Plan Banner */}
        <CurrentPlanBanner />

        {/* Pricing Tiers */}
        <PricingTiers billing={billing} onBillingChange={setBilling} />

        {/* Feature Comparison Table */}
        <FeatureComparison />

        {/* Payment Method & Billing History Row */}
        <div className='grid gap-6 md:grid-cols-2'>
          <PaymentMethod />
          <BillingHistory />
        </div>

        {/* Enterprise CTA */}
        <EnterpriseCta />
      </div>
    </div>
  )
}
