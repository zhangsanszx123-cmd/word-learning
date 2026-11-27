import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import postgres from 'postgres'
import { databaseConfig } from '../db/connection.mjs'

const APPLY_FLAG = '--apply'
const STATUS_FLAG = '--status'
const mode = process.argv.includes(APPLY_FLAG)
  ? 'apply'
  : process.argv.includes(STATUS_FLAG)
    ? 'status'
    : null

if (!mode) {
  console.error('Usage: node scripts/migrate.mjs --apply | --status')
  process.exit(2)
}

const config = databaseConfig({ direct: true })
const { connectionString } = config

const migrationsDir = path.resolve(process.cwd(), 'db', 'migrations')
const migrationNames = (await readdir(migrationsDir))
  .filter((name) => /^\d+_[a-z0-9_]+\.sql$/i.test(name))
  .sort((a, b) => a.localeCompare(b, 'en'))

const migrations = await Promise.all(
  migrationNames.map(async (name) => {
    const source = await readFile(path.join(migrationsDir, name), 'utf8')
    const checksum = createHash('sha256').update(source).digest('hex')
    return { name, source, checksum }
  }),
)

let databaseLabel = 'configured database'
try {
  const target = new URL(connectionString)
  databaseLabel = `${target.hostname}/${target.pathname.replace(/^\//, '')}`
} catch {
  // Some PostgreSQL connection strings are not URL-shaped; never print credentials.
}

const sql = postgres(connectionString, {
  ...config.options,
  max: 1,
  idle_timeout: 10,
  connect_timeout: 10,
  onnotice: () => {},
})

async function migrationTableExists() {
  const rows = await sql`
    select to_regclass('public.schema_migrations') is not null as exists
  `
  return rows[0]?.exists === true
}

async function readAppliedMigrations() {
  if (!(await migrationTableExists())) return new Map()
  const rows = await sql`
    select name, checksum, applied_at
    from public.schema_migrations
    order by name
  `
  return new Map(rows.map((row) => [row.name, row]))
}

async function printStatus() {
  const applied = await readAppliedMigrations()
  console.log(`Database: ${databaseLabel}`)
  if (migrations.length === 0) console.log('No migration files found.')

  let hasProblem = false
  for (const migration of migrations) {
    const record = applied.get(migration.name)
    if (!record) {
      console.log(`[pending]  ${migration.name}`)
    } else if (record.checksum !== migration.checksum) {
      hasProblem = true
      console.log(`[changed]  ${migration.name} (checksum mismatch)`)
    } else {
      console.log(`[applied]  ${migration.name}`)
    }
  }

  for (const name of applied.keys()) {
    if (!migrations.some((migration) => migration.name === name)) {
      hasProblem = true
      console.log(`[missing]  ${name} (applied in DB, file absent locally)`)
    }
  }

  if (hasProblem) process.exitCode = 1
}

async function applyMigrations() {
  console.log(`Database: ${databaseLabel}`)
  console.log(`Found ${migrations.length} migration file(s).`)

  await sql`
    create table if not exists public.schema_migrations (
      name text primary key,
      checksum char(64) not null,
      applied_at timestamp with time zone not null default now()
    )
  `

  for (const migration of migrations) {
    const result = await sql.begin(async (tx) => {
      // Serialize concurrent deploys. The transaction-scoped lock releases automatically.
      await tx`select pg_advisory_xact_lock(2026111301)`

      const existing = await tx`
        select checksum
        from public.schema_migrations
        where name = ${migration.name}
        for update
      `

      if (existing.length > 0) {
        if (existing[0].checksum !== migration.checksum) {
          throw new Error(`Checksum mismatch for applied migration ${migration.name}`)
        }
        return 'skipped'
      }

      await tx.unsafe(migration.source)
      await tx`
        insert into public.schema_migrations (name, checksum)
        values (${migration.name}, ${migration.checksum})
      `
      return 'applied'
    })

    console.log(`[${result}] ${migration.name}`)
  }
}

try {
  if (mode === 'status') await printStatus()
  else await applyMigrations()
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
} finally {
  await sql.end({ timeout: 5 })
}
