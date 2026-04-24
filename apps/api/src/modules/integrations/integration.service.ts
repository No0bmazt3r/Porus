import { IntegrationRepository } from './integration.repository.js'
import { tryLoadProviderConnector } from './providers/provider-loader.js'
import { type IntegrationsCatalogResponse } from './integration.types.js'
import { env } from '../../shared/env.js'

const FALLBACK_TENANT_ID = 'demo-tenant'
const apiPublicUrl = (env.API_PUBLIC_URL ?? `http://localhost:${env.PORT}`).replace(
  /\/$/,
  ''
)

const BUILTIN_SLUGS = new Set([
  'instagram',
  'bluesky',
  'mastodon',
  'reddit',
  'tumblr',
  'pinterest',
  'youtube',
  'facebook',
])

export class IntegrationService {
  constructor(private readonly repository: IntegrationRepository) {}

  async getCatalog(userId?: string): Promise<IntegrationsCatalogResponse> {
    const providers = await this.repository.listActiveCatalog()

    const [
      hasInstagram,
      hasBluesky,
      hasMastodon,
      hasReddit,
      hasTumblr,
      hasPinterest,
      hasYoutube,
      hasFacebook,
    ] = await Promise.all([
      userId ? this.repository.hasInstagramConnection(userId) : Promise.resolve(false),
      userId ? this.repository.hasBlueskyConnection(userId) : Promise.resolve(false),
      userId ? this.repository.hasMastodonConnection(userId) : Promise.resolve(false),
      userId ? this.repository.hasRedditConnection(userId) : Promise.resolve(false),
      userId ? this.repository.hasTumblrConnection(userId) : Promise.resolve(false),
      userId ? this.repository.hasPinterestConnection(userId) : Promise.resolve(false),
      userId ? this.repository.hasYoutubeConnection(userId) : Promise.resolve(false),
      userId ? this.repository.hasFacebookConnection(userId) : Promise.resolve(false),
    ])

    const connectedBySlug: Record<string, boolean> = {
      instagram: hasInstagram,
      bluesky: hasBluesky,
      mastodon: hasMastodon,
      reddit: hasReddit,
      tumblr: hasTumblr,
      pinterest: hasPinterest,
      youtube: hasYoutube,
      facebook: hasFacebook,
    }

    const data = await Promise.all(
      providers.map(async (provider) => {
        const base = {
          slug: provider.slug,
          name: provider.name,
          description: provider.description,
          category: provider.category,
          iconUrl: `${apiPublicUrl}/assets/integrations/${provider.iconKey}.svg`,
          isActive: provider.isActive,
          sortOrder: provider.sortOrder,
        }

        if (BUILTIN_SLUGS.has(provider.slug)) {
          return { ...base, connected: connectedBySlug[provider.slug] ?? false }
        }

        const connector = await tryLoadProviderConnector(provider.slug)
        const connectionStatus = connector
          ? await connector.getConnectionStatus(FALLBACK_TENANT_ID)
          : 'not_connected'

        return { ...base, connected: connectionStatus === 'connected' }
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
