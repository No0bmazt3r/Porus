export type Step = 'company' | 'logo' | 'connect' | 'review'

export interface OnboardingFormData {
  companyName: string
  logo: File | null
}

export const DOT_COUNT = 4

export const STEP_TITLES: Record<Step, string> = {
  company: "What's your company name?",
  logo: 'Add your brand logo',
  connect: 'Connect your first platform',
  review: "You're all set",
}

export const STEP_SUBTITLES: Record<Step, string> = {
  company: 'This is how your account will appear across the app.',
  logo: 'Your logo will appear across the platform. You can change it later.',
  connect:
    "Link a social account so you can start scheduling and tracking posts. You can do this later.",
  review: 'Review your details before we set everything up.',
}

export function getDotIndex(step: Step): number {
  const map: Record<Step, number> = {
    company: 0,
    logo: 1,
    connect: 2,
    review: 3,
  }
  return map[step]
}

export function getPrevStep(step: Step): Step | null {
  switch (step) {
    case 'company':
      return null
    case 'logo':
      return 'company'
    case 'connect':
      return 'logo'
    case 'review':
      return 'connect'
  }
}
