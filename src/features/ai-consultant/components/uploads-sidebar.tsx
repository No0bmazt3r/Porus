import { FileText, Plus, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { UploadedFile } from '../types'

interface UploadsSidebarProps {
  files: UploadedFile[]
  handleFileUpload: () => void
  removeFile: (id: number) => void
}

export function UploadsSidebar({
  files,
  handleFileUpload,
  removeFile,
}: UploadsSidebarProps) {
  return (
    <Card className='hidden w-72 shrink-0 flex-col border-b-0 rounded-b-none shadow-none pb-0 lg:flex'>
      <div className='flex items-center justify-between border-b px-4 py-3'>
        <h2 className='font-semibold'>Uploads</h2>
        <Button size='sm' onClick={handleFileUpload}>
          <Plus className='mr-1 size-4' />
          Add
        </Button>
      </div>

      <ScrollArea className='flex-1 p-3 min-h-0'>
        {files.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-8 text-center'>
            <FileText className='mb-2 size-8 text-muted-foreground/50' />
            <p className='text-sm text-muted-foreground'>No files uploaded</p>
            <p className='mt-1 text-xs text-muted-foreground/70'>
              Upload docs to give AI more context
            </p>
          </div>
        ) : (
          <div className='space-y-2'>
            {files.map((file) => (
              <div
                key={file.id}
                className='flex items-center gap-2 rounded-lg bg-muted/50 p-2'
              >
                <FileText className='size-4 text-red-500' />
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm'>{file.name}</p>
                  <p className='text-xs text-muted-foreground'>{file.size}</p>
                </div>
                <Button
                  variant='ghost'
                  size='icon'
                  className='size-6'
                  onClick={() => removeFile(file.id)}
                >
                  <X className='size-3' />
                </Button>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      <div className='border-t p-3'>
        <div className='flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-4 text-center transition-colors hover:border-primary/50 hover:bg-muted/30'>
          <Upload className='mb-1 size-5 text-muted-foreground' />
          <p className='text-xs text-muted-foreground'>Drop files here</p>
        </div>
      </div>
    </Card>
  )
}
