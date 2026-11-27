import 'server-only'
import { asc, desc, eq } from 'drizzle-orm'
import { books, db, userBookProgress } from '@/lib/drizzle'

const covers = [
  { background: '#14213d', accent: '#ff806e' },
  { background: '#e8dff5', accent: '#6f55a8' },
  { background: '#dceee4', accent: '#397a58' },
  { background: '#f5e6d3', accent: '#a55c35' },
]

export async function getPublishedBookCatalog(userId?: number) {
  const rows = await db.select().from(books)
    .where(eq(books.isPublished, true))
    .orderBy(asc(books.sortOrder), desc(books.createdAt), asc(books.id))
  const catalog = rows.map((book, index) => ({
    ...book,
    description: book.tags.join(' · ') || '按顺序学习，积累词汇',
    cover: { ...covers[index % covers.length], shortTitle: book.title },
  }))
  const progressRows = userId ? await db.select().from(userBookProgress)
    .where(eq(userBookProgress.userId, userId))
    .orderBy(desc(userBookProgress.lastStudiedAt), desc(userBookProgress.id)) : []
  const byId = new Map(catalog.map(book => [book.id, book.bookId]))
  const progress = progressRows.flatMap(row => {
    const bookId = byId.get(row.bookId)
    return bookId ? [{
      id: row.id.toString(), bookId, lastWordId: row.lastWordId?.toString() ?? null,
      lastWordOrder: row.lastWordOrder, learnedCount: row.learnedCount, totalCount: row.totalCount,
      status: row.status === 'completed' ? 'completed' as const : 'learning' as const,
      lastStudiedAt: row.lastStudiedAt.toISOString(),
    }] : []
  })
  return { books: catalog, progress }
}
