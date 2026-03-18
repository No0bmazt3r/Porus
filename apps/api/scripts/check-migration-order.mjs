import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const migrationsDir = resolve(process.cwd(), 'prisma/migrations')

async function getMigrationDirs() {
  const entries = await readdir(migrationsDir, { withFileTypes: true })

  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b))
}

function splitStatements(sql) {
  return sql
    .split(';')
    .map((statement) => statement.replace(/--.*$/gm, '').trim())
    .filter((statement) => statement.length > 0)
}

function normalizeStatement(statement) {
  return statement.replace(/\s+/g, ' ').trim()
}

async function main() {
  const migrationDirs = await getMigrationDirs()
  const createdTables = new Set()
  const errors = []

  for (const migrationDir of migrationDirs) {
    const migrationPath = resolve(migrationsDir, migrationDir, 'migration.sql')
    const sql = await readFile(migrationPath, 'utf8')
    const statements = splitStatements(sql)

    for (const raw of statements) {
      const statement = normalizeStatement(raw)

      const createMatch = statement.match(/^CREATE TABLE\s+"([^"]+)"/i)
      if (createMatch) {
        createdTables.add(createMatch[1])
        continue
      }

      const alterMatch = statement.match(/^ALTER TABLE\s+(IF EXISTS\s+)?"([^"]+)"/i)
      if (!alterMatch) {
        continue
      }

      const [, ifExistsClause, tableName] = alterMatch
      if (ifExistsClause) {
        continue
      }

      if (!createdTables.has(tableName)) {
        errors.push(
          `${migrationDir}/migration.sql references table "${tableName}" before it is created. ` +
            'Use ALTER TABLE IF EXISTS or reorder migrations.'
        )
      }
    }
  }

  if (errors.length > 0) {
    console.error('Migration order check failed:')
    for (const error of errors) {
      console.error(`- ${error}`)
    }
    process.exit(1)
  }

  console.log(`Migration order check passed for ${migrationDirs.length} migrations.`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
