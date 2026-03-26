import { useState } from 'react'
import { useUser } from '@clerk/clerk-react'
import { useNavigate } from '@tanstack/react-router'
import { Building2, Upload, FileText, CheckCircle2, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function OnboardingPage() {
  const { user, isLoaded } = useUser()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const googleLogoUrl = user?.imageUrl ?? null

  const [formData, setFormData] = useState({
    // Only stores what the user explicitly typed; falls back to Google name below
    companyName: '',
    logo: null as File | null,
    brief: null as File | null,
    briefText: ''
  })

  // Derive the effective company name: user's typed value takes precedence,
  // otherwise fall back to the Google display name once Clerk has loaded.
  const companyName = formData.companyName || user?.fullName || ''

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'logo' | 'brief') => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setFormData(prev => ({ ...prev, [field]: file }))
      
      // If it's the brief, try to read it as text for the AI context
      if (field === 'brief' && file.type === 'text/plain') {
        const reader = new FileReader()
        reader.onload = (event) => {
          setFormData(prev => ({ ...prev, briefText: event.target?.result as string }))
        }
        reader.readAsText(file)
      } else if (field === 'brief') {
        // Fallback for non-txt files in this demo
        setFormData(prev => ({ ...prev, briefText: `User uploaded a file named ${file.name}` }))
      }
    }
  }

  const handleComplete = async () => {
    if (!companyName) {
      toast.error('Please enter your company name')
      return
    }

    setIsSubmitting(true)
    try {
      // 1. In a real app, we would upload files to S3/MinIO first
      // For this implementation, we'll send the metadata and the brief text
      await apiClient.post('/v1/onboarding', {
        companyName,
        companyBrief: formData.briefText || `Strategic consultant for ${companyName}`,
        // Use the Google profile picture as the logo if no custom file was uploaded
        companyLogoKey: googleLogoUrl ?? undefined,
      })

      // 2. Reload the Clerk user so ClerkSessionSync picks up the updated
      //    publicMetadata.isOnboarded that the backend just set server-side.
      if (user) {
        await user.reload()
      }

      toast.success('Onboarding complete! Welcome to Porus.')
      
      // Small delay to ensure session syncs
      setTimeout(() => {
        navigate({ to: '/' })
      }, 1000)
    } catch (_err) {
      toast.error('Failed to complete onboarding')
      setIsSubmitting(false)
    }
  }

  if (!isLoaded) return null

  return (
    <div className='flex min-h-svh items-center justify-center bg-muted/30 p-4'>
      <Card className='w-full max-w-lg shadow-lg transition-all'>
        <CardHeader className='text-center'>
          <div className='mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary'>
            {step === 1 && <Building2 className='size-6' />}
            {step === 2 && <Upload className='size-6' />}
            {step === 3 && <CheckCircle2 className='size-6' />}
          </div>
          <CardTitle className='text-2xl'>Setup your brand</CardTitle>
          <CardDescription>
            Help Porus Pulse understand your business better.
          </CardDescription>
        </CardHeader>

        <CardContent className='space-y-6 py-6'>
          {step === 1 && (
            <div className='space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='companyName'>Company Name</Label>
                <Input
                  id='companyName'
                  placeholder='e.g. Acme Corporation'
                  value={companyName}
                  onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
                  className='h-11'
                />
              </div>
              <p className='text-xs text-muted-foreground'>
                This will be used by the AI to personalize your content recommendations.
              </p>
            </div>
          )}

          {step === 2 && (
            <div className='space-y-6'>
              <div className='space-y-2'>
                <Label>Brand Logo (Optional)</Label>
                <div 
                  className={cn(
                    'group relative flex h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border transition-colors hover:border-primary/50',
                    formData.logo ? 'bg-muted/50' : 'bg-background'
                  )}
                  onClick={() => document.getElementById('logo-upload')?.click()}
                >
                  {formData.logo ? (
                    <div className='flex flex-col items-center gap-2'>
                      <img
                        src={URL.createObjectURL(formData.logo)}
                        alt='Logo preview'
                        className='size-16 rounded-full object-cover'
                      />
                      <span className='text-sm font-medium'>{formData.logo.name}</span>
                    </div>
                  ) : googleLogoUrl ? (
                    <div className='flex flex-col items-center gap-2'>
                      <img
                        src={googleLogoUrl}
                        alt='Google profile picture'
                        className='size-16 rounded-full object-cover'
                      />
                      <span className='text-xs text-muted-foreground'>Using your Google photo · click to change</span>
                    </div>
                  ) : (
                    <div className='flex flex-col items-center gap-2 text-muted-foreground'>
                      <Upload className='size-8' />
                      <span className='text-sm'>Click to upload logo</span>
                    </div>
                  )}
                  <input
                    id='logo-upload'
                    type='file'
                    accept='image/*'
                    className='hidden'
                    onChange={(e) => handleFileChange(e, 'logo')}
                  />
                </div>
              </div>

              <div className='space-y-2'>
                <Label>Business Brief / Document (Recommended)</Label>
                <div 
                  className={cn(
                    'group relative flex h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border transition-colors hover:border-primary/50',
                    formData.brief ? 'bg-muted/50' : 'bg-background'
                  )}
                  onClick={() => document.getElementById('brief-upload')?.click()}
                >
                  {formData.brief ? (
                    <div className='flex flex-col items-center gap-2'>
                      <FileText className='size-8 text-primary' />
                      <span className='text-sm font-medium'>{formData.brief.name}</span>
                    </div>
                  ) : (
                    <div className='flex flex-col items-center gap-2 text-muted-foreground'>
                      <FileText className='size-8' />
                      <span className='text-sm'>Upload company brief (PDF/TXT)</span>
                    </div>
                  )}
                  <input
                    id='brief-upload'
                    type='file'
                    className='hidden'
                    onChange={(e) => handleFileChange(e, 'brief')}
                  />
                </div>
                <p className='text-[11px] text-muted-foreground'>
                  Our AI consultant will use this document to learn about your products and audience.
                </p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className='flex flex-col items-center justify-center py-4 text-center'>
              <div className='mb-4 rounded-full bg-green-100 p-3 text-green-600 dark:bg-green-900/30'>
                <CheckCircle2 className='size-10' />
              </div>
              <h3 className='text-lg font-semibold'>Ready to launch!</h3>
              <p className='mt-2 text-sm text-muted-foreground'>
                We've gathered everything we need to power your AI consultant.
              </p>
              <div className='mt-6 w-full rounded-lg bg-muted p-4 text-left'>
                <div className='text-xs font-bold text-muted-foreground uppercase'>Summary</div>
                <div className='mt-2 space-y-1 text-sm'>
                  <div className='flex justify-between'>
                    <span>Company:</span>
                    <span className='font-medium'>{companyName}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span>Logo:</span>
                    <span className='font-medium'>{formData.logo ? 'Custom upload' : googleLogoUrl ? 'Google photo' : 'None'}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span>Brief:</span>
                    <span className='font-medium'>{formData.brief ? 'Attached' : 'Generic'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className='flex justify-between border-t bg-muted/10 pt-6'>
          {step > 1 ? (
            <Button variant='outline' onClick={() => setStep(s => s - 1)} disabled={isSubmitting}>
              Back
            </Button>
          ) : (
            <div />
          )}
          
          {step < 3 ? (
            <Button onClick={() => setStep(s => s + 1)} disabled={step === 1 && !companyName.trim()}>
              Continue
            </Button>
          ) : (
            <Button onClick={handleComplete} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className='mr-2 size-4 animate-spin' />
                  Finalizing...
                </>
              ) : (
                'Finish Setup'
              )}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  )
}
