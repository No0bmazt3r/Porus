import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PushSubscriptionManager } from './push-subscription-manager'

interface PlannerHeaderProps {
  view: 'month' | 'week' | 'failed'
  setView: (view: 'month' | 'week' | 'failed') => void
  setShowNewPost: (show: boolean) => void
}

export function PlannerHeader({
  view,
  setView,
  setShowNewPost,
}: PlannerHeaderProps) {
  return (
    <div className='flex items-center justify-between'>
      <div>
        <h1 className='text-2xl font-bold tracking-tight'>Content Planner</h1>
        <p className='text-sm text-muted-foreground'>
          Plan and schedule your social media posts
        </p>
      </div>
      <div className='flex items-center gap-3'>
        <PushSubscriptionManager />
        <Tabs
          value={view}
          onValueChange={(v) => setView(v as 'month' | 'week' | 'failed')}
        >
          <TabsList>
            <TabsTrigger value='month'>Month</TabsTrigger>
            <TabsTrigger value='week'>Week</TabsTrigger>
            <TabsTrigger value='failed'>Failed</TabsTrigger>
          </TabsList>
        </Tabs>
        <Button onClick={() => setShowNewPost(true)} className='gap-2'>
          <Plus className='size-4' /> New Post
        </Button>
      </div>
    </div>
  )
}
