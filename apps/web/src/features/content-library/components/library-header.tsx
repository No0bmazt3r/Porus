import { Filter, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function LibraryHeader() {
  return (
    <div className='flex items-center justify-between'>
      <div>
        <h1 className='text-2xl font-bold tracking-tight'>Content Library</h1>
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
  )
}
