import { config } from 'dotenv'
import path from 'path'
import fs from 'fs'
import { defineConfig } from 'prisma/config'

const NODE_ENV = process.env.NODE_ENV || 'development'

const envFiles = [
  '.env.local',
  `.env.${NODE_ENV}`,
  '.env'
]

for (const file of envFiles) {
  const filePath = path.resolve(process.cwd(), file)
  if (fs.existsSync(filePath)) {
    config({ path: filePath })
  }
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  seed: 'tsx prisma/seed.ts',
})
