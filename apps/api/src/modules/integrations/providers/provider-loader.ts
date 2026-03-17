import { type ProviderConnector } from './provider.interface.js'

const connectorFactories: Record<string, () => Promise<ProviderConnector>> = {
  instagram: async () =>
    (await import('./providers.instagram.connector.js')).instagramConnector,
}

export async function tryLoadProviderConnector(slug: string) {
  const factory = connectorFactories[slug]
  if (!factory) return null

  return factory()
}
