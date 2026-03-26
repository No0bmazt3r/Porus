import { useState } from 'react'
import { useUser } from '@clerk/clerk-react'
import { useNavigate } from '@tanstack/react-router'
import { CheckCircle2, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api-client'
import { Logo } from '@/assets/logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { OnboardingLeftPanel } from './onboarding-left-panel'
import {
  CompanyStep,
  LogoStep,
  BriefChoiceStep,
  BriefUploadStep,
  BriefHelperStep,
  ReviewStep,
} from './onboarding-steps'
import {
  type Step,
  type OnboardingFormData,
  DOT_COUNT,
  STEP_TITLES,
  STEP_SUBTITLES,
  getDotIndex,
  getPrevStep,
} from './onboarding.types'

export function OnboardingPage() {
  const { user, isLoaded } = useUser()
  const navigate = useNavigate()

  const [step, setStep] = useState<Step>('company')
  const [hasBrief, setHasBrief] = useState<boolean | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<OnboardingFormData>({
    companyName: '',
    logo: null,
    briefText: '',
  })

  const googleLogoUrl = user?.imageUrl ?? null
  const companyName = formData.companyName || user?.fullName || ''
  const dotIndex = getDotIndex(step)
  const prevStep = getPrevStep(step, hasBrief)

  const handleNext = () => {
    if (step === 'company') setStep('logo')
    else if (step === 'logo') setStep('brief-choice')
    else if (step === 'brief-upload' || step === 'brief-helper') setStep('review')
  }

  const handleComplete = async () => {
    if (!companyName.trim()) {
      toast.error('Please enter your company name')
      setStep('company')
      return
    }
    setIsSubmitting(true)
    try {
      await apiClient.post('/v1/onboarding', {
        companyName,
        companyBrief: formData.briefText || `Strategic consultant for ${companyName}`,
        companyLogoKey: googleLogoUrl ?? undefined,
      })
      if (user) await user.reload()
      toast.success('Onboarding complete! Welcome to Porus.')
      setTimeout(() => navigate({ to: '/' }), 1000)
    } catch {
      toast.error('Failed to complete onboarding')
      setIsSubmitting(false)
    }
  }

  if (!isLoaded) return null

  const stepProps = { formData, setFormData, companyName, googleLogoUrl }

  return (
    <div className='grid h-svh overflow-hidden lg:grid-cols-2'>

      {/* Left — branded image panel */}
      <OnboardingLeftPanel />

      {/* Right — form panel */}
      <div className='flex h-full flex-col items-center justify-center overflow-y-auto bg-background px-6 py-12 lg:px-16'>
        <div className='w-full max-w-[400px]'>

          {/* Mobile-only logo */}
          <div className='mb-8 flex items-center justify-center gap-2 lg:hidden'>
            <Logo className='size-7' />
            <span className='font-semibold'>Porus Pulse</span>
          </div>

          {/* Progress dots */}
          <div className='mb-8 flex items-center justify-center'>
            {Array.from({ length: DOT_COUNT }).map((_, i) => (
              <div key={i} className='flex items-center'>
                <div
                  className={cn(
                    'rounded-full transition-all duration-300',
                    i === dotIndex
                      ? 'size-2.5 bg-foreground'
                      : i < dotIndex
                        ? 'size-1.5 bg-foreground/40'
                        : 'size-1.5 bg-muted-foreground/20',
                  )}
                />
                {i < DOT_COUNT - 1 && (
                  <div className={cn(
                    'mx-2 h-px w-6 transition-all duration-300',
                    i < dotIndex ? 'bg-foreground/30' : 'bg-muted-foreground/15',
                  )} />
                )}
              </div>
            ))}
          </div>

          {/* Step header */}
          <div className='mb-6'>
            <h1 className='text-2xl font-bold tracking-tight'>{STEP_TITLES[step]}</h1>
            <p className='mt-1.5 text-sm text-muted-foreground'>{STEP_SUBTITLES[step]}</p>
          </div>

          {/* Step content */}
          {step === 'company' && <CompanyStep {...stepProps} />}
          {step === 'logo' && <LogoStep {...stepProps} />}
          {step === 'brief-choice' && (
            <BriefChoiceStep
              onYes={() => { setHasBrief(true); setStep('brief-upload') }}
              onNo={() => { setHasBrief(false); setStep('brief-helper') }}
            />
          )}
          {step === 'brief-upload' && <BriefUploadStep {...stepProps} />}
          {step === 'brief-helper' && <BriefHelperStep {...stepProps} />}
          {step === 'review' && (
            <ReviewStep companyName={companyName} googleLogoUrl={googleLogoUrl} formData={formData} />
          )}

          {/* Navigation */}
          <div className='mt-6 flex items-center justify-between'>
            {prevStep ? (
              <button
                onClick={() => setStep(prevStep)}
                className='flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
              >
                <ChevronLeft className='size-4' />
                Back
              </button>
            ) : <div />}

            {step !== 'brief-choice' && step !== 'review' && (
              <Button onClick={handleNext} disabled={step === 'company' && !companyName.trim()}>
                Continue
                <ChevronRight className='ml-1 size-4' />
              </Button>
            )}

            {step === 'review' && (
              <Button onClick={handleComplete} disabled={isSubmitting}>
                {isSubmitting
                  ? <><Loader2 className='mr-2 size-4 animate-spin' />Finalizing...</>
                  : <><CheckCircle2 className='mr-1.5 size-4' />Finish Setup</>
                }
              </Button>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
