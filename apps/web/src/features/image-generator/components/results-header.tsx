import { Grid3x3, LayoutGrid, List, Rows3, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { type Filter, type ViewMode } from '../types'

interface ResultsHeaderProps {
  filter: Filter
  setFilter: (filter: Filter) => void
  selected: string[]
  handleDeleteSelected: () => void
  imageCount: number
  view: ViewMode
  setView: (view: ViewMode) => void
}

export function ResultsHeader({
  filter,
  setFilter,
  selected,
  handleDeleteSelected,
  imageCount,
  view,
  setView,
}: ResultsHeaderProps) {
  return (
    <div className='mb-4 flex items-center justify-between'>
      <div className='flex items-center gap-3'>
        <h2 className='text-lg font-semibold'>Generated Images</h2>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <TabsList className='h-8'>
            <TabsTrigger value='all' className='h-6 px-2 text-xs'>
              All
            </TabsTrigger>
            <TabsTrigger value='favorites' className='h-6 px-2 text-xs'>
              Favorites
            </TabsTrigger>
            <TabsTrigger value='recent' className='h-6 px-2 text-xs'>
              Recent
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className='flex items-center gap-3'>
        {selected.length > 0 && (
          <div className='flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-2 py-1'>
            <span className='text-xs font-medium text-destructive'>
              {selected.length} selected
            </span>
            <Button
              variant='ghost'
              size='sm'
              onClick={handleDeleteSelected}
              className='h-7 gap-1 p-1 px-2 text-xs text-destructive hover:bg-destructive/10'
            >
              <Trash2 className='size-3' /> Delete
            </Button>
          </div>
        )}
        <span className='text-sm text-muted-foreground'>
          {imageCount} images
        </span>
        <div className='flex rounded-md border'>
          <Button
            variant='ghost'
            size='icon'
            title='Grid View'
            className={cn(
              'size-8 rounded-none rounded-l-md',
              view === 'grid' && 'bg-muted'
            )}
            onClick={() => setView('grid')}
          >
            <Grid3x3 className='size-4' />
          </Button>
          <Button
            variant='ghost'
            size='icon'
            title='Large View'
            className={cn(
              'size-8 rounded-none',
              view === 'large' && 'bg-muted'
            )}
            onClick={() => setView('large')}
          >
            <LayoutGrid className='size-4' />
          </Button>
          <Button
            variant='ghost'
            size='icon'
            title='List View'
            className={cn('size-8 rounded-none', view === 'list' && 'bg-muted')}
            onClick={() => setView('list')}
          >
            <Rows3 className='size-4' />
          </Button>
          <Button
            variant='ghost'
            size='icon'
            title='Table View'
            className={cn(
              'size-8 rounded-none rounded-r-md',
              view === 'table' && 'bg-muted'
            )}
            onClick={() => setView('table')}
          >
            <List className='size-4' />
          </Button>
        </div>
      </div>
    </div>
  )
}
