import 'server-only'

import { and, asc, eq, sql } from 'drizzle-orm'
import { books, db, words } from '@/lib/drizzle'
import type { LearningBook, LearningWord } from '@/lib/learning-types'
import { getWordContentView } from '@/lib/word-content'

function mapWord(
  row: typeof words.$inferSelect,
  requestedBookId?: string,
): LearningWord {
  return {
    id: row.id.toString(),
    bookId: row.bookId ?? requestedBookId ?? '',
    wordRank: row.wordRank,
    headWord: row.headWord?.trim() || getWordContentView(row.content).wordHead || '未命名单词',
    content: row.content,
  }
}

export async function getLearningBookByBookId(bookId: string): Promise<LearningBook | null> {
  if (!bookId || bookId.length > 128) return null

  const [book] = await db
    .select({
      id: books.id,
      bookId: books.bookId,
      title: books.title,
      wordCount: books.wordCount,
      coverUrl: books.coverUrl,
      tags: books.tags,
    })
    .from(books)
    .where(and(eq(books.bookId, bookId), eq(books.isPublished, true)))
    .limit(1)

  return book ?? null
}

export async function getWordCountByBookId(bookId: string): Promise<number> {
  if (!bookId || bookId.length > 128) return 0

  const [result] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(words)
    .where(eq(words.bookId, bookId))

  return result?.count ?? 0
}

export async function getLearningWordByBookIdAndIndex(
  bookId: string,
  index: number,
): Promise<LearningWord | null> {
  if (!bookId || bookId.length > 128 || !Number.isInteger(index) || index < 0) return null

  const [word] = await db
    .select()
    .from(words)
    .where(eq(words.bookId, bookId))
    .orderBy(sql`${words.wordRank} asc nulls last`, asc(words.id))
    .limit(1)
    .offset(index)

  return word ? mapWord(word, bookId) : null
}

export async function getLearningWordById(wordId: string): Promise<LearningWord | null> {
  if (!/^\d+$/.test(wordId)) return null

  const [word] = await db
    .select()
    .from(words)
    .where(eq(words.id, BigInt(wordId)))
    .limit(1)

  return word ? mapWord(word) : null
}
