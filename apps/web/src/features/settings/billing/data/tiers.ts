export type Tier = {
  id: string
  name: string
  badge: string | null
  price: { monthly: string; yearly: string }
  description: string
  isCurrent: boolean
  highlighted: boolean
  overview: string
  features: string[]
  locked: string[]
}

export const tiers: Tier[] = [
  {
    id: 'free',
    name: 'Free',
    badge: null,
    price: { monthly: '$0', yearly: '$0' },
    description: 'For individuals exploring the platform',
    isCurrent: true,
    highlighted: false,
    overview: '3 social accounts',
    features: [
      'Basic analytics (7-day window)',
      '10 scheduled posts/month',
      'Porus Pulse (5 queries/month)',
      'Porus Canvas (10 images/month)',
      'Content Library (500MB storage)',
    ],
    locked: ['Porus Motion', 'Advanced Reports', 'Priority Support'],
  },
  {
    id: 'pro',
    name: 'Pro',
    badge: 'Recommended',
    price: { monthly: '$--', yearly: '$--' },
    description: 'For creators and growing businesses',
    isCurrent: false,
    highlighted: true,
    overview: '10 social accounts',
    features: [
      'Full analytics (90-day window)',
      'Unlimited scheduled posts',
      'Porus Pulse (unlimited)',
      'Porus Canvas (unlimited)',
      'Porus Motion (Pro)',
      'Advanced Reports + export',
      'Priority email support',
    ],
    locked: [],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    badge: null,
    price: { monthly: 'Custom', yearly: 'Custom' },
    description: 'For agencies and enterprise teams',
    isCurrent: false,
    highlighted: false,
    overview: 'Unlimited accounts',
    features: [
      'Custom analytics + date range',
      'Unlimited everything',
      'Dedicated Account Manager',
      '24/7 phone + chat support',
      '99.9% Uptime SLA',
      'SSO / Audit Logs',
      'Custom API access',
    ],
    locked: [],
  },
]

export const featureComparison = [
  { feature: 'Social Accounts', free: '3', pro: '10', enterprise: 'Unlimited' },
  {
    feature: 'Scheduled Posts/mo',
    free: '10',
    pro: 'Unlimited',
    enterprise: 'Unlimited',
  },
  {
    feature: 'Analytics Window',
    free: '7 days',
    pro: '90 days',
    enterprise: 'Custom',
  },
  {
    feature: 'Porus Pulse Queries',
    free: '5/mo',
    pro: 'Unlimited',
    enterprise: 'Unlimited',
  },
  {
    feature: 'Porus Canvas',
    free: '10/mo',
    pro: 'Unlimited',
    enterprise: 'Unlimited',
  },
  { feature: 'Porus Motion', free: '✗', pro: '✓', enterprise: '✓' },
  { feature: 'PDF/CSV Reports', free: '✗', pro: '✓', enterprise: '✓' },
  { feature: 'Storage', free: '500MB', pro: '10GB', enterprise: 'Unlimited' },
  {
    feature: 'Support',
    free: 'Community',
    pro: 'Priority Email',
    enterprise: '24/7 Dedicated',
  },
  { feature: 'Uptime SLA', free: '—', pro: '99%', enterprise: '99.9%' },
  { feature: 'SSO / Audit Logs', free: '✗', pro: '✗', enterprise: '✓' },
  { feature: 'Custom API Access', free: '✗', pro: '✗', enterprise: '✓' },
  { feature: 'Account Manager', free: '✗', pro: '✗', enterprise: '✓' },
]
