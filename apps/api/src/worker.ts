import { startWorkerProcess } from './runtime/background.js'

const runtime = startWorkerProcess()

console.log('Publish worker running')

function shutdown(signal: NodeJS.Signals) {
  console.log(`Received ${signal}; shutting down publish worker`)
  runtime
    .stop()
    .finally(() => {
      process.exit(0)
    })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))