export type Step =
  | 'company'
  | 'logo'
  | 'brief-choice'
  | 'brief-upload'
  | 'brief-helper'
  | 'review'

export interface OnboardingFormData {
  companyName: string
  logo: File | null
  briefText: string
}

export const DOT_COUNT = 5

export const STEP_TITLES: Record<Step, string> = {
  company: "What's your company name?",
  logo: 'Add your brand logo',
  'brief-choice': 'Do you have a company description?',
  'brief-upload': 'Add your company description',
  'brief-helper': "Let's create your description",
  review: "You're all set",
}

export const STEP_SUBTITLES: Record<Step, string> = {
  company: 'This helps the AI personalise every content recommendation.',
  logo: 'Your logo will appear across the platform. You can change it later.',
  'brief-choice': 'A description helps the AI give you much sharper content ideas.',
  'brief-upload': 'Upload a file or paste your description directly.',
  'brief-helper': 'Use this prompt in ChatGPT or Claude, then paste the result below.',
  review: 'Review your details before we set everything up.',
}

export const PROMPT_TEMPLATE = `Fill in the blanks below, then paste this entire message into ChatGPT or Claude to generate your company description.

Company Name: [Your company name]
Industry: [e.g. Fashion, Health & Wellness, Tech, Food & Beverage]
Products / Services: [What do you sell or offer?]
Target Audience: [Who are your ideal customers — age, interests, location?]
Unique Selling Point: [What makes you different from competitors?]
Social Media Goal: [e.g. brand awareness, drive sales, grow community]
Brand Tone: [e.g. professional, playful, luxury, inspirational]

---

Based on the details above, write a 2–3 paragraph business brief for an AI marketing assistant. It should explain what the company does, who it serves, what makes it unique, and what the social media content strategy should focus on.`

export function getDotIndex(step: Step): number {
  const map: Record<Step, number> = {
    company: 0,
    logo: 1,
    'brief-choice': 2,
    'brief-upload': 3,
    'brief-helper': 3,
    review: 4,
  }
  return map[step]
}

export function getPrevStep(step: Step, hasBrief: boolean | null): Step | null {
  switch (step) {
    case 'company': return null
    case 'logo': return 'company'
    case 'brief-choice': return 'logo'
    case 'brief-upload': return 'brief-choice'
    case 'brief-helper': return 'brief-choice'
    case 'review': return hasBrief ? 'brief-upload' : 'brief-helper'
  }
}
