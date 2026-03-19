import { Grid3x3, LayoutGrid, List, Rows3 } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

export type ConnectedAccountsViewMode = 'grid' | 'large' | 'list' | 'table'

type ConnectedAccountsViewToggleProps = {
  viewMode: ConnectedAccountsViewMode
  setViewMode: (mode: ConnectedAccountsViewMode) => void
}

export function ConnectedAccountsViewToggle({
  viewMode,
  setViewMode,
}: ConnectedAccountsViewToggleProps) {
  return (
    <Tabs
      value={viewMode}
      onValueChange={(v) => setViewMode(v as ConnectedAccountsViewMode)}
      className='h-9'
    >
      <TabsList className='bg-muted/50 p-1'>
        <TabsTrigger value='grid' title='Grid View' className='px-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm'>
          <Grid3x3 className='size-4' />
        </TabsTrigger>
        <TabsTrigger value='large' title='Large View' className='px-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm'>
          <LayoutGrid className='size-4' />
        </TabsTrigger>
        <TabsTrigger value='list' title='List View' className='px-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm'>
          <Rows3 className='size-4' />
        </TabsTrigger>
        <TabsTrigger value='table' title='Table View' className='px-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm'>
          <List className='size-4' />
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
