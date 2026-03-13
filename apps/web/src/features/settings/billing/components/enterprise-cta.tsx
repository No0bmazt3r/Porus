import { Crown, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export function EnterpriseCta() {
  return (
    <Card className='border-0 bg-foreground text-background'>
      <CardContent className='flex items-center justify-between py-6'>
        <div className='flex items-center gap-4'>
          <div className='flex size-12 items-center justify-center rounded-xl bg-muted/20'>
            <Crown className='size-5' />
          </div>
          <div>
            <p className='text-lg font-semibold'>Need a custom plan?</p>
            <p className='mt-0.5 text-sm opacity-70'>
              Get dedicated support, custom integrations, and enterprise-grade
              SLAs tailored to your team.
            </p>
          </div>
        </div>
        <Button variant='secondary' className='shrink-0 gap-2'>
          Contact Sales
          <ArrowRight className='size-4' />
        </Button>
      </CardContent>
    </Card>
  )
}
