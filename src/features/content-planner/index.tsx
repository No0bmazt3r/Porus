import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { CalendarGrid } from './components/calendar-grid'
import { NewPostDialog } from './components/new-post-dialog'
import { SidePanel } from './components/side-panel'

export function ContentPlanner() {
  const [view, setView] = useState<'month' | 'week'>('month')
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date())
  const [showNewPost, setShowNewPost] = useState(false)

  return (
    <>
      <Header>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>

      <Main>
        {/* Page Header */}
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>
              Content Planner
            </h1>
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

        {/* Calendar + Side Panel */}
        <div className='mt-6 flex gap-5'>
          <CalendarGrid
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
          <SidePanel
            selectedDate={selectedDate}
            currentMonth={currentMonth}
            onNewPost={() => setShowNewPost(true)}
          />
        </div>
      </Main>

      <NewPostDialog
        open={showNewPost}
        onOpenChange={setShowNewPost}
        initialDate={selectedDate}
      />
    </>
  )
}
