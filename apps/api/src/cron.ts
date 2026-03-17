import { startCronProcess } from './runtime/background.js'

const runtime = startCronProcess()

console.log('Cron scheduler running')

function shutdown(signal: NodeJS.Signals) {
  console.log(`Received ${signal}; shutting down cron scheduler`)
  runtime.stop()
  process.exit(0)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))