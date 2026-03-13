import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  format,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { scheduledPosts } from '../data/scheduled-posts'
import { type ScheduledPost, platformColors } from '../types/index'

// Corrected import

type CalendarGridProps = {
  currentMonth: Date
  onMonthChange: (date: Date) => void
  selectedDate: Date | null
  onSelectDate: (date: Date) => void
}

export function CalendarGrid({
  currentMonth,
  onMonthChange,
  selectedDate,
  onSelectDate,
}: CalendarGridProps) {
  const getDayPosts = (date: Date): ScheduledPost[] =>
    scheduledPosts.filter((p) => isSameDay(p.date, date))

  // Build calendar grid - always start on Monday
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })

  const days: Date[] = []
  let day = calendarStart
  while (day <= calendarEnd) {
    days.push(day)
    day = addDays(day, 1)
  }

  const dayHeaders = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  return (
    <Card className='flex-1 overflow-hidden'>
      {/* Month Nav */}
      <CardHeader className='flex-row items-center justify-between space-y-0 border-b'>
        <CardTitle className='text-lg'>
          {format(currentMonth, 'MMMM yyyy')}
        </CardTitle>
        <div className='flex gap-1'>
          <Button
            variant='outline'
            size='icon'
            className='size-8'
            onClick={() => onMonthChange(subMonths(currentMonth, 1))}
          >
            <ChevronLeft className='size-4' />
          </Button>
          <Button
            variant='outline'
            size='sm'
            className='px-3'
            onClick={() => onMonthChange(new Date())}
          >
            Today
          </Button>
          <Button
            variant='outline'
            size='icon'
            className='size-8'
            onClick={() => onMonthChange(addMonths(currentMonth, 1))}
          >
            <ChevronRight className='size-4' />
          </Button>
        </div>
      </CardHeader>

      <CardContent className='p-0'>
        {/* Day Headers */}
        <div className='grid grid-cols-7 border-b'>
          {dayHeaders.map((d) => (
            <div
              key={d}
              className='py-2.5 text-center text-xs font-semibold tracking-wider text-muted-foreground uppercase'
            >
              {d}
            </div>
          ))}
        </div>

        {/* Cells */}
        <div className='grid grid-cols-7'>
          {days.map((date, i) => {
            const posts = getDayPosts(date)
            const isSelected = selectedDate && isSameDay(date, selectedDate)
            const isTodayDate = isToday(date)
            const isCurrentMonth = isSameMonth(date, currentMonth)
            return (
              <div
                key={i}
                onClick={() => onSelectDate(date)}
                className={cn(
                  'min-h-[90px] cursor-pointer border-r border-b p-2 transition-colors last:border-r-0',
                  !isCurrentMonth && 'bg-muted/30 text-muted-foreground',
                  isCurrentMonth && 'hover:bg-accent/50',
                  isSelected && 'bg-accent'
                )}
              >
                <div
                  className={cn(
                    'mb-1 flex size-7 items-center justify-center rounded-full text-sm font-medium transition-colors',
                    isTodayDate && 'bg-primary text-primary-foreground',
                    isSelected && !isTodayDate && 'bg-primary/20 text-primary',
                    !isTodayDate &&
                      !isSelected &&
                      isCurrentMonth &&
                      'text-foreground'
                  )}
                >
                  {format(date, 'd')}
                </div>
                <div className='space-y-0.5'>
                  {posts.slice(0, 2).map((p) => (
                    <div
                      key={p.id}
                      className={cn(
                        'truncate rounded border-l-2 bg-card px-1.5 py-0.5 text-xs text-muted-foreground shadow-sm',
                        platformColors[p.platform]
                      )}
                    >
                      {p.title}
                    </div>
                  ))}
                  {posts.length > 2 && (
                    <div className='pl-1 text-xs font-medium text-primary'>
                      +{posts.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
