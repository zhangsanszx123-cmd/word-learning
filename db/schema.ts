import { relations, sql } from 'drizzle-orm'
import {
  bigint,
  bigserial,
  boolean,
  char,
  check,
  index,
  integer,
  json,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

// Imported dictionaries carry different optional nested fields. Keep their JSON
// intact and normalize it at the read boundary in getWordContentView.
export type WordContent = Record<string, unknown>

export const books = pgTable(
  'books',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: varchar('title', { length: 120 }).notNull(),
    wordCount: integer('word_count').notNull(),
    coverUrl: text('cover_url').notNull(),
    bookId: varchar('bookId', { length: 128 }).notNull(),
    tags: text('tags').array().notNull().default(sql`'{}'::text[]`),
    isPublished: boolean('is_published').notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    bookIdUnique: uniqueIndex('books_bookId_unique').on(table.bookId),
    publicSortIndex: index('books_public_sort_idx').on(
      table.isPublished,
      table.sortOrder,
      table.createdAt,
      table.id,
    ),
    wordCountCheck: check('books_word_count_check', sql`${table.wordCount} >= 0`),
  }),
)

export const words = pgTable(
  'words',
  {
    id: bigserial('id', { mode: 'bigint' }).primaryKey(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    wordRank: integer('wordRank'),
    headWord: text('headWord'),
    content: json('content').$type<WordContent | null>(),
    bookId: text('bookId'),
  },
  (table) => ({
    bookIdIndex: index('words_book_id_idx').on(table.bookId),
    // SQL additionally specifies ASC NULLS LAST for the deterministic order.
    bookOrderIndex: index('words_book_order_idx').on(table.bookId, table.wordRank, table.id),
  }),
)

export const authUsers = pgTable(
  'auth_users',
  {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 40 }).notNull(),
    email: varchar('email', { length: 254 }).notNull(),
    passwordHash: text('password_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({ emailUnique: uniqueIndex('auth_users_email_key').on(table.email) }),
)

export const authSessions = pgTable(
  'auth_sessions',
  {
    tokenHash: char('token_hash', { length: 64 }).primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({ userIdIndex: index('auth_sessions_user_id_idx').on(table.userId) }),
)

export const userBookProgress = pgTable(
  'user_book_progress',
  {
    id: bigserial('id', { mode: 'bigint' }).primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    bookId: uuid('book_id')
      .notNull()
      .references(() => books.id, { onDelete: 'cascade' }),
    lastWordId: bigint('last_word_id', { mode: 'bigint' }).references(() => words.id, {
      onDelete: 'set null',
    }),
    lastWordOrder: integer('last_word_order').notNull().default(-1),
    learnedCount: integer('learned_count').notNull().default(0),
    totalCount: integer('total_count').notNull().default(0),
    status: text('status').notNull().default('learning'),
    startedAt: timestamp('started_at', { withTimezone: true }).defaultNow().notNull(),
    lastStudiedAt: timestamp('last_studied_at', { withTimezone: true }).defaultNow().notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    userBookUnique: uniqueIndex('user_book_progress_user_book_unique').on(
      table.userId,
      table.bookId,
    ),
    userRecentIndex: index('user_book_progress_user_recent_idx').on(
      table.userId,
      table.lastStudiedAt,
    ),
    bookIndex: index('user_book_progress_book_idx').on(table.bookId),
    orderCheck: check('user_book_progress_order_check', sql`${table.lastWordOrder} >= -1`),
    learnedCountCheck: check(
      'user_book_progress_learned_count_check',
      sql`${table.learnedCount} >= 0`,
    ),
    totalCountCheck: check(
      'user_book_progress_total_count_check',
      sql`${table.totalCount} >= 0`,
    ),
    statusCheck: check(
      'user_book_progress_status_check',
      sql`${table.status} in ('learning', 'completed')`,
    ),
    completionCheck: check(
      'user_book_progress_completion_check',
      sql`(${table.status} = 'learning' and ${table.completedAt} is null)
          or (${table.status} = 'completed' and ${table.completedAt} is not null)`,
    ),
  }),
)

export const userWordProgress = pgTable(
  'user_word_progress',
  {
    id: bigserial('id', { mode: 'bigint' }).primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => authUsers.id, { onDelete: 'cascade' }),
    bookId: uuid('book_id')
      .notNull()
      .references(() => books.id, { onDelete: 'cascade' }),
    wordId: bigint('word_id', { mode: 'bigint' })
      .notNull()
      .references(() => words.id, { onDelete: 'cascade' }),
    learnCount: integer('learn_count').notNull().default(1),
    firstLearnedAt: timestamp('first_learned_at', { withTimezone: true }).defaultNow().notNull(),
    lastLearnedAt: timestamp('last_learned_at', { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    userBookWordUnique: uniqueIndex('user_word_progress_user_book_word_unique').on(
      table.userId,
      table.bookId,
      table.wordId,
    ),
    userBookIndex: index('user_word_progress_user_book_idx').on(table.userId, table.bookId),
    wordIndex: index('user_word_progress_word_idx').on(table.wordId),
    learnCountCheck: check('user_word_progress_learn_count_check', sql`${table.learnCount} > 0`),
  }),
)

// Legacy starter table kept so old example components continue to compile.
export const profiles = pgTable(
  'profiles',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    image: text('image'),
    createdAt: timestamp('createdAt', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({ emailUnique: uniqueIndex('unique_idx').on(table.email) }),
)

export const booksRelations = relations(books, ({ many }) => ({
  words: many(words),
  userProgress: many(userBookProgress),
  learnedWords: many(userWordProgress),
}))

export const wordsRelations = relations(words, ({ one, many }) => ({
  book: one(books, { fields: [words.bookId], references: [books.bookId] }),
  bookProgressCursors: many(userBookProgress),
  learnedByUsers: many(userWordProgress),
}))

export const authUsersRelations = relations(authUsers, ({ many }) => ({
  sessions: many(authSessions),
  bookProgress: many(userBookProgress),
  learnedWords: many(userWordProgress),
}))

export const authSessionsRelations = relations(authSessions, ({ one }) => ({
  user: one(authUsers, { fields: [authSessions.userId], references: [authUsers.id] }),
}))

export const userBookProgressRelations = relations(userBookProgress, ({ one }) => ({
  user: one(authUsers, { fields: [userBookProgress.userId], references: [authUsers.id] }),
  book: one(books, { fields: [userBookProgress.bookId], references: [books.id] }),
  lastWord: one(words, { fields: [userBookProgress.lastWordId], references: [words.id] }),
}))

export const userWordProgressRelations = relations(userWordProgress, ({ one }) => ({
  user: one(authUsers, { fields: [userWordProgress.userId], references: [authUsers.id] }),
  book: one(books, { fields: [userWordProgress.bookId], references: [books.id] }),
  word: one(words, { fields: [userWordProgress.wordId], references: [words.id] }),
}))

export type Book = typeof books.$inferSelect
export type NewBook = typeof books.$inferInsert
export type Word = typeof words.$inferSelect
export type NewWord = typeof words.$inferInsert
export type AuthUser = typeof authUsers.$inferSelect
export type NewAuthUser = typeof authUsers.$inferInsert
export type UserBookProgress = typeof userBookProgress.$inferSelect
export type NewUserBookProgress = typeof userBookProgress.$inferInsert
export type UserWordProgress = typeof userWordProgress.$inferSelect
export type NewUserWordProgress = typeof userWordProgress.$inferInsert

export const adminUsers = pgTable(
  "admin-users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 40 }).notNull(),
    email: varchar("email", { length: 254 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role", { enum: ["system", "admin"] })
      .notNull()
      .default("admin"),
    status: text("status", { enum: ["active", "disabled"] })
      .notNull()
      .default("active"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("admin_users_email_unique").on(sql`lower(${table.email})`),
    check("admin_users_role_check", sql`${table.role} in ('system', 'admin')`),
    check(
      "admin_users_status_check",
      sql`${table.status} in ('active', 'disabled')`,
    ),
  ],
).enableRLS();


export const adminSessions = pgTable(
  "admin-session",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("admin_session_user_idx").on(table.userId),
    index("admin_session_expiry_idx").on(table.expiresAt),
  ],
).enableRLS();
