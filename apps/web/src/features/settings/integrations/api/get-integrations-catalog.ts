import { z } from 'zod'

const integrationCatalogItemSchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.string(),
  iconUrl: z.string().url(),
  isActive: z.boolean(),
  sortOrder: z.number(),
  connected: z.boolean(),
})

const integrationsCatalogResponseSchema = z.object({
  data: z.array(integrationCatalogItemSchema),
  meta: z.object({
    total: z.number(),
    fetchedAt: z.string(),
  }),
})

export type IntegrationsCatalogItem = z.infer<typeof integrationCatalogItemSchema>

export function getApiBaseUrl() {
  return import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000'
}

export async function getIntegrationsCatalog() {
  const isDev = import.meta.env.DEV
  const apiBaseUrl = getApiBaseUrl()
  const url = isDev
    ? `${apiBaseUrl}/v1/integrations/catalog?t=${Date.now()}`
    : `${apiBaseUrl}/v1/integrations/catalog`

  const response = await fetch(url, {
    cache: isDev ? 'no-store' : 'default',
  })

  if (!response.ok) {
    throw new Error('Failed to fetch integrations catalog')
  }

  const payload = await response.json()
  return integrationsCatalogResponseSchema.parse(payload)
}
