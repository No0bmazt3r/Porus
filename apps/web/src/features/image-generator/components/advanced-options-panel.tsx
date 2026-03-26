import { Info } from 'lucide-react'
import { CollapsibleContent } from '@/components/ui/collapsible'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import type { Quality } from '../types'
import type { UserPlan } from '@/lib/user-plan'

// Re-export UserPlan so callers don't need a second import
export type { UserPlan }

interface AdvancedOptionsPanelProps {
  quality: Quality
  count: 1 | 2 | 4
  userPlan: UserPlan
  onQualityChange: (q: Quality) => void
  onCountChange: (c: 1 | 2 | 4) => void
  disabled?: boolean
}

export function AdvancedOptionsPanel({
  quality,
  count,
  userPlan,
  onQualityChange,
  onCountChange,
  disabled,
}: AdvancedOptionsPanelProps) {
  const canUseHigh = userPlan === 'pro' || userPlan === 'enterprise'
  const canUseUltra = userPlan === 'enterprise'
  const canUseMultiple = userPlan !== 'free'

  return (
    <CollapsibleContent>
      <div className='mt-3 rounded-lg border bg-muted/30 p-4'>
        <div className='grid gap-4 sm:grid-cols-2'>
          {/* Quality */}
          <div className='space-y-2'>
            <div className='flex items-center gap-1.5'>
              <Label className='text-xs'>Quality</Label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className='size-3 text-muted-foreground' />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className='text-xs'>Higher quality uses more credits per image</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <Select
              value={quality}
              onValueChange={(v) => onQualityChange(v as Quality)}
              disabled={disabled}
            >
              <SelectTrigger className='h-8'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='standard'>Standard (1 credit)</SelectItem>
                <SelectItem value='high' disabled={!canUseHigh}>
                  High (2 credits){!canUseHigh ? ' — Pro only' : ''}
                </SelectItem>
                <SelectItem value='ultra' disabled={!canUseUltra}>
                  Ultra (4 credits){!canUseUltra ? ' — Enterprise only' : ''}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Image count */}
          <div className='space-y-2'>
            <Label className='text-xs'>Number of Images</Label>
            <Select
              value={String(count)}
              onValueChange={(v) => onCountChange(Number(v) as 1 | 2 | 4)}
              disabled={disabled}
            >
              <SelectTrigger className='h-8'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='1'>1 image (×1 credits)</SelectItem>
                <SelectItem value='2' disabled={!canUseMultiple}>
                  2 images (×2 credits){!canUseMultiple ? ' — Pro only' : ''}
                </SelectItem>
                <SelectItem value='4' disabled={!canUseMultiple}>
                  4 images (×4 credits){!canUseMultiple ? ' — Pro only' : ''}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </CollapsibleContent>
  )
}
