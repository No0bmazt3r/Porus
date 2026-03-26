import { useState } from 'react'
import { Upload, FileText, Sparkles, Copy, Check } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { type OnboardingFormData, PROMPT_TEMPLATE } from './onboarding.types'

// ─── Shared props ─────────────────────────────────────────────────────────────

interface StepProps {
  formData: OnboardingFormData
  setFormData: React.Dispatch<React.SetStateAction<OnboardingFormData>>
  companyName: string
  googleLogoUrl: string | null
}

// ─── Company step ─────────────────────────────────────────────────────────────

export function CompanyStep({ setFormData, companyName }: StepProps) {
  return (
    <div className='space-y-2'>
      <Label htmlFor='companyName'>Company name</Label>
      <Input
        id='companyName'
        placeholder='e.g. Acme Corporation'
        value={companyName}
        onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
        className='h-11'
        autoFocus
      />
    </div>
  )
}

// ─── Logo step ────────────────────────────────────────────────────────────────

export function LogoStep({ formData, setFormData, googleLogoUrl }: StepProps) {
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setFormData(prev => ({ ...prev, logo: e.target.files![0] }))
  }

  return (
    <div
      className='flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/20 py-10 transition-colors hover:border-foreground/30 hover:bg-muted/40'
      onClick={() => document.getElementById('logo-upload')?.click()}
    >
      {formData.logo ? (
        <>
          <img src={URL.createObjectURL(formData.logo)} alt='Logo' className='size-20 rounded-full object-cover shadow-md' />
          <div className='text-center'>
            <p className='text-sm font-medium'>{formData.logo.name}</p>
            <p className='mt-0.5 text-xs text-primary'>Click to change</p>
          </div>
        </>
      ) : googleLogoUrl ? (
        <>
          <img src={googleLogoUrl} alt='Google photo' className='size-20 rounded-full object-cover shadow-md' />
          <div className='text-center'>
            <p className='text-sm text-muted-foreground'>Using your Google photo</p>
            <p className='mt-0.5 text-xs text-primary'>Click to upload a custom logo</p>
          </div>
        </>
      ) : (
        <>
          <div className='flex size-20 items-center justify-center rounded-full bg-muted'>
            <Upload className='size-7 text-muted-foreground' />
          </div>
          <p className='text-sm text-muted-foreground'>Click to upload your logo</p>
        </>
      )}
      <input id='logo-upload' type='file' accept='image/*' className='hidden' onChange={handleFile} />
    </div>
  )
}

// ─── Brief choice step ────────────────────────────────────────────────────────

interface BriefChoiceStepProps {
  onYes: () => void
  onNo: () => void
}

export function BriefChoiceStep({ onYes, onNo }: BriefChoiceStepProps) {
  return (
    <div className='grid grid-cols-2 gap-3'>
      <button
        onClick={onYes}
        className='flex flex-col items-start gap-4 rounded-xl border-2 border-border bg-muted/20 p-5 text-left transition-all hover:border-foreground/30 hover:bg-muted/40'
      >
        <div className='flex size-9 items-center justify-center rounded-lg bg-muted'>
          <FileText className='size-4' />
        </div>
        <div>
          <p className='text-sm font-semibold'>Yes, I have one</p>
          <p className='mt-1 text-xs text-muted-foreground'>Upload a doc or paste it in</p>
        </div>
      </button>
      <button
        onClick={onNo}
        className='flex flex-col items-start gap-4 rounded-xl border-2 border-border bg-muted/20 p-5 text-left transition-all hover:border-foreground/30 hover:bg-muted/40'
      >
        <div className='flex size-9 items-center justify-center rounded-lg bg-muted'>
          <Sparkles className='size-4' />
        </div>
        <div>
          <p className='text-sm font-semibold'>No, help me</p>
          <p className='mt-1 text-xs text-muted-foreground'>Get an AI prompt to create one</p>
        </div>
      </button>
    </div>
  )
}

// ─── Brief upload step ────────────────────────────────────────────────────────

export function BriefUploadStep({ formData, setFormData }: StepProps) {
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.type === 'text/plain') {
      const reader = new FileReader()
      reader.onload = (ev) => setFormData(prev => ({ ...prev, briefText: ev.target?.result as string }))
      reader.readAsText(file)
    } else {
      setFormData(prev => ({ ...prev, briefText: `User uploaded: ${file.name}` }))
    }
  }

  return (
    <div className='space-y-3'>
      <div
        className='flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/20 py-5 transition-colors hover:border-foreground/30'
        onClick={() => document.getElementById('brief-upload-input')?.click()}
      >
        <FileText className='size-5 text-muted-foreground' />
        <p className='text-sm text-muted-foreground'>Upload PDF or TXT (optional)</p>
        <input id='brief-upload-input' type='file' accept='.pdf,.txt' className='hidden' onChange={handleFile} />
      </div>
      <div className='flex items-center gap-3'>
        <div className='h-px flex-1 bg-border' />
        <span className='text-xs text-muted-foreground'>or</span>
        <div className='h-px flex-1 bg-border' />
      </div>
      <Textarea
        placeholder='Describe your business, target audience, and what makes you unique...'
        rows={6}
        value={formData.briefText}
        onChange={(e) => setFormData(prev => ({ ...prev, briefText: e.target.value }))}
        className='resize-none'
      />
    </div>
  )
}

// ─── Brief helper step ────────────────────────────────────────────────────────

export function BriefHelperStep({ formData, setFormData }: StepProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(PROMPT_TEMPLATE)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className='space-y-3'>
      <div className='relative rounded-xl border bg-muted/30 p-4'>
        <button
          onClick={handleCopy}
          className='absolute right-3 top-3 flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted'
        >
          {copied
            ? <><Check className='size-3 text-green-600' />Copied!</>
            : <><Copy className='size-3' />Copy prompt</>
          }
        </button>
        <pre className='max-h-48 overflow-y-auto whitespace-pre-wrap pr-24 font-mono text-[11px] leading-relaxed text-muted-foreground'>
          {PROMPT_TEMPLATE}
        </pre>
      </div>
      <div className='flex items-center gap-3'>
        <div className='h-px flex-1 bg-border' />
        <span className='text-xs text-muted-foreground'>paste result here</span>
        <div className='h-px flex-1 bg-border' />
      </div>
      <Textarea
        placeholder='Paste your AI-generated company description here...'
        rows={5}
        value={formData.briefText}
        onChange={(e) => setFormData(prev => ({ ...prev, briefText: e.target.value }))}
        className='resize-none'
      />
    </div>
  )
}

// ─── Review step ──────────────────────────────────────────────────────────────

interface ReviewStepProps {
  companyName: string
  googleLogoUrl: string | null
  formData: OnboardingFormData
}

export function ReviewStep({ companyName, googleLogoUrl, formData }: ReviewStepProps) {
  const logoSrc = formData.logo ? URL.createObjectURL(formData.logo) : googleLogoUrl

  return (
    <div className='space-y-4 rounded-xl border bg-muted/20 p-5'>
      <div className='flex items-center gap-4'>
        {logoSrc ? (
          <img src={logoSrc} alt='Logo' className='size-14 rounded-full object-cover shadow' />
        ) : (
          <div className='flex size-14 items-center justify-center rounded-full bg-muted'>
            <Upload className='size-5 text-muted-foreground' />
          </div>
        )}
        <div>
          <p className='font-semibold'>{companyName}</p>
          <p className='text-xs text-muted-foreground'>
            {formData.logo ? 'Custom logo' : googleLogoUrl ? 'Google photo' : 'No logo'}
          </p>
        </div>
      </div>
      <div className='border-t pt-4'>
        <p className='mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground'>
          Company Brief
        </p>
        {formData.briefText ? (
          <p className='line-clamp-4 text-sm text-foreground/80'>{formData.briefText}</p>
        ) : (
          <p className='text-sm italic text-muted-foreground'>
            No description provided — a default will be used.
          </p>
        )}
      </div>
    </div>
  )
}
