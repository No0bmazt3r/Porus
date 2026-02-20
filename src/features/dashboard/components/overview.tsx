import { useState } from 'react'
import { AISuggestion } from './ai-suggestion'
import { ConnectedPlatforms } from './connected-platforms'
import { TopStats } from './top-stats'
import { UpcomingPosts } from './upcoming-posts'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { STATS } from '../constants'

export function Overview() {
  const [range, setRange] = useState<'7days' | 'monthly'>('7days')

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h2 className='text-lg font-bold tracking-tight'>Overview</h2>
        <Select
          value={range}
          onValueChange={(value: '7days' | 'monthly') => setRange(value)}
        >
          <SelectTrigger className='w-[160px]'>
            <SelectValue placeholder='Select range' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='7days'>Last 7 days</SelectItem>
            <SelectItem value='monthly'>Monthly</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Top Stats */}
      <TopStats data={STATS[range]} />

      {/* Connected Platforms */}
      <ConnectedPlatforms />

      {/* Bottom Grid */}
      <div className='grid gap-6 lg:grid-cols-2'>
        {/* Next Scheduled Posts */}
        <UpcomingPosts />

        {/* AI Suggestion */}
        <AISuggestion />
      </div>
    </div>
  )
}
