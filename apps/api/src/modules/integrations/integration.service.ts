import { IntegrationRepository } from './integration.repository.js'
import { tryLoadProviderConnector } from './providers/provider-loader.js'
import { type IntegrationsCatalogResponse } from './integration.types.js'

const FALLBACK_TENANT_ID = 'demo-tenant'

export class IntegrationService {
  constructor(private readonly repository: IntegrationRepository) {}

  async getCatalog(): Promise<IntegrationsCatalogResponse> {
    const providers = await this.repository.listActiveCatalog()

    const data = await Promise.all(
      providers.map(async (provider) => {
        const connector = await tryLoadProviderConnector(provider.slug)
        const connectionStatus = connector
          ? await connector.getConnectionStatus(FALLBACK_TENANT_ID)
          : 'not_connected'

        return {
          slug: provider.slug,
          name: provider.name,
          description: provider.description,
          category: provider.category,
          iconKey: provider.iconKey,
          isActive: provider.isActive,
          sortOrder: provider.sortOrder,
          connected: connectionStatus === 'connected',
        }
      })
    )

    return {
      data,
      meta: {
        total: data.length,
        fetchedAt: new Date().toISOString(),
      },
    }
  }
}
