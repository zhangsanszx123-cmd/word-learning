import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { parse } from 'dotenv'
const raw = fs.readFileSync('.env', 'utf8')
const source = parse(raw.split(/\r?\n/).filter(l => /^\s*#\s*DATABASE_URL\s*=/.test(l)).map(l => l.replace(/^\s*#\s*/, '')).join('\n')).DATABASE_URL
if (!source) throw new Error('Missing commented source DATABASE_URL')
const folder = path.resolve('.data', 'database-migration')
fs.mkdirSync(folder, { recursive: true })
const url = new URL(source)
const env = { ...process.env, PGHOST: url.hostname, PGPORT: url.port || '5432', PGUSER: decodeURIComponent(url.username), PGPASSWORD: decodeURIComponent(url.password), PGDATABASE: decodeURIComponent(url.pathname.slice(1)), PGSSLMODE: 'require', PGCONNECT_TIMEOUT: '15', PGOPTIONS: '-c default_transaction_read_only=on' }
const dump = path.join(folder, 'supabase.dump')
if (fs.existsSync(dump)) throw new Error('Backup already exists; refusing to overwrite')
const run = spawnSync(path.resolve('.data/migration-tools/pg_dump.exe'), ['--format=custom', '--schema=public', '--schema=drizzle', '--no-owner', '--no-acl', '--file', dump], { env, encoding: 'utf8' })
if (run.status !== 0) { console.error(run.stderr); process.exit(1) }
console.log('Backup saved:', dump, fs.statSync(dump).size, 'bytes')
const list = spawnSync(path.resolve('.data/migration-tools/pg_restore.exe'), ['--list', dump], { encoding: 'utf8' })
fs.writeFileSync(path.join(folder, 'archive-list.txt'), list.stdout)
console.log(list.stdout)
