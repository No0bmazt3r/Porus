export type BillingRecord = {
  date: string
  description: string
  amount: string
  status: 'Active' | 'Paid' | 'Pending' | 'Failed'
}

export const billingHistory: BillingRecord[] = [
  {
    date: 'Jan 1, 2025',
    description: 'Free Plan',
    amount: '$0.00',
    status: 'Active',
  },
]
