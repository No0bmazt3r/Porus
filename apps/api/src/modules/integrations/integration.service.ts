import { IntegrationRepository } from './integration.repository.js'
import { tryLoadProviderConnector } from './providers/provider-loader.js'
import { type IntegrationsCatalogResponse } from './integration.types.js'
import { env } from '../../shared/env.js'

const FALLBACK_TENANT_ID = 'demo-tenant'
const apiPublicUrl = (env.API_PUBLIC_URL ?? `http://localhost:${env.PORT}`).replace(
  /\/$/,
  ''
)

export class IntegrationService {
  constructor(private readonly repository: IntegrationRepository) {}

  async getCatalog(userId?: string): Promise<IntegrationsCatalogResponse> {
    const providers = await this.repository.listActiveCatalog()
    const hasInstagramConnection = userId
      ? await this.repository.hasInstagramConnection(userId)
      : false

    const data = await Promise.all(
      providers.map(async (provider) => {
        if (provider.slug === 'instagram') {
          return {
            slug: provider.slug,
            name: provider.name,
            description: provider.description,
            category: provider.category,
            iconUrl: `${apiPublicUrl}/assets/integrations/${provider.iconKey}.svg`,
            isActive: provider.isActive,
            sortOrder: provider.sortOrder,
            connected: hasInstagramConnection,
          }
        }

        const connector = await tryLoadProviderConnector(provider.slug)
        const connectionStatus = connector
          ? await connector.getConnectionStatus(FALLBACK_TENANT_ID)
          : 'not_connected'

        return {
          slug: provider.slug,
          name: provider.name,
          description: provider.description,
          category: provider.category,
          iconUrl: `${apiPublicUrl}/assets/integrations/${provider.iconKey}.svg`,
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
