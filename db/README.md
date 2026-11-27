# Database migrations

The unified application uses db/schema.ts and the single connection pool in lib/db/index.ts.

`pnpm db:migrate:status` reads versioned migration status without changing data. `pnpm db:migrate` explicitly applies pending SQL after operator review, using a transaction and advisory lock. `pnpm db:migrate:verify` runs the read-only progress-schema checks. `pnpm db:studio` uses the current Drizzle schema.

DATABASE_URL is canonical. Legacy POSTGRES_URL / POSTGRES_URL_NON_POOLING variables are fallbacks. DB_CA_CERT loads a trusted CA; DB_TLS_SERVERNAME optionally sets the expected certificate identity when using an internal host name. Certificate verification remains enabled.

0000_unified_baseline.sql initializes prerequisite tables compatibly with an existing database. 0001_learning_progress.sql is preserved byte-for-byte, including its existing checksum. Original admin Drizzle migrations and journal snapshots remain in db/history/admin for audit; they are not replayed automatically.

The application and CI never migrate at startup. Production uses a restricted service role and explicit RLS policies in deploy/runtime-role.sql; it has no schema-changing privileges. Use separate operator credentials for future migrations and grant the service role access to any new application tables.

Back up production before schema changes. Never edit an applied migration or reset tables containing user data. No business schema migration was run as part of the application merge.
