import http from 'http'
import { startCronProcess } from './runtime/background.js'
import { logger } from './shared/logger.js'

const log = logger.child({ module: 'cron' })
const runtime = startCronProcess()

const startedAt = new Date().toISOString()
const HEALTH_PORT = Number(process.env.CRON_HEALTH_PORT ?? 4001)

const healthServer = http.createServer((req, res) => {
  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ status: 'ok', uptime: process.uptime(), startedAt }))
  } else {
    res.writeHead(404)
    res.end()
  }
})

healthServer.listen(HEALTH_PORT, () => {
  log.info({ port: HEALTH_PORT }, 'cron health server listening')
})

log.info('cron scheduler running')

function shutdown(signal: NodeJS.Signals) {
  log.info({ signal }, 'shutting down cron scheduler')
  runtime.stop()
  healthServer.close()
  process.exit(0)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
