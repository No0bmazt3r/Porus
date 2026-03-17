import { env } from './shared/env.js'
import { createApp } from './app.js'

const app = createApp()
const server = app.listen(env.PORT, () => {
  console.log(`API server running on port ${env.PORT}`)
})

function shutdown(signal: NodeJS.Signals) {
  console.log(`Received ${signal}; shutting down API server`)
  server.close(() => {
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
