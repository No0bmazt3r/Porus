import { createIntegrationsRouter } from './integration.controller.js'
import { IntegrationRepository } from './integration.repository.js'
import { IntegrationService } from './integration.service.js'

export function createIntegrationModuleRouter() {
  const repository = new IntegrationRepository()
  const service = new IntegrationService(repository)

  return createIntegrationsRouter(service)
}
