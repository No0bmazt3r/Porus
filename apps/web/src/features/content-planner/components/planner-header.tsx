import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface PlannerHeaderProps {
  view: 'month' | 'week'
  setView: (view: 'month' | 'week') => void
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
        <Tabs
          value={view}
          onValueChange={(v) => setView(v as 'month' | 'week')}
        >
          <TabsList>
            <TabsTrigger value='month'>Month</TabsTrigger>
            <TabsTrigger value='week'>Week</TabsTrigger>
          </TabsList>
        </Tabs>
        <Button onClick={() => setShowNewPost(true)} className='gap-2'>
          <Plus className='size-4' /> New Post
        </Button>
      </div>
    </div>
  )
}
