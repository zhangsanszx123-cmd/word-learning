import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import postgres from 'postgres'
import { databaseConfig } from '../../db/connection.mjs'
const config = databaseConfig({ direct: true })
const sql = postgres(config.connectionString, config.options)
try {
  const existing = await sql.unsafe("select n.nspname,c.relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','drizzle') and c.relkind in ('r','p','v','m','S','f')")
  if (existing.length) throw new Error('Target is not empty; refusing restore')
} finally { await sql.end() }
const folder = path.resolve('.data/database-migration')
const list = fs.readFileSync(path.join(folder, 'archive-list.txt'), 'utf8').split(/\r?\n/).filter(l => !/ SCHEMA - public /.test(l) && !/ COMMENT - SCHEMA public /.test(l)).join('\n')
const listPath = path.join(folder, 'restore-list.txt')
fs.writeFileSync(listPath, list)
const u = new URL(config.connectionString)
const env = { ...process.env, PGHOST: u.hostname, PGPORT: u.port || '5432', PGUSER: decodeURIComponent(u.username), PGPASSWORD: decodeURIComponent(u.password), PGDATABASE: decodeURIComponent(u.pathname.slice(1)), PGSSLMODE: 'verify-full', PGSSLROOTCERT: process.env.DB_CA_CERT, PGCONNECT_TIMEOUT: '15', PGOPTIONS: '' }
const result = spawnSync(path.resolve('.data/migration-tools/pg_restore.exe'), ['--dbname', env.PGDATABASE, '--single-transaction', '--exit-on-error', '--no-owner', '--no-acl', '--use-list', listPath, path.join(folder, 'supabase.dump')], { env, encoding: 'utf8' })
if (result.status !== 0) { console.error(result.stderr); process.exit(1) }
console.log('Restore completed in a single transaction.')
