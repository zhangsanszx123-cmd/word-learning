import { readFileSync } from 'node:fs'
import { checkServerIdentity } from 'node:tls'

// DATABASE_URL is canonical; legacy Vercel variables remain supported.
export function databaseConfig({ direct = false } = {}) {
  const connectionString = process.env.DATABASE_URL ||
    (direct ? process.env.POSTGRES_URL_NON_POOLING : undefined) || process.env.POSTGRES_URL
  if (!connectionString) throw new Error('Missing DATABASE_URL (or legacy POSTGRES_URL)')
  const url = new URL(connectionString)
  // URL sslmode takes precedence in postgres.js; explicit CA must take precedence here.
  const caPath = process.env.DB_CA_CERT
  if (caPath) {
    url.searchParams.delete('sslmode')
    url.searchParams.delete('sslrootcert')
    url.searchParams.delete('sslcert')
    url.searchParams.delete('sslkey')
  }
  return {
    connectionString: url.toString(),
    options: {
      ssl: caPath ? {
        ca: readFileSync(caPath, 'utf8'),
        rejectUnauthorized: true,
        // postgres.js v3 may pass localhost for an IP connection; verify the actual target.
        checkServerIdentity: (_hostname, cert) => checkServerIdentity(process.env.DB_TLS_SERVERNAME || url.hostname, cert),
      } : /** @type {'verify-full'} */ ('verify-full'),
      prepare: false,
      max: 5,
      idle_timeout: 20,
      connect_timeout: 10,
    },
  }
}
