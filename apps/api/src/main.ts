import { env } from './shared/env.js'
import { createApp } from './app.js'

const { app, start } = createApp()

app.listen(env.PORT, () => {
  start()
  console.log(`API server running on port ${env.PORT}`)
})
