import { z } from 'zod'

export const integrationProviderResponseSchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.string(),
  iconKey: z.string(),
  isActive: z.boolean(),
  sortOrder: z.number().int(),
  connected: z.boolean(),
})

export const integrationsCatalogResponseSchema = z.object({
  data: z.array(integrationProviderResponseSchema),
  meta: z.object({
    total: z.number().int().nonnegative(),
    fetchedAt: z.string(),
  }),
})

export type IntegrationProviderResponse = z.infer<typeof integrationProviderResponseSchema>
export type IntegrationsCatalogResponse = z.infer<typeof integrationsCatalogResponseSchema>
