import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';
import { databaseConfig } from './db/connection.mjs';
const config = databaseConfig({direct:true});
export default defineConfig({dialect:'postgresql',schema:'./db/schema.ts',out:'./db/drizzle',dbCredentials:{url:config.connectionString,ssl:config.options.ssl},schemaFilter:['public'],strict:true});
