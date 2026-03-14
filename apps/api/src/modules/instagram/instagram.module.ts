import { createInstagramRouter } from './instagram.controller.js'
import { InstagramClient } from './instagram.client.js'
import { InstagramRepository } from './instagram.repository.js'
import { InstagramService } from './instagram.service.js'

export function createInstagramModuleRouter() {
  const repository = new InstagramRepository()
  const client = new InstagramClient()
  const service = new InstagramService(repository, client)

  return createInstagramRouter(service)
}
