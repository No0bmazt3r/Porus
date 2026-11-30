import { ShieldCheck, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function PaymentMethod() {
  return (
    <Card>
      <CardHeader className='flex-row items-center justify-between space-y-0'>
        <CardTitle className='text-base'>Payment Method</CardTitle>
        <Button variant='outline' size='sm' className='gap-1.5'>
          <Plus className='size-4' />
          Add Card
        </Button>
      </CardHeader>
      <CardContent className='space-y-3'>
        <div className='flex items-center gap-4 rounded-xl border bg-muted/50 p-4'>
          <div className='flex size-10 items-center justify-center rounded bg-muted text-xs font-semibold text-muted-foreground'>
            CARD
          </div>
          <div>
            <p className='text-sm text-muted-foreground italic'>
              No payment method added
            </p>
            <p className='mt-0.5 text-xs text-muted-foreground'>
              Required to upgrade your plan
            </p>
          </div>
        </div>
        <p className='flex items-center gap-1.5 text-xs text-muted-foreground'>
          <ShieldCheck className='size-4' />
          Payments are secured and encrypted via Stripe.
        </p>
      </CardContent>
    </Card>
  )
}
