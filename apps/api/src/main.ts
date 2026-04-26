import { env } from './shared/env.js'
import { logger } from './shared/logger.js'
import { createApp } from './app.js'

const log = logger.child({ module: 'main' })
const app = createApp()
const server = app.listen(env.PORT, () => {
  log.info({ port: env.PORT }, 'API server running')
})

function shutdown(signal: NodeJS.Signals) {
  log.info({ signal }, 'shutting down API server')
  server.close(() => {
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
