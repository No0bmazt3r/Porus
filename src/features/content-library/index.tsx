import { useState } from 'react'
import {
  Filter,
  Upload,
  LayoutGrid,
  List,
  Trash2,
  Grid3x3,
  Rows3,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ContentGrid } from './components/content-grid'
import { ContentList } from './components/content-list'
import { StorageIndicator } from './components/storage-indicator'
import { UploadZone } from './components/upload-zone'
import { libraryItems, type ContentItem } from './data/library-items'

type StatusFilter = 'All' | ContentItem['status']
type PlatformFilter = 'All' | ContentItem['platforms'][number]
type ViewMode = 'grid' | 'large' | 'list' | 'table'

export function ContentLibrary() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('All')
  const [filterPlatform, setFilterPlatform] = useState<PlatformFilter>('All')
  const [selected, setSelected] = useState<number[]>([])

  const toggleSelect = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const filtered = libraryItems.filter((item) => {
    const statusOk = filterStatus === 'All' || item.status === filterStatus
    const platformOk =
      filterPlatform === 'All' ||
      item.platforms.includes(
        filterPlatform as ContentItem['platforms'][number]
      )
    return statusOk && platformOk
  })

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
              Content Library
            </h1>
            <p className='text-sm text-muted-foreground'>
              Upload, organize, and prepare content for scheduling
            </p>
          </div>
          <div className='flex items-center gap-3'>
            <Button variant='outline' className='gap-2'>
              <Filter className='size-4' /> Filter
            </Button>
            <Button className='gap-2'>
              <Upload className='size-4' /> Upload Content
            </Button>
          </div>
        </div>

        <div className='mt-6 space-y-5'>
          {/* Upload Zone */}
          <UploadZone />

          {/* Toolbar */}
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
              {/* Batch Actions */}
              {selected.length > 0 && (
                <div className='flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2'>
                  <span className='text-xs font-medium text-primary'>
                    {selected.length} selected
                  </span>
                  <Button
                    variant='ghost'
                    size='sm'
                    className='h-auto border-l border-primary/20 p-0 pl-2 text-xs text-primary'
                  >
                    Schedule
                  </Button>
                  <Button
                    variant='ghost'
                    size='sm'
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
                  <TabsTrigger
                    value='large'
                    title='Large View'
                    className='px-2'
                  >
                    <LayoutGrid className='size-4' />
                  </TabsTrigger>
                  <TabsTrigger value='list' title='List View' className='px-2'>
                    <Rows3 className='size-4' />
                  </TabsTrigger>
                  <TabsTrigger
                    value='table'
                    title='Table View'
                    className='px-2'
                  >
                    <List className='size-4' />
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>

          {/* Content Grid/List */}
          {viewMode === 'table' ? (
            <ContentList
              items={filtered}
              selected={selected}
              onToggleSelect={toggleSelect}
            />
          ) : (
            <ContentGrid
              items={filtered}
              selected={selected}
              onToggleSelect={toggleSelect}
              view={viewMode}
            />
          )}

          {/* Storage Indicator */}
          <StorageIndicator />
        </div>
      </Main>
    </>
  )
}
