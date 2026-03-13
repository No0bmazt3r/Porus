import express from 'express'
import cors from 'cors'
import { resolve } from 'node:path'
import { env } from './shared/env.js'
import { healthRouter } from './modules/health/health.controller.js'
import { createIntegrationModuleRouter } from './modules/integrations/integration.module.js'

const app = express()

app.use(
  cors({
    origin: env.WEB_ORIGIN,
    credentials: true,
  })
)
app.use(express.json())
app.use('/assets', express.static(resolve(process.cwd(), 'public')))

app.use(healthRouter)
app.use(createIntegrationModuleRouter())

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(error)
  res.status(500).json({
    error: 'Internal Server Error',
  })
})

app.listen(env.PORT, () => {
  console.log(`API server running on port ${env.PORT}`)
})
