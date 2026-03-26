import { formatDistanceToNow } from 'date-fns'
import { Zap, CreditCard, ExternalLink } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { CreditsBalance } from '../types'
import type { UserPlan } from '@/lib/user-plan'

interface CreditsCardProps {
  credits?: CreditsBalance
  userPlan: UserPlan
}

export function CreditsCard({ credits, userPlan }: CreditsCardProps) {
  if (userPlan === 'enterprise') return <EnterpriseCard credits={credits} />
  if (userPlan === 'pro') return <ProCard credits={credits} />
  return <FreeCard credits={credits} />
}

function EnterpriseCard({ credits }: { credits?: CreditsBalance }) {
  return (
    <Card className='mt-4 bg-gradient-to-br from-violet-500/10 to-purple-500/10 dark:from-violet-500/20 dark:to-purple-500/20'>
      <CardContent className='p-4'>
        <IconBadge icon={Zap} color='bg-violet-500' />
        <h3 className='font-semibold'>Enterprise Plan</h3>
        {credits && (
          <p className='mt-1 text-xs text-muted-foreground'>{credits.balance} credits remaining this month.</p>
        )}
        <Button variant='outline' className='mt-3 w-full gap-2' size='sm' asChild>
          <a href='mailto:sales@porus.ai'>
            <ExternalLink className='size-3' />
            Contact sales
          </a>
        </Button>
      </CardContent>
    </Card>
  )
}

function ProCard({ credits }: { credits?: CreditsBalance }) {
  return (
    <Card className='mt-4 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 dark:from-blue-500/20 dark:to-cyan-500/20'>
      <CardContent className='p-4'>
        <IconBadge icon={CreditCard} color='bg-blue-500' />
        <h3 className='font-semibold'>
          {credits ? `${credits.balance} credits left` : 'Pro Plan'}
        </h3>
        {credits && (
          <p className='mt-1 text-xs text-muted-foreground'>
            Resets {formatDistanceToNow(new Date(credits.nextResetAt), { addSuffix: true })}
          </p>
        )}
        <Button className='mt-3 w-full gap-2' size='sm' asChild>
          <Link to='/settings/billing'>
            <CreditCard className='size-3' />
            Purchase add-on credits
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

function FreeCard({ credits }: { credits?: CreditsBalance }) {
  return (
    <Card className='mt-4 bg-gradient-to-br from-violet-500/10 to-purple-500/10 dark:from-violet-500/20 dark:to-purple-500/20'>
      <CardContent className='p-4'>
        <IconBadge icon={Zap} color='bg-violet-500' />
        <h3 className='font-semibold'>
          {credits ? `${credits.balance} / 10 credits left` : 'Running low?'}
        </h3>
        <p className='mt-1 text-xs text-muted-foreground'>
          {credits && credits.balance <= 3
            ? "Almost out. Pro gives you 100 credits a month, better quality, and up to 4 images at once."
            : "Pro gives you 100 credits a month, better quality, and up to 4 images at once."}
        </p>
        <Button className='mt-3 w-full gap-2' size='sm' asChild>
          <Link to='/settings/billing'>
            <Zap className='size-3' />
            Go Pro
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

function IconBadge({ icon: Icon, color }: { icon: React.ElementType; color: string }) {
  return (
    <div className={`mb-2 flex size-8 items-center justify-center rounded-lg ${color}`}>
      <Icon className='size-4 text-white' />
    </div>
  )
}
