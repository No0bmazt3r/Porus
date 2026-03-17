import { createFileRoute } from '@tanstack/react-router'
import { AIConsultant } from '@/features/ai-consultant'

export const Route = createFileRoute('/_authenticated/ai-consultant')({
  component: AIConsultant,
})
