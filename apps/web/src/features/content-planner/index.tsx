import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import { CalendarGrid } from './components/calendar-grid'
import { NewPostDialog } from './components/new-post-dialog'
import { PlannerHeader } from './components/planner-header'
import { SidePanel } from './components/side-panel'
import { useContentPlanner } from './hooks/use-content-planner'

export function ContentPlanner() {
  const {
    view,
    setView,
    currentMonth,
    setCurrentMonth,
    selectedDate,
    setSelectedDate,
    showNewPost,
    setShowNewPost,
    posts,
    draftItems,
    isScheduling,
    isCancelling,
    schedulePost,
    cancelPost,
  } = useContentPlanner()

  return (
    <>
      <Header>
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>

      <Main>
        <PlannerHeader
          view={view}
          setView={setView}
          setShowNewPost={setShowNewPost}
        />

        {/* Calendar + Side Panel */}
        <div className='mt-6 flex gap-5'>
          <CalendarGrid
            posts={posts}
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
          <SidePanel
            posts={posts}
            selectedDate={selectedDate}
            currentMonth={currentMonth}
            onNewPost={() => setShowNewPost(true)}
            onCancelPost={(postId) => void cancelPost(postId)}
            isCancelling={isCancelling}
          />
        </div>
      </Main>

      <NewPostDialog
        open={showNewPost}
        onOpenChange={setShowNewPost}
        initialDate={selectedDate}
        draftItems={draftItems}
        onSchedule={schedulePost}
        isScheduling={isScheduling}
      />
    </>
  )
}
