import { Upload, Plug } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import { type OnboardingFormData } from './onboarding.types'

interface StepProps {
  formData: OnboardingFormData
  setFormData: React.Dispatch<React.SetStateAction<OnboardingFormData>>
  companyName: string
  googleLogoUrl: string | null
}

export function CompanyStep({ setFormData, companyName }: StepProps) {
  return (
    <div className='space-y-2'>
      <Label htmlFor='companyName'>Company name</Label>
      <Input
        id='companyName'
        placeholder='e.g. Acme Corporation'
        value={companyName}
        onChange={(e) => setFormData((prev) => ({ ...prev, companyName: e.target.value }))}
        className='h-11'
        autoFocus
      />
    </div>
  )
}

export function LogoStep({ formData, setFormData, googleLogoUrl }: StepProps) {
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setFormData((prev) => ({ ...prev, logo: e.target.files![0] }))
  }

  return (
    <div
      className='flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/20 py-10 transition-colors hover:border-foreground/30 hover:bg-muted/40'
      onClick={() => document.getElementById('logo-upload')?.click()}
    >
      {formData.logo ? (
        <>
          <img
            src={URL.createObjectURL(formData.logo)}
            alt='Logo'
            className='size-20 rounded-full object-cover shadow-md'
          />
          <div className='text-center'>
            <p className='text-sm font-medium'>{formData.logo.name}</p>
            <p className='mt-0.5 text-xs text-primary'>Click to change</p>
          </div>
        </>
      ) : googleLogoUrl ? (
        <>
          <img
            src={googleLogoUrl}
            alt='Google photo'
            className='size-20 rounded-full object-cover shadow-md'
          />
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
      <input
        id='logo-upload'
        type='file'
        accept='image/*'
        className='hidden'
        onChange={handleFile}
      />
    </div>
  )
}

export function ConnectPlatformStep() {
  return (
    <div className='space-y-3'>
      <div className='flex items-start gap-4 rounded-xl border bg-muted/20 p-5'>
        <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-muted'>
          <Plug className='size-5' />
        </div>
        <div className='space-y-2'>
          <p className='text-sm font-semibold'>Hook up Instagram, Facebook, YouTube and more</p>
          <p className='text-sm text-muted-foreground'>
            Open the integrations page in a new tab and link any account you want to schedule for.
            You can come back here when you&apos;re done — your progress is saved.
          </p>
          <Button asChild size='sm' className='mt-2'>
            <Link to='/settings/integrations' target='_blank' rel='noreferrer'>
              Go to Integrations
            </Link>
          </Button>
        </div>
      </div>
      <p className='text-xs text-muted-foreground'>
        Skip this step if you want to connect later — nothing here is required.
      </p>
    </div>
  )
}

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
    </div>
  )
}
