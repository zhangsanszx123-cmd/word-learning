import { readFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import postgres from 'postgres'
import { databaseConfig } from '../db/connection.mjs'

const config = databaseConfig({ direct: true })
const { connectionString } = config

const checkFile = path.resolve(process.cwd(), 'db', 'checks', '0001_learning_progress_check.sql')
const source = await readFile(checkFile, 'utf8')
const sql = postgres(connectionString, {
  ...config.options,
  max: 1,
  idle_timeout: 10,
  connect_timeout: 10,
  onnotice: () => {},
})

try {
  const results = await sql.unsafe(source)
  console.dir(results, { depth: 5 })
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
} finally {
  await sql.end({ timeout: 5 })
}
