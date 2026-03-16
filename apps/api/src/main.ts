import express from 'express'
import cors from 'cors'
import { resolve } from 'node:path'
import { ZodError } from 'zod'
import { env } from './shared/env.js'
import { healthRouter } from './modules/health/health.controller.js'
import { createIntegrationModuleRouter } from './modules/integrations/integration.module.js'
import { createInstagramModule } from './modules/instagram/instagram.module.js'

const app = express()
const instagramModule = createInstagramModule()

const allowedOrigins = new Set([
  env.WEB_ORIGIN,
  'http://localhost:5173',
  'http://localhost:5174',
])

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true)
        return
      }

      callback(new Error(`CORS blocked origin: ${origin}`))
    },
    credentials: true,
  })
)
app.use(express.json())
app.use('/assets', express.static(resolve(process.cwd(), 'public')))

app.use(healthRouter)
app.use(createIntegrationModuleRouter())
app.use(instagramModule.router)

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      error: 'Validation Error',
      details: error.flatten(),
    })
    return
  }

  // Avoid crashing while printing malformed objects from unknown sources.
  if (error instanceof Error) {
    console.error(error.message)
    if (error.stack) {
      console.error(error.stack)
    }
  } else {
    try {
      console.error(JSON.stringify(error))
    } catch {
      console.error('Unknown non-serializable error')
    }
  }

  res.status(500).json({
    error: 'Internal Server Error',
  })
})

app.listen(env.PORT, () => {
  instagramModule.startBackgroundJobs()
  console.log(`API server running on port ${env.PORT}`)
})
