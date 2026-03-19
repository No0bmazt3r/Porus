import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'
import { config } from 'dotenv'
import fs from 'node:fs'

const NODE_ENV = process.env.NODE_ENV || 'development'

/**
 * Load environment variables from multiple files.
 * The order of loading determines priority: first loaded values are NOT overwritten by subsequent loads.
 * Priority (highest to lowest):
 * 1. .env.local
 * 2. .env.production (if NODE_ENV=production) or .env.development
 * 3. .env
 */
const envFiles = ['.env.local', `.env.${NODE_ENV}`, '.env']

for (const file of envFiles) {
  const filePath = resolve(process.cwd(), file)
  if (fs.existsSync(filePath)) {
    config({ path: filePath })
  }
}

const prisma = new PrismaClient()

const providerSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  iconKey: z.string().min(1),
  sortOrder: z.number().int().nonnegative(),
  isActive: z.boolean().default(true),
})

const providersSchema = z.array(providerSchema)

async function main() {
  const dataPath = resolve(process.cwd(), 'prisma/data/integration-providers.json')
  const fileContent = await readFile(dataPath, 'utf8')
  const parsedData = providersSchema.parse(JSON.parse(fileContent))

  for (const provider of parsedData) {
    await prisma.integrationProvider.upsert({
      where: { slug: provider.slug },
      update: {
        name: provider.name,
        description: provider.description,
        category: provider.category,
        iconKey: provider.iconKey,
        sortOrder: provider.sortOrder,
        isActive: provider.isActive,
      },
      create: provider,
    })
  }

  console.log(`Seeded ${parsedData.length} integration providers.`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
