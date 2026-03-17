import { type ProviderConnector } from './provider.interface.js'

export const instagramConnector: ProviderConnector = {
  slug: 'instagram',
  async getConnectionStatus(_tenantId: string) {
    return 'not_connected'
  },
}
