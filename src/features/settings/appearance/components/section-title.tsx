import { RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

export function SectionTitle({
  title,
  description,
  showReset = false,
  onReset,
  className,
}: {
  title: string
  description?: string
  showReset?: boolean
  onReset?: () => void
  className?: string
}) {
  return (
    <div className={cn('mb-4', className)}>
      <div className='flex items-center gap-2'>
        <h3 className='text-sm font-medium'>{title}</h3>
        {showReset && onReset && (
          <Button
            size='icon'
            variant='ghost'
            className='size-5 rounded-full'
            onClick={onReset}
            type='button'
          >
            <RotateCcw className='size-3' />
          </Button>
        )}
      </div>
      {description && (
        <p className='text-sm text-muted-foreground'>{description}</p>
      )}
    </div>
  )
}
