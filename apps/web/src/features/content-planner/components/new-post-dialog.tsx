import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { LibraryItemOption } from './library-item-option'
import { useNewPostDialogState } from '../hooks/use-new-post-dialog-state'

type DraftLibraryItem = {
  id: string
  title: string
  caption: string
  type: 'image' | 'video'
  thumbnailUrl?: string | null
  assetIds?: string[]
}

type NewPostDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialDate?: Date | null
  initialLibraryItemId?: string | null
  timeZone: string
  platformOptions?: string[]
  draftItems: DraftLibraryItem[]
  onSchedule: (payload: {
    libraryItemId: string
    date: Date
    timeLabel: string
    platform?: string
    hasMusic?: boolean
    captionOverride?: string
  }) => Promise<void>
  isScheduling: boolean
}

const timeSlots = [
  '12:00 AM',
  '01:00 AM',
  '02:00 AM',
  '03:00 AM',
  '04:00 AM',
  '05:00 AM',
  '06:00 AM',
  '07:00 AM',
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
  '08:00 PM',
  '09:00 PM',
  '10:00 PM',
  '11:00 PM',
]

export function NewPostDialog({
  open,
  onOpenChange,
  initialDate,
  initialLibraryItemId,
  timeZone,
  platformOptions = ['Instagram'],
  draftItems,
  onSchedule,
  isScheduling,
}: NewPostDialogProps) {
  const {
    selectedDate,
    setSelectedDate,
    selectedTime,
    setSelectedTime,
    selectedPlatforms,
    togglePlatform,
    selectedLibraryItem,
    hasMusic,
    setHasMusic,
    caption,
    setCaption,
    canSchedule,
    pickLibraryItem,
    handleSchedule,
  } = useNewPostDialogState({
    initialDate,
    initialLibraryItemId,
    draftItems,
    platformOptions,
    onSchedule,
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-lg overflow-x-hidden'>
        <DialogHeader>
          <DialogTitle>Schedule New Post</DialogTitle>
          <DialogDescription>Choose a library item and select a date and time to schedule your post.</DialogDescription>
        </DialogHeader>

        <div className='space-y-4 min-w-0'>
          <div className='space-y-2 min-w-0'>
            <Label>Select from Library</Label>
            <ScrollArea className='h-40 rounded-lg border'>
              <div className='space-y-1 p-2'>
                {draftItems.length > 0 ? (
                  draftItems.map((item) => (
                    <LibraryItemOption
                      key={item.id}
                      item={item}
                      selected={selectedLibraryItem === item.id}
                      onSelect={() => pickLibraryItem(item)}
                    />
                  ))
                ) : (
                  <p className='py-4 text-center text-xs text-muted-foreground'>
                    No draft items in library
                  </p>
                )}
              </div>
            </ScrollArea>
          </div>

          <div className='space-y-2 min-w-0'>
            <Label>Select Platform</Label>
            <div className='space-y-2 rounded-md border p-2'>
              {platformOptions.map((platform) => {
                const checked = selectedPlatforms.includes(platform)
                const platformId = `schedule-platform-${platform.toLowerCase().replace(/\s+/g, '-')}`

                return (
                  <div key={platform} className='flex items-center gap-2'>
                    <Checkbox
                      id={platformId}
                      checked={checked}
                      onCheckedChange={(value) => togglePlatform(platform, value === true)}
                    />
                    <Label htmlFor={platformId}>{platform}</Label>
                  </div>
                )
              })}
            </div>
          </div>

          <div className='grid grid-cols-2 gap-3 min-w-0'>
            <div className='space-y-2 min-w-0'>
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant='outline'
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !selectedDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className='mr-2 size-4' />
                    {selectedDate
                      ? format(selectedDate, 'MMM d, yyyy')
                      : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className='w-auto p-0' align='start'>
                  <Calendar
                    mode='single'
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className='space-y-2 min-w-0'>
              <Label>Time</Label>
              <Select value={selectedTime} onValueChange={setSelectedTime}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((time) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className='text-xs text-muted-foreground'>
                Times are in your local timezone: {timeZone}. Immediate scheduling is allowed.
              </p>
            </div>
          </div>

          <div className='space-y-2 min-w-0'>
            <Label>Caption</Label>
            <Textarea
              rows={3}
              placeholder='Write your caption here...'
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className='w-full resize-y overflow-hidden break-words'
            />
          </div>

          <div className='space-y-2 min-w-0'>
            <div className='flex items-center gap-2'>
              <Checkbox
                id='schedule-music-toggle'
                checked={hasMusic}
                onCheckedChange={(checked) => setHasMusic(checked === true)}
              />
              <Label htmlFor='schedule-music-toggle'>Add music</Label>
            </div>
            {hasMusic ? (
              <div className='rounded-md border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900'>
                Music cannot be auto-published through Instagram API. At scheduled time, we send a
                reminder notification so you can open Instagram, add music, and publish manually.
              </div>
            ) : null}
          </div>
        </div>

        <div className='mt-4 flex w-full gap-3'>
          <Button
            variant='outline'
            className='min-w-0 flex-1'
            disabled={isScheduling}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            className='min-w-0 flex-1'
            disabled={isScheduling || !canSchedule}
            onClick={() => void handleSchedule()}
          >
            {isScheduling ? 'Scheduling...' : hasMusic ? 'Schedule (notify me)' : 'Schedule Post'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
