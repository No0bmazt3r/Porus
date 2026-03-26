import { Wand2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export function VideoPromptBox() {
  return (
    <div className='rounded-xl border bg-card p-4'>
      <label className='mb-2 block text-sm font-medium'>Describe your video</label>
      <Textarea
        disabled
        placeholder='e.g. A product reveal for a sleek wireless headphone, orbiting 360° with soft studio lighting and a dark background…'
        className='mb-3 min-h-[80px] resize-none opacity-50 cursor-not-allowed'
      />
      <div className='flex items-center justify-between gap-3'>
        <p className='text-xs text-muted-foreground'>
          Prompt-to-video generation will be available at launch.
        </p>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span>
                <Button disabled className='gap-2 opacity-50 cursor-not-allowed'>
                  <Wand2 className='size-4' />
                  Generate
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p>Porus Motion is coming soon</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  )
}
