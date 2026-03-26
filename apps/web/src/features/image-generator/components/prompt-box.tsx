import { useState } from 'react'
import { Sparkles, Wand2, Settings2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Collapsible, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ProviderModelSelector } from './provider-model-selector'
import { AdvancedOptionsPanel } from './advanced-options-panel'
import { PromptSuggestions } from './prompt-suggestions'
import { CREDIT_COST, type GenerateParams, type Quality, type AspectRatio } from '../types'
import type { UserPlan } from '@/lib/user-plan'

interface PromptBoxProps {
  onGenerate: (params: GenerateParams) => void
  isGenerating: boolean
  creditsBalance?: number
  userPlan?: UserPlan
  activePrompt?: string
  availableModels?: {
    huggingface: { textToImage: string[] }
  }
}

const DEFAULT_HF_MODEL = 'stabilityai/stable-diffusion-xl-base-1.0'

function sanitizePrompt(input: string): string {
  return input.trim().slice(0, 1000).replace(/[<>]/g, '')
}

export function PromptBox({
  onGenerate,
  isGenerating,
  creditsBalance,
  userPlan = 'free',
  activePrompt = '',
  availableModels,
}: PromptBoxProps) {
  const [prompt, setPrompt] = useState('')
  const [model, setModel] = useState<string>(DEFAULT_HF_MODEL)
  const [style, setStyle] = useState('realistic')
  const [ratio, setRatio] = useState<AspectRatio>('1:1')
  const [quality, setQuality] = useState<Quality>('standard')
  const [count, setCount] = useState<1 | 2 | 4>(1)
  const [showAdvanced, setShowAdvanced] = useState(false)

  // Sync prompt from sidebar "Recent Prompts" click using derived-state pattern
  const [prevActivePrompt, setPrevActivePrompt] = useState(activePrompt)
  if (activePrompt && activePrompt !== prevActivePrompt) {
    setPrevActivePrompt(activePrompt)
    setPrompt(activePrompt)
  }

  const modelList = availableModels?.huggingface?.textToImage ?? [DEFAULT_HF_MODEL]
  const costPreview = CREDIT_COST[quality] * count
  const hasEnoughCredits = creditsBalance === undefined || creditsBalance >= costPreview

  const handleGenerate = () => {
    const clean = sanitizePrompt(prompt)
    if (!clean) return
    onGenerate({ prompt: clean, provider: 'huggingface', model, style, ratio, quality, count })
  }

  return (
    <Card>
      <CardContent className='p-4'>
        <div className='space-y-3'>
          {/* Header row: label + provider/model selectors */}
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <div className='flex items-center gap-2'>
              <Wand2 className='size-4 text-primary' />
              <span className='text-sm font-medium'>Describe your image</span>
            </div>
            <ProviderModelSelector
              model={model}
              onModelChange={setModel}
              modelList={modelList}
              disabled={isGenerating}
            />
          </div>

          {/* Prompt textarea */}
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder='e.g. Minimal product promo for skincare brand with soft lighting and pastel colors…'
            className='min-h-24 resize-none'
            disabled={isGenerating}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleGenerate()
            }}
          />

          {/* Controls row: style + ratio + advanced toggle + generate button */}
          <Collapsible open={showAdvanced} onOpenChange={setShowAdvanced}>
            <div className='flex flex-wrap items-center gap-3'>
              <div className='flex items-center gap-2'>
                <span className='text-xs text-muted-foreground'>Style:</span>
                <Select value={style} onValueChange={setStyle} disabled={isGenerating}>
                  <SelectTrigger className='h-8 w-28'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STYLE_OPTIONS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className='flex items-center gap-2'>
                <span className='text-xs text-muted-foreground'>Ratio:</span>
                <Select
                  value={ratio}
                  onValueChange={(v) => setRatio(v as AspectRatio)}
                  disabled={isGenerating}
                >
                  <SelectTrigger className='h-8 w-24'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RATIO_OPTIONS.map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <CollapsibleTrigger asChild>
                <Button
                  variant='ghost'
                  size='sm'
                  className='h-8 gap-1 px-2 text-xs'
                  disabled={isGenerating}
                >
                  <Settings2 className='size-3.5' />
                  Advanced
                </Button>
              </CollapsibleTrigger>

              <div className='ms-auto flex items-center gap-2'>
                {creditsBalance !== undefined && (
                  <span className='text-xs text-muted-foreground'>
                    {!hasEnoughCredits ? (
                      <span className='text-destructive'>
                        Need {costPreview} credits (have {creditsBalance})
                      </span>
                    ) : (
                      `${creditsBalance} left · will use ${costPreview}`
                    )}
                  </span>
                )}
                <Button
                  onClick={handleGenerate}
                  disabled={!prompt.trim() || isGenerating || !hasEnoughCredits}
                  className='gap-2'
                >
                  {isGenerating ? (
                    <><Loader2 className='size-4 animate-spin' />Generating…</>
                  ) : (
                    <><Sparkles className='size-4' />Generate</>
                  )}
                </Button>
              </div>
            </div>

            <AdvancedOptionsPanel
              quality={quality}
              count={count}
              userPlan={userPlan}
              onQualityChange={setQuality}
              onCountChange={setCount}
              disabled={isGenerating}
            />
          </Collapsible>
        </div>

        <PromptSuggestions onSelect={setPrompt} />
      </CardContent>
    </Card>
  )
}

const STYLE_OPTIONS = [
  { value: 'realistic', label: 'Realistic' },
  { value: 'artistic', label: 'Artistic' },
  { value: 'minimal', label: 'Minimal' },
  { value: 'vibrant', label: 'Vibrant' },
  { value: 'vintage', label: 'Vintage' },
  { value: 'cinematic', label: 'Cinematic' },
  { value: '3d-render', label: '3D Render' },
  { value: 'illustration', label: 'Illustration' },
]

const RATIO_OPTIONS: AspectRatio[] = ['1:1', '4:5', '16:9', '9:16', '3:2', '2:3']
