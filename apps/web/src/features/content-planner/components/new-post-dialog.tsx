import { useState } from 'react'
import { format } from 'date-fns'
import { CalendarIcon, Image, Video, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Dialog,
  DialogContent,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

type DraftLibraryItem = {
  id: string
  title: string
  caption: string
  type: 'image' | 'video'
  thumbnailUrl?: string | null
}

type NewPostDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialDate?: Date | null
  initialLibraryItemId?: string | null
  draftItems: DraftLibraryItem[]
  onSchedule: (payload: {
    libraryItemId: string
    date: Date
    timeLabel: string
    captionOverride?: string
  }) => Promise<void>
  isScheduling: boolean
}

const timeSlots = [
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
]

export function NewPostDialog({
  open,
  onOpenChange,
  initialDate,
  initialLibraryItemId,
  draftItems,
  onSchedule,
  isScheduling,
}: NewPostDialogProps) {
  const initialSelectedItem =
    (initialLibraryItemId
      ? draftItems.find((item) => item.id === initialLibraryItemId)
      : null) ?? null

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    initialDate ?? new Date()
  )
  const [selectedTime, setSelectedTime] = useState<string>('09:00 AM')
  const [selectedPlatform, setSelectedPlatform] = useState<string>('Instagram')
  const [selectedLibraryItem, setSelectedLibraryItem] = useState<string | null>(
    initialSelectedItem?.id ?? null
  )
  const [caption, setCaption] = useState(initialSelectedItem?.caption ?? '')

  const handleSchedule = async () => {
    if (!selectedDate || !selectedLibraryItem) {
      return
    }

    await onSchedule({
      libraryItemId: selectedLibraryItem,
      date: selectedDate,
      timeLabel: selectedTime,
      captionOverride: caption,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-lg'>
        <DialogHeader>
          <DialogTitle>Schedule New Post</DialogTitle>
        </DialogHeader>
        <div className='space-y-4'>
          {/* Library Selection */}
          <div className='space-y-2'>
            <Label>Select from Library</Label>
            <ScrollArea className='h-40 rounded-lg border'>
              <div className='space-y-1 p-2'>
                {draftItems.length > 0 ? (
                  draftItems.map((item) => (
                    <LibraryItemOption
                      key={item.id}
                      item={item}
                      selected={selectedLibraryItem === item.id}
                      onSelect={() => {
                        setSelectedLibraryItem(item.id)
                        setCaption(item.caption)
                      }}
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

          {/* Platform */}
          <div className='space-y-2'>
            <Label>Select Platform</Label>
            <Select
              value={selectedPlatform}
              onValueChange={setSelectedPlatform}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='Instagram'>Instagram</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date and Time */}
          <div className='grid grid-cols-2 gap-3'>
            <div className='space-y-2'>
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
            <div className='space-y-2'>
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
                Immediate scheduling is allowed. Past or near-now times publish right away.
              </p>
            </div>
          </div>

          {/* Caption */}
          <div className='space-y-2'>
            <Label>Caption</Label>
            <Textarea
              rows={3}
              placeholder='Write your caption here...'
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />
          </div>
        </div>

        <div className='mt-4 flex gap-3'>
          <Button
            variant='outline'
            className='flex-1'
            disabled={isScheduling}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            className='flex-1'
            disabled={isScheduling || !selectedDate || !selectedLibraryItem}
            onClick={() => void handleSchedule()}
          >
            {isScheduling ? 'Scheduling...' : 'Schedule Post'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

type LibraryItemOptionProps = {
  item: DraftLibraryItem
  selected: boolean
  onSelect: () => void
}

function LibraryItemOption({
  item,
  selected,
  onSelect,
}: LibraryItemOptionProps) {
  const showImageThumb = item.type === 'image' && Boolean(item.thumbnailUrl)

  return (
    <div
      onClick={onSelect}
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-lg border p-2.5 transition-colors',
        selected
          ? 'border-primary bg-primary/5'
          : 'border-transparent hover:bg-muted/50'
      )}
    >
      {showImageThumb ? (
        <img
          src={item.thumbnailUrl ?? undefined}
          alt={item.title}
          className='size-10 shrink-0 rounded-lg object-cover'
        />
      ) : (
        <div className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground'>
          {item.type === 'video' ? (
            <Video className='size-4' />
          ) : (
            <Image className='size-4' />
          )}
        </div>
      )}
      <div className='min-w-0 flex-1'>
        <p className='truncate text-sm font-medium'>{item.title}</p>
        <p className='truncate text-xs text-muted-foreground'>{item.caption}</p>
      </div>
      {selected && (
        <div className='flex size-5 shrink-0 items-center justify-center rounded-full bg-primary'>
          <Check className='size-3 text-primary-foreground' />
        </div>
      )}
    </div>
  )
}
