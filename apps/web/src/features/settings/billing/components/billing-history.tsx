import { Download } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { billingHistory, type BillingRecord } from '../data/billing-history'

function getStatusBadgeVariant(status: BillingRecord['status']) {
  switch (status) {
    case 'Active':
    case 'Paid':
      return 'outline'
    case 'Pending':
      return 'secondary'
    case 'Failed':
      return 'destructive'
  }
}

export function BillingHistory() {
  return (
    <Card>
      <CardHeader className='flex-row items-center justify-between space-y-0'>
        <CardTitle className='text-base'>Billing History</CardTitle>
        <Button variant='outline' size='sm' className='gap-1.5'>
          <Download className='size-4' />
          Export
        </Button>
      </CardHeader>
      <CardContent className='space-y-3'>
        {billingHistory.map((item, i) => (
          <div
            key={i}
            className='flex items-center justify-between border-b py-2 last:border-0'
          >
            <div>
              <p className='text-sm font-medium'>{item.description}</p>
              <p className='text-xs text-muted-foreground'>{item.date}</p>
            </div>
            <div className='text-right'>
              <p className='text-sm font-semibold'>{item.amount}</p>
              <Badge
                variant={getStatusBadgeVariant(item.status)}
                className={
                  item.status === 'Active' || item.status === 'Paid'
                    ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-400'
                    : ''
                }
              >
                {item.status}
              </Badge>
            </div>
          </div>
        ))}
        <p className='text-xs text-muted-foreground'>
          Invoices will appear here once you upgrade.
        </p>
      </CardContent>
    </Card>
  )
}
