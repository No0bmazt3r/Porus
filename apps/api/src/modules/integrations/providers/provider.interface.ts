export interface ProviderConnector {
  readonly slug: string
  getConnectionStatus(tenantId: string): Promise<'connected' | 'not_connected'>
}
