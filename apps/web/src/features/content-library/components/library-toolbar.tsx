import { CalendarDays, LayoutGrid, List, Trash2, Grid3x3, Rows3 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { PlatformFilter, StatusFilter, ViewMode } from '../types'

interface LibraryToolbarProps {
  filterStatus: StatusFilter
  setFilterStatus: (status: StatusFilter) => void
  filterPlatform: PlatformFilter
  setFilterPlatform: (platform: PlatformFilter) => void
  viewMode: ViewMode
  setViewMode: (mode: ViewMode) => void
  selected: string[]
  onOpenPlanner: () => void
  onScheduleSelected: () => void
  onDeleteSelected: () => void
  isDeleting: boolean
}

export function LibraryToolbar({
  filterStatus,
  setFilterStatus,
  filterPlatform,
  setFilterPlatform,
  viewMode,
  setViewMode,
  selected,
  onOpenPlanner,
  onScheduleSelected,
  onDeleteSelected,
  isDeleting,
}: LibraryToolbarProps) {
  return (
    <div className='flex items-center justify-between'>
      <div className='flex items-center gap-3'>
        {/* Status Filter */}
        <Tabs
          value={filterStatus}
          onValueChange={(v) => setFilterStatus(v as StatusFilter)}
        >
          <TabsList>
            <TabsTrigger value='All'>All</TabsTrigger>
            <TabsTrigger value='Draft'>Draft</TabsTrigger>
            <TabsTrigger value='Scheduled'>Scheduled</TabsTrigger>
            <TabsTrigger value='Posted'>Posted</TabsTrigger>
            <TabsTrigger value='Failed'>Failed</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Platform Filter */}
        <Select
          value={filterPlatform}
          onValueChange={(v) => setFilterPlatform(v as PlatformFilter)}
        >
          <SelectTrigger className='w-36'>
            <SelectValue placeholder='All Platforms' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='All'>All Platforms</SelectItem>
            <SelectItem value='Instagram'>Instagram</SelectItem>
            <SelectItem value='TikTok'>TikTok</SelectItem>
            <SelectItem value='LinkedIn'>LinkedIn</SelectItem>
            <SelectItem value='Twitter'>Twitter</SelectItem>
            <SelectItem value='Facebook'>Facebook</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className='flex items-center gap-3'>
        <Button variant='outline' size='sm' className='gap-2' onClick={onOpenPlanner}>
          <CalendarDays className='size-4' /> Planner
        </Button>

        {/* Batch Actions */}
        {selected.length > 0 && (
          <div className='flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2'>
            <span className='text-xs font-medium text-primary'>
              {selected.length} selected
            </span>
            <Button
              variant='ghost'
              size='sm'
              onClick={onScheduleSelected}
              className='h-auto border-l border-primary/20 p-0 pl-2 text-xs text-primary'
            >
              Schedule
            </Button>
            <Button
              variant='ghost'
              size='sm'
              onClick={onDeleteSelected}
              disabled={isDeleting}
              className='h-auto gap-1 border-l border-primary/20 p-0 pl-2 text-xs text-destructive'
            >
              <Trash2 className='size-3' /> Delete
            </Button>
          </div>
        )}

        {/* View Toggle */}
        <Tabs
          value={viewMode}
          onValueChange={(v) => setViewMode(v as ViewMode)}
        >
          <TabsList>
            <TabsTrigger value='grid' title='Grid View' className='px-2'>
              <Grid3x3 className='size-4' />
            </TabsTrigger>
            <TabsTrigger value='large' title='Large View' className='px-2'>
              <LayoutGrid className='size-4' />
            </TabsTrigger>
            <TabsTrigger value='list' title='List View' className='px-2'>
              <Rows3 className='size-4' />
            </TabsTrigger>
            <TabsTrigger value='table' title='Table View' className='px-2'>
              <List className='size-4' />
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </div>
  )
}
