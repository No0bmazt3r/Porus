import http from 'http'
import { startCronProcess } from './runtime/background.js'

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
  console.log(`Cron health server listening on port ${HEALTH_PORT}`)
})

console.log('Cron scheduler running')

function shutdown(signal: NodeJS.Signals) {
  console.log(`Received ${signal}; shutting down cron scheduler`)
  runtime.stop()
  healthServer.close()
  process.exit(0)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))