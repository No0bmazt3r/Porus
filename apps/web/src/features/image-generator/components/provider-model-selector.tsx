import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface ProviderModelSelectorProps {
  model: string
  onModelChange: (model: string) => void
  modelList: string[]
  disabled?: boolean
}

export function ProviderModelSelector({
  model,
  onModelChange,
  modelList,
  disabled,
}: ProviderModelSelectorProps) {
  return (
    <Select value={model} onValueChange={onModelChange} disabled={disabled}>
      <SelectTrigger className='h-8 w-48'>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {modelList.map((m) => (
          <SelectItem key={m} value={m}>
            <span className='max-w-[180px] truncate text-xs'>{m.split('/').pop()}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
