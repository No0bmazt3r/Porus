import { useState } from 'react'
import { Sparkles, Wand2, Settings2, Info } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { promptSuggestions } from '../data/images-data'

type PromptBoxProps = {
  onGenerate: (prompt: string) => void
  isGenerating: boolean
}

const models = [
  {
    id: 'stable-diffusion-xl',
    name: 'Stable Diffusion XL',
    description: 'High quality, versatile',
  },
  {
    id: 'dall-e-3',
    name: 'DALL-E 3',
    description: 'Best for creative concepts',
  },
  {
    id: 'midjourney-v5',
    name: 'Midjourney V5',
    description: 'Artistic & aesthetic',
  },
]

export function PromptBox({ onGenerate, isGenerating }: PromptBoxProps) {
  const [prompt, setPrompt] = useState('')
  const [style, setStyle] = useState('realistic')
  const [ratio, setRatio] = useState('1:1')
  const [model, setModel] = useState('stable-diffusion-xl')
  const [quality, setQuality] = useState('standard')
  const [showAdvanced, setShowAdvanced] = useState(false)

  const handleGenerate = () => {
    if (prompt.trim()) {
      onGenerate(prompt.trim())
    }
  }

  const handleSuggestionClick = (text: string) => {
    setPrompt(text)
  }

  return (
    <Card>
      <CardContent className='p-4'>
        {/* Prompt Input */}
        <div className='space-y-3'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <Wand2 className='size-4 text-primary' />
              <span className='text-sm font-medium'>Describe your image</span>
            </div>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger className='h-8 w-44'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {models.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    <div className='flex flex-col'>
                      <span>{m.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder='e.g. Minimal product promo for skincare brand with soft lighting and pastel colors...'
            className='min-h-24 resize-none'
          />

          {/* Main Options Row */}
          <Collapsible open={showAdvanced} onOpenChange={setShowAdvanced}>
            <div className='flex flex-wrap items-center gap-3'>
              <div className='flex items-center gap-2'>
                <span className='text-xs text-muted-foreground'>Style:</span>
                <Select value={style} onValueChange={setStyle}>
                  <SelectTrigger className='h-8 w-28'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='realistic'>Realistic</SelectItem>
                    <SelectItem value='artistic'>Artistic</SelectItem>
                    <SelectItem value='minimal'>Minimal</SelectItem>
                    <SelectItem value='vibrant'>Vibrant</SelectItem>
                    <SelectItem value='vintage'>Vintage</SelectItem>
                    <SelectItem value='cinematic'>Cinematic</SelectItem>
                    <SelectItem value='3d-render'>3D Render</SelectItem>
                    <SelectItem value='illustration'>Illustration</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='flex items-center gap-2'>
                <span className='text-xs text-muted-foreground'>Ratio:</span>
                <Select value={ratio} onValueChange={setRatio}>
                  <SelectTrigger className='h-8 w-24'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='1:1'>1:1</SelectItem>
                    <SelectItem value='4:5'>4:5</SelectItem>
                    <SelectItem value='16:9'>16:9</SelectItem>
                    <SelectItem value='9:16'>9:16</SelectItem>
                    <SelectItem value='3:2'>3:2</SelectItem>
                    <SelectItem value='2:3'>2:3</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <CollapsibleTrigger asChild>
                <Button
                  variant='ghost'
                  size='sm'
                  className='h-8 gap-1 px-2 text-xs'
                >
                  <Settings2 className='size-3.5' />
                  Advanced
                </Button>
              </CollapsibleTrigger>

              <div className='ms-auto'>
                <Button
                  onClick={handleGenerate}
                  disabled={!prompt.trim() || isGenerating}
                  className='gap-2'
                >
                  <Sparkles className='size-4' />
                  {isGenerating ? 'Generating...' : 'Generate'}
                </Button>
              </div>
            </div>

            {/* Advanced Options */}
            <CollapsibleContent>
              <div className='mt-3 rounded-lg border bg-muted/30 p-4'>
                <div className='grid gap-4 sm:grid-cols-2'>
                  <div className='space-y-2'>
                    <div className='flex items-center gap-1.5'>
                      <Label className='text-xs'>Quality</Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className='size-3 text-muted-foreground' />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className='text-xs'>
                              Higher quality uses more credits
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Select value={quality} onValueChange={setQuality}>
                      <SelectTrigger className='h-8'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='standard'>Standard</SelectItem>
                        <SelectItem value='high'>High (2x credits)</SelectItem>
                        <SelectItem value='ultra'>
                          Ultra (4x credits)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='space-y-2'>
                    <Label className='text-xs'>Number of Images</Label>
                    <Select defaultValue='1'>
                      <SelectTrigger className='h-8'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='1'>1 image (1 credit)</SelectItem>
                        <SelectItem value='2'>2 images (2 credits)</SelectItem>
                        <SelectItem value='4'>4 images (4 credits)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>

        {/* Suggestions */}
        <div className='mt-4 border-t pt-4'>
          <p className='mb-2 text-xs font-medium text-muted-foreground'>
            Try these prompts:
          </p>
          <div className='flex flex-wrap gap-2'>
            {promptSuggestions.map((suggestion) => (
              <Badge
                key={suggestion.id}
                variant='outline'
                className='cursor-pointer transition-colors hover:bg-primary hover:text-primary-foreground'
                onClick={() => handleSuggestionClick(suggestion.text)}
              >
                {suggestion.text}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
