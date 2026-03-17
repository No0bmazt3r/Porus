import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { SettingsIntegrations } from '@/features/settings/integrations'

const searchSchema = z.object({
  connected: z.string().optional(),
  error: z.string().optional(),
})

export const Route = createFileRoute('/_authenticated/settings/integrations')({
  component: SettingsIntegrations,
  validateSearch: searchSchema,
})
