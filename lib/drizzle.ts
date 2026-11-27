import 'server-only';
import type { InferInsertModel, InferSelectModel } from 'drizzle-orm';
import { profiles } from '@/db/schema';
export { db } from '@/lib/db';
export * from '@/db/schema';
export const UsersTable = profiles;
export type User = InferSelectModel<typeof UsersTable>;
export type NewUser = InferInsertModel<typeof UsersTable>;
